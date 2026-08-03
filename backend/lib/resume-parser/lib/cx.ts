export const cx = (...classes: (string | boolean | null | undefined)[]): string => {
    const newClasses: string[] = [];
    for (const c of classes) {
        if (typeof c === "string") {
            newClasses.push(c.trim());
        }
    }
    return newClasses.join(" ");
};
