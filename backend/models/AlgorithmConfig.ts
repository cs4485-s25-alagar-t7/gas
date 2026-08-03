import { Schema, model, Document, Types } from 'mongoose';
import { WeightConfig } from '../types/domain.types.js';

export interface IAlgorithmConfig extends Document {
  _id: Types.ObjectId;
  semester: string;
  weights: WeightConfig;
}

const algorithmConfigSchema = new Schema<IAlgorithmConfig>({
  semester: { type: String, required: true, unique: true },
  weights: {
    gpa: { type: Number, default: 0 },
    seniority: { type: Number, default: 0.2 },
    experience: { type: Number, default: 0.8 },
    keywords: { type: Number, default: 0.3 },
    professor_preference: { type: Number, default: 0.5 },
    enable_schedule_conflict_check: { type: Boolean, default: false }
  }
});

export default model<IAlgorithmConfig>('AlgorithmConfig', algorithmConfigSchema);
