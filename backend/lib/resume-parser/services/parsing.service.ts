import { parseResumeFromPdf } from "../lib/parse-resume-from-pdf/index.js";

export const parseResume = async (resumeBuf: Buffer): Promise<any> => {
    try {
        const resume = await parseResumeFromPdf(resumeBuf);
        return resume;
    } catch (error) {
        console.error("Error parsing resume:", error);
        throw new Error("Failed to parse resume");
    }
};

export const saveResumeInfoToDB = async (resume: any): Promise<any> => {
    const response = await fetch('http://localhost:5000/api/resumes/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(resume),
    });
    if (!response.ok) {
        throw new Error('Failed to save resume info to DB');
    }
    const data = await response.json();
    return data;
};
