import { Schema, model, Document, Types } from 'mongoose';
import { SeniorityLevel } from '../types/domain.types.js';

export interface ICandidate extends Document {
  _id: Types.ObjectId;
  name: string;
  netid: string;
  gpa: number;
  major: string;
  minor?: string;
  classes?: string[];
  previous_grader_experience: boolean;
  seniority: SeniorityLevel;
  resume_keywords?: string[];
  semester: string;
}

const candidateSchema = new Schema<ICandidate>({
  name: { type: String, required: true },
  netid: { type: String, required: true },
  gpa: { type: Number, required: true },
  major: { type: String, required: true },
  minor: { type: String },
  classes: [{ type: String }],
  previous_grader_experience: { type: Boolean, default: false },
  seniority: { type: String, enum: ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Masters', 'Doctorate'], required: true },
  resume_keywords: [{ type: String }],
  semester: { type: String, required: true }
});

candidateSchema.index({ netid: 1, semester: 1 }, { unique: true });

export default model<ICandidate>('Candidate', candidateSchema);
