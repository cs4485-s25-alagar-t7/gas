import { TextItem } from "../../types.js";

const isTextItemBold = (fontName: string): boolean => {
    return fontName.toLowerCase().includes("bold");
};

export const isBold = (item: TextItem): boolean => isTextItemBold(item.fontName);
export const hasLetter = (item: TextItem): boolean => /[a-zA-Z]/.test(item.text);
export const hasNumber = (item: TextItem): boolean => /[0-9]/.test(item.text);
export const hasComma = (item: TextItem): boolean => item.text.includes(",");
export const getHasText = (text: string) => (item: TextItem): boolean => item.text.includes(text);
export const hasOnlyLettersSpacesAmpersands = (item: TextItem): boolean => /^[A-Za-z\s&]+$/.test(item.text);
export const hasLetterAndIsAllUpperCase = (item: TextItem): boolean => hasLetter(item) && item.text.toUpperCase() === item.text;

const hasYear = (item: TextItem): boolean => /(?:19|20)\d{2}/.test(item.text);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const hasMonth = (item: TextItem): boolean => MONTHS.some(month => item.text.includes(month) || item.text.includes(month.slice(0, 4)));
const SEASONS = ["Summer", "Fall", "Spring", "Winter"];
const hasSeason = (item: TextItem): boolean => SEASONS.some(season => item.text.includes(season));
const hasPresent = (item: TextItem): boolean => item.text.includes("Present");

export type FeatureCheck = (item: TextItem) => boolean | [string];
export type FeatureSet = [FeatureCheck, number, boolean?];

export const DATE_FEATURE_SETS: FeatureSet[] = [
    [hasYear, 1],
    [hasMonth, 1],
    [hasSeason, 1],
    [hasPresent, 1],
    [hasComma, -1],
];
