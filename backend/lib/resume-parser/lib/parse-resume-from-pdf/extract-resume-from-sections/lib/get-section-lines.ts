import { ResumeSections, Lines } from "../../types.js";

export const getSectionLinesByKeywords = (sections: ResumeSections, keywords: string[]): Lines => {
    for (const sectionName in sections) {
        const hasKeyWord = keywords.some(keyword => sectionName.toLowerCase().includes(keyword));
        if (hasKeyWord) {
            return sections[sectionName];
        }
    }
    return [];
};
