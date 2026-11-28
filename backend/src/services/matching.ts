const toNormalizedSet = (items: readonly string[] | null | undefined) =>
    new Set((items || []).map((item) => item.toString().trim().toLowerCase()).filter(Boolean));

export const countOverlap = (
    left: readonly string[] | null | undefined,
    right: readonly string[] | null | undefined,
) => {
    const leftSet = toNormalizedSet(left);
    const rightSet = toNormalizedSet(right);
    let count = 0;

    for (const value of leftSet) {
        if (rightSet.has(value)) {
            count += 1;
        }
    }

    return count;
};
