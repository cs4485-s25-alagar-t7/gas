import { deepClone } from "./deep-clone.js";

export function* makeObjectCharIterator(start: Record<string, any>, end: Record<string, any>, level = 0): Generator<Record<string, any>, void, unknown> {
    const object = level === 0 ? deepClone(start) : start;
    for (const [key, endValue] of Object.entries(end)) {
        if (typeof endValue === "object" && endValue !== null) {
            const recursiveIterator = makeObjectCharIterator(object[key], endValue, level + 1);
            while (true) {
                const next = recursiveIterator.next();
                if (next.done) break;
                yield deepClone(object);
            }
        } else if (typeof endValue === "string") {
            for (let i = 1; i <= endValue.length; i++) {
                object[key] = endValue.slice(0, i);
                yield deepClone(object);
            }
        }
    }
}

export const countObjectChar = (object: Record<string, any>): number => {
    let count = 0;
    for (const value of Object.values(object)) {
        if (typeof value === "object" && value !== null) {
            count += countObjectChar(value);
        } else if (typeof value === "string") {
            count += value.length;
        }
    }
    return count;
};
