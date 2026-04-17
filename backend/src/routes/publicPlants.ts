import express from 'express';
import Plant from '../models/Plant.js';

const router = express.Router();

/**
 * Public (no auth) plant routes for the public-facing frontend site.
 * Returns read-only data — no create/update/delete.
 */

// GET /api/plants — list plants, optionally filtered/limited
router.get('/', async (req, res) => {
  try {
    const { genus, search, limit = '24' } = req.query;
    const query: Record<string, unknown> = {};

    if (genus) query.genus = genus;
    if (search) {
      query.$or = [
        { commonName: { $regex: search, $options: 'i' } },
        { scientificName: { $regex: search, $options: 'i' } },
        { genus: { $regex: search, $options: 'i' } },
      ];
    }

    const plants = await Plant.find(query)
      .sort({ genus: 1, scientificName: 1 })
      .limit(parseInt(limit as string, 10))
      .select('commonName scientificName genus family thumbnailUrl imageUrl careInfo tags summary');

    res.json(plants);
  } catch {
    res.status(500).json({ error: 'Failed to fetch plants' });
  }
});

// GET /api/plants/genera — list unique genera with counts
router.get('/genera', async (_req, res) => {
  try {
    const genera = await Plant.aggregate([
      { $group: { _id: '$genus', count: { $sum: 1 }, family: { $first: '$family' } } },
      { $sort: { _id: 1 } },
    ]);
    res.json(genera);
  } catch {
    res.status(500).json({ error: 'Failed to fetch genera' });
  }
});

// GET /api/plants/:id — get a single plant by ID
router.get('/:id', async (req, res) => {
  try {
    const plant = await Plant.findById(req.params.id).select(
      'commonName scientificName genus species family thumbnailUrl imageUrl careInfo tags summary'
    );
    if (!plant) return res.status(404).json({ error: 'Plant not found' });
    res.json(plant);
  } catch {
    res.status(500).json({ error: 'Failed to fetch plant' });
  }
});

export default router;
