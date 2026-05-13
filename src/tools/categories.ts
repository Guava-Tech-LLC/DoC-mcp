import { DoCClient } from "../client.js";
import type { CategoryPostsOptions } from "../types.js";
import { parsePost } from "./search.js";

export async function docListCategories(client: DoCClient): Promise<string> {
  const cats = await client.getCategories();

  if (cats.length === 0) {
    return "No categories found.";
  }

  const lines = ["Doctor of Credit categories:", ""];

  for (const cat of cats) {
    lines.push(`- **${cat.name}** (\`${cat.slug}\`) — ${cat.count} posts`);
    if (cat.description) {
      lines.push(`  ${cat.description}`);
    }
  }

  lines.push(
    "",
    `To browse a category: doc_category_posts --category "${cats[0]?.slug ?? "..."}"`
  );

  return lines.join("\n");
}

export async function docCategoryPosts(
  client: DoCClient,
  options: CategoryPostsOptions
): Promise<string> {
  const { category, page = 1, perPage = 10 } = options;

  const cat = await client.findCategory(category);
  if (!cat) {
    return `Category "${category}" not found. Use doc_list_categories to see available categories.`;
  }

  const result = await client.getPostsByCategory(cat.id, page, perPage);
  const posts = result.posts.map(parsePost);

  if (posts.length === 0) {
    return `No posts found in category "${cat.name}".`;
  }

  const lines = [
    `Category: **${cat.name}**`,
    `Page ${page}/${result.headers.totalPages} (${result.headers.total} total)`,
    "",
    ...posts.map((p, i) => {
      const date = new Date(p.date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      return `${i + 1 + (page - 1) * perPage}. **${p.title}**\n   ${date} · ${p.url}`;
    }),
    "",
    `To read a post: doc_read_post --id <id>`,
  ];

  return lines.join("\n");
}
