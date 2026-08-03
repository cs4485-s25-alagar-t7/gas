import mongoose, { Schema, Document } from 'mongoose';

export interface IResumeParserCandidate extends Document {
    name: string;
    netid: string;
    gpa: number;
    major: string;
    minor?: string;
    classes?: string[];
    previous_grader_experience: boolean;
    seniority: 'Junior' | 'Senior' | 'Masters' | 'Doctorate';
    resume_keywords?: string[];
    semester: string;
}

const candidateSchema = new Schema<IResumeParserCandidate>({
    name: { type: String, required: true },
    netid: { type: String, required: true, unique: true },
    gpa: { type: Number, required: true },
    major: { type: String, required: true },
    minor: { type: String },
    classes: [{ type: String }],
    previous_grader_experience: { type: Boolean, default: false },
    seniority: { type: String, enum: ['Junior', 'Senior', 'Masters', 'Doctorate'], required: true },
    resume_keywords: [{ type: String }],
    semester: { type: String, required: true }
});

export default mongoose.model<IResumeParserCandidate>('Candidate', candidateSchema);
