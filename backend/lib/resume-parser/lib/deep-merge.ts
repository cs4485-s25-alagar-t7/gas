const isObject = (item: any): boolean => {
    return item && typeof item === "object" && !Array.isArray(item);
};

export const deepMerge = (target: Record<string, any>, source: Record<string, any>, level = 0): Record<string, any> => {
    const copyTarget = level === 0 ? structuredClone(target) : target;
    for (const key in source) {
        const sourceValue = source[key];
        if (!isObject(sourceValue)) {
            copyTarget[key] = sourceValue;
        } else {
            if (!isObject(copyTarget[key])) {
                copyTarget[key] = {};
            }
            deepMerge(copyTarget[key], sourceValue, level + 1);
        }
    }
    return copyTarget;
};
