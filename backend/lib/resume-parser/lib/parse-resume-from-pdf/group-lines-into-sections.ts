import {
    hasLetterAndIsAllUpperCase,
    hasOnlyLettersSpacesAmpersands,
    isBold,
} from "./extract-resume-from-sections/lib/common-features.js";
import { Lines, ResumeSections, Line } from "./types.js";

export const PROFILE_SECTION = "profile";

export const groupLinesIntoSections = (lines: Lines): ResumeSections => {
    const sections: ResumeSections = {};
    let sectionName = PROFILE_SECTION;
    let sectionLines: Line[] = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const text = line[0]?.text.trim() || "";
        if (isSectionTitle(line, i)) {
            sections[sectionName] = [...sectionLines];
            sectionName = text;
            sectionLines = [];
        } else {
            sectionLines.push(line);
        }
    }
    if (sectionLines.length > 0) {
        sections[sectionName] = [...sectionLines];
    }
    return sections;
};

const SECTION_TITLE_PRIMARY_KEYWORDS = [
    "experience",
    "education",
    "project",
    "skill",
];
const SECTION_TITLE_SECONDARY_KEYWORDS = [
    "job",
    "course",
    "extracurricular",
    "objective",
    "summary",
    "award",
    "honor",
    "project",
];
const SECTION_TITLE_KEYWORDS = [...SECTION_TITLE_PRIMARY_KEYWORDS, ...SECTION_TITLE_SECONDARY_KEYWORDS];

const isSectionTitle = (line: Line, lineNumber: number): boolean => {
    const isFirstTwoLines = lineNumber < 2;
    const hasMoreThanOneItemInLine = line.length > 1;
    const hasNoItemInLine = line.length === 0;
    if (isFirstTwoLines || hasMoreThanOneItemInLine || hasNoItemInLine) {
        return false;
    }
    const textItem = line[0];
    if (isBold(textItem) && hasLetterAndIsAllUpperCase(textItem)) {
        return true;
    }
    const text = textItem.text.trim();
    const textHasAtMost2Words = text.split(" ").filter(s => s !== "&").length <= 2;
    const startsWithCapitalLetter = /[A-Z]/.test(text.slice(0, 1));
    if (
        textHasAtMost2Words &&
        hasOnlyLettersSpacesAmpersands(textItem) &&
        startsWithCapitalLetter &&
        SECTION_TITLE_KEYWORDS.some(keyword => text.toLowerCase().includes(keyword))
    ) {
        return true;
    }
    return false;
};
