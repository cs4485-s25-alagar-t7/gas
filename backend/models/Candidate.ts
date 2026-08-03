import { Schema, model, Document, Types } from 'mongoose';
import { SeniorityLevel, TimeSlot } from '../types/domain.types.js';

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
  class_schedule?: TimeSlot[];
}

const timeSlotSchema = new Schema<TimeSlot>({
  day: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true }
}, { _id: false });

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
  semester: { type: String, required: true },
  class_schedule: [timeSlotSchema]
});

candidateSchema.index({ netid: 1, semester: 1 }, { unique: true });

export default model<ICandidate>('Candidate', candidateSchema);
