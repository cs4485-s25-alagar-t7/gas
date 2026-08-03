import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IResumeParserAssignment extends Document {
    grader_id: Types.ObjectId;
    course_section_id: Types.ObjectId;
    status: 'pending' | 'accepted';
    semester: string;
    score: number;
    manuallyAssigned: boolean;
}

const assignmentSchema = new Schema<IResumeParserAssignment>({
    grader_id: { type: Schema.Types.ObjectId, ref: 'Candidate', required: true },
    course_section_id: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    status: { type: String, enum: ['pending', 'accepted'], default: 'pending' },
    semester: { type: String, required: true },
    score: { type: Number, default: 0 },
    manuallyAssigned: { type: Boolean, default: false }
});

export default mongoose.model<IResumeParserAssignment>('Assignment', assignmentSchema);
