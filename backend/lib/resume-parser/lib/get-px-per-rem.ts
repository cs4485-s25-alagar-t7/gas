export const getPxPerRem = (): number => {
    if (typeof document === 'undefined') return 16;
    const bodyComputedStyle = getComputedStyle(document.querySelector("body")!);
    return parseFloat(bodyComputedStyle.fontSize) || 16;
};
