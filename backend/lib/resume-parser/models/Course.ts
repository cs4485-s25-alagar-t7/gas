import mongoose, { Schema, Document } from 'mongoose';

export interface IResumeParserCourse extends Document {
    course_id: string;
    section_id: string;
    instructor: {
        name: string;
        email: string;
    };
    keywords?: string[];
    semester: string;
    num_required_graders: number;
}

const courseSchema = new Schema<IResumeParserCourse>({
    course_id: { type: String, required: true },
    section_id: { type: String, required: true },
    instructor: {
        name: { type: String, required: true },
        email: { type: String, required: true }
    },
    keywords: [{ type: String }],
    semester: { type: String, required: true },
    num_required_graders: { type: Number, required: true }
});

export default mongoose.model<IResumeParserCourse>('Course', courseSchema);
