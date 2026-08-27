/**
 * String utility functions
 */

/**
 * Converts a string to Title Case.
 * Each word's first character is capitalized, the rest are lowercased.
 *
 * @example
 * toTitleCase("cinema")        // "Cinema"
 * toTitleCase("mall of Asia")  // "Mall Of Asia"
 * toTitleCase("FOOD")          // "Food"
 */
export function toTitleCase(str: string): string {
  return str
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Sorts an array of category-like objects alphabetically,
 * always pinning any entry named "Other" to the very bottom.
 *
 * @example
 * sortCategoriesWithOtherLast([{ name: "Other" }, { name: "Food" }])
 * // => [{ name: "Food" }, { name: "Other" }]
 */
export function sortCategoriesWithOtherLast<T extends { name: string }>(
  categories: T[],
): T[] {
  return [...categories].sort((a, b) => {
    const aIsOther = a.name.toLowerCase() === "other";
    const bIsOther = b.name.toLowerCase() === "other";
    if (aIsOther && !bIsOther) return 1;
    if (!aIsOther && bIsOther) return -1;
    return a.name.localeCompare(b.name);
  });
}
