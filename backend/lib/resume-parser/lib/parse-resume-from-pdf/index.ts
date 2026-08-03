import { readPdf } from "./read-pdf.js";
import { groupTextItemsIntoLines } from "./group-text-items-into-lines.js";
import { groupLinesIntoSections } from "./group-lines-into-sections.js";
import { extractResumeFromSections } from "./extract-resume-from-sections/index.js";

export const parseResumeFromPdf = async (fileBuffer: Buffer) => {
    const textItems = await readPdf(fileBuffer);
    const lines = groupTextItemsIntoLines(textItems);
    const sections = groupLinesIntoSections(lines);
    const resume = extractResumeFromSections(sections);
    return resume;
};
