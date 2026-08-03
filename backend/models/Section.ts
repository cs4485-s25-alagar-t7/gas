import { Schema, model, Document, Types } from 'mongoose';
import { IInstructor } from '../types/domain.types.js';

export interface ISection extends Document {
  _id: Types.ObjectId;
  course_name: string;
  section_num: string;
  instructor: IInstructor;
  keywords?: string[];
  semester: string;
  num_required_graders: number;
  requested_candidate_UTDIDs?: string[];
  recommended_candidate_names?: string[];
}

const sectionSchema = new Schema<ISection>({
  course_name: { type: String, required: true },
  section_num: { type: String, required: true },
  instructor: {
    name: { type: String, required: true },
    netid: { type: String, required: true }
  },
  keywords: [{ type: String }],
  semester: { type: String, required: true },
  num_required_graders: { type: Number, required: true },
  requested_candidate_UTDIDs: [{ type: String }],
  recommended_candidate_names: [{ type: String }],
});

export default model<ISection>('Section', sectionSchema);
