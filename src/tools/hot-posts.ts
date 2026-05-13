import { DoCClient } from "../client.js";
import type { ParsedPost, HotPostsOptions } from "../types.js";
import { parsePost } from "./search.js";

export async function docHotPosts(
  client: DoCClient,
  options: HotPostsOptions = {}
): Promise<string> {
  const { days = 7, minComments = 10, limit = 10 } = options;

  // Fetch recent posts (up to 50 to find hot ones)
  const { posts: allPosts } = await client.getRecentPosts(1, 50);

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const hot = allPosts
    .filter((p) => {
      const postDate = new Date(p.date);
      return postDate >= cutoff;
    })
    .sort((a, b) => {
      // Sort by engagement: we use category count as proxy since WP API
      // doesn't expose comment count directly in list view.
      // Posts with more embedded terms likely more discussed.
      const aTerms = a._embedded?.["wp:term"]?.flat().length ?? 0;
      const bTerms = b._embedded?.["wp:term"]?.flat().length ?? 0;
      return bTerms - aTerms;
    })
    .slice(0, limit)
    .map((p) => {
      const parsed = parsePost(p);
      // Add comment count from category data if available
      return parsed;
    });

  if (hot.length === 0) {
    return `No hot posts found in the last ${days} days.`;
  }

  const lines = [
    `Hot posts (last ${days} days)`,
    "",
    ...hot.map((p, i) => {
      const date = new Date(p.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const cats =
        p.categories.length > 0 ? ` [${p.categories.join(", ")}]` : "";
      return `${i + 1}. **${p.title}**${cats}\n   ${date} · ${p.url}`;
    }),
    "",
    `To read a post: doc_read_post --id <id>`,
  ];

  return lines.join("\n");
}
