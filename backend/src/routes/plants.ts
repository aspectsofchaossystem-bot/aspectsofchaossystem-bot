import express from 'express';
import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import Plant from '../models/Plant.js';
import { analyzePlant } from '../services/plantAI.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/plants';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error('Only images allowed'));
    }
  }
});

router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { plantName, quantity, price, notes } = req.body;
    
    if (!plantName) {
      return res.status(400).json({ error: 'Plant name is required' });
    }
    
    if (!req.file) {
      return res.status(400).json({ error: 'Image is required' });
    }

    const thumbnailPath = req.file.path.replace(/(\.[^.]+)$/, '-thumb$1');
    await sharp(req.file.path)
      .resize(300, 300, { fit: 'cover' })
      .toFile(thumbnailPath);

    const analysis = await analyzePlant(plantName, req.file.path);

    const plant = new Plant({
      ...analysis,
      imageUrl: `/${req.file.path}`,
      thumbnailUrl: `/${thumbnailPath}`,
      quantity: parseInt(quantity) || 1,
      price: price ? parseFloat(price) : undefined,
      notes
    });

    await plant.save();
    res.status(201).json(plant);
  } catch (error: any) {
    console.error('Error adding plant:', error);
    res.status(500).json({ error: 'Failed to add plant', details: error.message, stack: error.stack });
  }
});

router.get('/', async (req, res) => {
  try {
    const { genus, search, groupByGenus } = req.query;
    let query: any = {};
    
    if (genus) query.genus = genus;
    if (search) {
      query.$or = [
        { commonName: { $regex: search, $options: 'i' } },
        { scientificName: { $regex: search, $options: 'i' } },
        { genus: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (groupByGenus === 'true') {
      const grouped = await Plant.aggregate([
        { $match: query },
        { $sort: { scientificName: 1 } },
        {
          $group: {
            _id: '$genus',
            plants: { $push: '$$ROOT' },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);
      return res.json(grouped);
    }
    
    const plants = await Plant.find(query).sort({ genus: 1, scientificName: 1 });
    res.json(plants);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch plants' });
  }
});

router.get('/genera', async (req, res) => {
  try {
    const genera = await Plant.aggregate([
      { $group: { _id: '$genus', count: { $sum: 1 }, family: { $first: '$family' } } },
      { $sort: { _id: 1 } }
    ]);
    res.json(genera);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch genera' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const plant = await Plant.findById(req.params.id);
    if (!plant) return res.status(404).json({ error: 'Plant not found' });
    res.json(plant);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch plant' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const plant = await Plant.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!plant) return res.status(404).json({ error: 'Plant not found' });
    res.json(plant);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update plant' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const plant = await Plant.findByIdAndDelete(req.params.id);
    if (!plant) return res.status(404).json({ error: 'Plant not found' });
    
    if (plant.imageUrl) {
      const imagePath = plant.imageUrl.replace(/^\//, '');
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }
    if (plant.thumbnailUrl) {
      const thumbPath = plant.thumbnailUrl.replace(/^\//, '');
      if (fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath);
    }
    
    res.json({ message: 'Plant deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete plant' });
  }
});

export default router;
