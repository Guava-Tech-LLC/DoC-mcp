/**
 * Shared utility functions for tools.
 */

/** Strip HTML tags from a string */
export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

/** Extract category names from _embedded data */
export function extractCategories(
  embedded?: { "wp:term"?: unknown[][] }
): string[] {
  if (!embedded?.["wp:term"]) return [];
  // wp:term is [[categories], [tags], ...]
  const terms = embedded["wp:term"][0];
  if (!Array.isArray(terms)) return [];
  return terms
    .filter(
      (t): t is { name: string; taxonomy: string } =>
        typeof t === "object" && t !== null && "name" in t && "taxonomy" in t
    )
    .filter((t) => t.taxonomy === "category")
    .map((t) => t.name);
}
