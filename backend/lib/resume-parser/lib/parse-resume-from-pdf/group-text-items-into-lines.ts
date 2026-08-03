import { BULLET_POINTS } from "./extract-resume-from-sections/lib/bullet-points.js";
import { TextItem, Line, Lines } from "./types.js";

export const groupTextItemsIntoLines = (textItems: TextItem[]): Lines => {
    const lines: Lines = [];
    let line: Line = [];

    for (const item of textItems) {
        if (item.hasEOL) {
            if (item.text.trim() !== "") {
                line.push({ ...item });
            }
            lines.push(line);
            line = [];
        } else if (item.text.trim() !== "") {
            line.push({ ...item });
        }
    }

    if (line.length > 0) {
        lines.push(line);
    }

    const typicalCharWidth = getTypicalCharWidth(lines.flat());
    for (const line_1 of lines) {
        for (let i = line_1.length - 1; i > 0; i--) {
            const currentItem = line_1[i];
            const leftItem = line_1[i - 1];
            const leftItemXEnd = leftItem.x + leftItem.width;
            const distance = currentItem.x - leftItemXEnd;
            if (distance <= typicalCharWidth) {
                if (shouldAddSpaceBetweenText(leftItem.text, currentItem.text)) {
                    leftItem.text += " ";
                }
                leftItem.text += currentItem.text;
                const currentItemXEnd = currentItem.x + currentItem.width;
                leftItem.width = currentItemXEnd - leftItem.x;
                line_1.splice(i, 1);
            }
        }
    }
    return lines;
};

const shouldAddSpaceBetweenText = (leftText: string, rightText: string): boolean => {
    const leftTextEnd = leftText[leftText.length - 1];
    const rightTextStart = rightText[0];
    const conditions = [
        [":", ",", "|", ".", ...BULLET_POINTS].includes(leftTextEnd) && rightTextStart !== " ",
        leftTextEnd !== " " && ["|", ...BULLET_POINTS].includes(rightTextStart),
    ];
    return conditions.some(condition => condition);
};

const getTypicalCharWidth = (textItems: TextItem[]): number => {
    textItems = textItems.filter(item => item.text.trim() !== "");
    const heightToCount: Record<number, number> = {};
    let commonHeight = 0;
    let heightMaxCount = 0;
    const fontNameToCount: Record<string, number> = {};
    let commonFontName = "";
    let fontNameMaxCount = 0;

    for (const item of textItems) {
        const { text, height, fontName } = item;
        if (!heightToCount[height]) heightToCount[height] = 0;
        heightToCount[height]++;
        if (heightToCount[height] > heightMaxCount) {
            commonHeight = height;
            heightMaxCount = heightToCount[height];
        }

        if (!fontNameToCount[fontName]) fontNameToCount[fontName] = 0;
        fontNameToCount[fontName] += text.length;
        if (fontNameToCount[fontName] > fontNameMaxCount) {
            commonFontName = fontName;
            fontNameMaxCount = fontNameToCount[fontName];
        }
    }

    const commonTextItems = textItems.filter(item => item.fontName === commonFontName && item.height === commonHeight);
    const [totalWidth, numChars] = commonTextItems.reduce(
        (acc, cur) => [acc[0] + cur.width, acc[1] + cur.text.length],
        [0, 0]
    );

    return numChars ? totalWidth / numChars : 10;
};
