export interface TextItem {
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
    fontName: string;
    hasEOL?: boolean;
}

export type Line = TextItem[];
export type Lines = Line[];
export type ResumeSections = Record<string, Lines>;
