import pdfjs from "pdfjs-dist/legacy/build/pdf.js";
import { TextItem } from "./types.js";

export const readPdf = async (fileBuffer: Buffer): Promise<TextItem[]> => {
    const pdfAsTypedArray = convertBufToUint8Array(fileBuffer);
    const pdfFile = await pdfjs.getDocument(pdfAsTypedArray).promise;
    const textItems: TextItem[] = [];

    for (let i = 1; i <= pdfFile.numPages; i++) {
        const page = await pdfFile.getPage(i);
        const textContent = await page.getTextContent();
        await page.getOperatorList();
        const commonObjs = page.commonObjs;

        const pageTextItems: TextItem[] = textContent.items.map((item: any) => {
            const { str: text, dir, transform, fontName: pdfFontName, ...otherProps } = item;
            const x = transform[4];
            const y = transform[5];
            const fontObj = commonObjs.get(pdfFontName);
            const fontName = fontObj ? fontObj.name : pdfFontName;
            const newText = text.replace(/-­‐/g, "-");
            return {
                ...otherProps,
                fontName,
                text: newText,
                x,
                y,
            };
        });

        textItems.push(...pageTextItems);
    }

    const isEmptySpace = (textItem: TextItem) => {
        return !textItem.hasEOL && textItem.text.trim() === "";
    };

    return textItems.filter(textItem => !isEmptySpace(textItem));
};

function convertBufToUint8Array(fileBuffer: Buffer): Uint8Array {
    return new Uint8Array(fileBuffer.buffer, fileBuffer.byteOffset, fileBuffer.byteLength);
}
