import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import plantRoutes from './routes/plants.js';
import adminAuthRoutes from './routes/adminAuth.js';
import { authenticateAdmin } from './middleware/auth.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: [
    process.env.PUBLIC_SITE_URL || 'http://localhost:5173',
    process.env.ADMIN_SITE_URL || 'http://localhost:5174'
  ]
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/plants', authenticateAdmin, plantRoutes);

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vancity-plants')
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => console.error('MongoDB connection error:', err));
