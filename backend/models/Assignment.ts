import { Schema, model, Document, Types } from 'mongoose';
import { ICandidate } from './Candidate.js';
import { ISection } from './Section.js';

export interface IAssignment extends Document {
  _id: Types.ObjectId;
  grader_id?: Types.ObjectId | null;
  course_section_id: Types.ObjectId;
  status: 'pending' | 'accepted';
  semester: string;
  score: number;
  manuallyAssigned: boolean;
}

export interface PopulatedAssignment extends Omit<IAssignment, 'grader_id' | 'course_section_id'> {
  grader_id?: ICandidate | null;
  course_section_id?: ISection | null;
}

const assignmentSchema = new Schema<IAssignment>({
  grader_id: { type: Schema.Types.ObjectId, ref: 'Candidate', required: false, default: null },
  course_section_id: { type: Schema.Types.ObjectId, ref: 'Section', required: true },
  status: { type: String, enum: ['pending', 'accepted'], default: 'pending' },
  semester: { type: String, required: true },
  score: { type: Number, default: 0 },
  manuallyAssigned: { type: Boolean, default: false }
});

export default model<IAssignment>('Assignment', assignmentSchema);
