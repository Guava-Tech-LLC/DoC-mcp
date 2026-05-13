import { DoCClient } from "../client.js";
import type { ParsedPost, SearchOptions } from "../types.js";
import { stripHtml, extractCategories } from "./utils.js";

export async function docSearch(
  client: DoCClient,
  options: SearchOptions
): Promise<string> {
  const { query, category, page = 1, perPage = 10 } = options;

  let posts: ParsedPost[];
  let total: number;
  let totalPages: number;

  if (category) {
    const cat = await client.findCategory(category);
    if (!cat) {
      return `Category "${category}" not found. Use doc_list_categories to see available categories.`;
    }
    const result = await client.getPostsByCategory(cat.id, page, perPage);
    // Client-side filter by search query over title/excerpt
    const filtered = result.posts
      .filter((p) => {
        const text =
          p.title.rendered.toLowerCase() +
          " " +
          stripHtml(p.excerpt.rendered).toLowerCase();
        return text.includes(query.toLowerCase());
      })
      .map(parsePost);
    posts = filtered.slice(0, perPage);
    total = filtered.length;
    totalPages = Math.ceil(total / perPage);
  } else {
    const result = await client.searchPosts(query, page, perPage);
    posts = result.posts.map(parsePost);
    total = result.headers.total;
    totalPages = result.headers.totalPages;
  }

  if (posts.length === 0) {
    return `No posts found for "${query}".`;
  }

  const lines = [
    `Search results for "${query}"`,
    `Page ${page}/${totalPages} (${total} total results)`,
    "",
    ...posts.map((p, i) => formatPostListItem(p, i + 1 + (page - 1) * perPage)),
    "",
    `To read a post: doc_read_post --id ${posts[0]?.id ?? "..."}`,
  ];

  return lines.join("\n");
}

/** Shared: parse WPPost → ParsedPost */
export function parsePost(raw: {
  id: number;
  link: string;
  date: string;
  modified: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  categories?: number[];
  _embedded?: {
    "wp:term"?: unknown[][];
  };
}): ParsedPost {
  const commentCount = 0; // Will be populated from category count or separate call
  return {
    id: raw.id,
    title: stripHtml(raw.title.rendered),
    url: raw.link,
    date: raw.date,
    modified: raw.modified,
    excerpt: stripHtml(raw.excerpt.rendered).slice(0, 300),
    categories: extractCategories(raw._embedded),
    commentCount,
  };
}

function formatPostListItem(p: ParsedPost, index: number): string {
  const cats = p.categories.length > 0 ? ` [${p.categories.join(", ")}]` : "";
  const date = new Date(p.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  return `${index}. **${p.title}**${cats}\n   ${date} · ${p.url}`;
}
