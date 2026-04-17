import mongoose, { Schema, Document } from 'mongoose';

export interface IPlant extends Document {
  commonName: string;
  scientificName: string;
  genus: string;
  species: string;
  family: string;
  imageUrl: string;
  thumbnailUrl: string;
  careInfo: {
    light: string;
    water: string;
    humidity: string;
    temperature: string;
    soil: string;
    fertilizer: string;
    toxicity: string;
    difficulty: 'easy' | 'moderate' | 'difficult';
  };
  summary: string;
  tags: string[];
  quantity: number;
  price?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PlantSchema = new Schema<IPlant>({
  commonName: { type: String, required: true, index: true },
  scientificName: { type: String, required: true, index: true },
  genus: { type: String, required: true, index: true },
  species: { type: String },
  family: { type: String },
  imageUrl: { type: String, required: true },
  thumbnailUrl: { type: String },
  careInfo: {
    light: String,
    water: String,
    humidity: String,
    temperature: String,
    soil: String,
    fertilizer: String,
    toxicity: String,
    difficulty: { type: String, enum: ['easy', 'moderate', 'difficult'] }
  },
  summary: String,
  tags: [String],
  quantity: { type: Number, default: 1 },
  price: Number,
  notes: String
}, { timestamps: true });

PlantSchema.index({ genus: 1, scientificName: 1 });

export default mongoose.model<IPlant>('Plant', PlantSchema);
