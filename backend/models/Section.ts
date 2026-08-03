import { Schema, model, Document, Types } from 'mongoose';
import { IInstructor, TimeSlot, PreferredCandidate } from '../types/domain.types.js';

export interface ISection extends Document {
  _id: Types.ObjectId;
  course_name: string;
  section_num: string;
  instructor: IInstructor;
  keywords?: string[];
  semester: string;
  num_required_graders: number;
  meeting_times?: TimeSlot[];
  preferred_candidates?: PreferredCandidate[];
  requested_candidate_UTDIDs?: string[];
  recommended_candidate_names?: string[];
}

const timeSlotSchema = new Schema<TimeSlot>({
  day: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true }
}, { _id: false });

const preferredCandidateSchema = new Schema<PreferredCandidate>({
  netid: { type: String, required: true },
  rank: { type: Number, required: true }
}, { _id: false });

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
  meeting_times: [timeSlotSchema],
  preferred_candidates: [preferredCandidateSchema],
  requested_candidate_UTDIDs: [{ type: String }],
  recommended_candidate_names: [{ type: String }],
});

export default model<ISection>('Section', sectionSchema);
