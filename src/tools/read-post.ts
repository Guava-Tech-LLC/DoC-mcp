import { DoCClient } from "../client.js";
import type { ParsedPostFull } from "../types.js";
import { stripHtml, extractCategories } from "./utils.js";
import { parsePost } from "./search.js";

export async function docReadPost(
  client: DoCClient,
  idOrSlug: string,
  includeComments = true,
  commentLimit = 20
): Promise<string> {
  // Try as numeric ID first, then as slug
  let raw;
  if (/^\d+$/.test(idOrSlug)) {
    raw = await client.getPostById(parseInt(idOrSlug, 10));
  } else {
    raw = await client.getPost(idOrSlug);
  }

  if (!raw) {
    return `Post "${idOrSlug}" not found.`;
  }

  const parsed = parsePost(raw);
  const content = stripHtml(raw.content.rendered);

  let commentsText = "";
  if (includeComments) {
    try {
      const { comments } = await client.getComments(raw.id, 1, commentLimit);
      if (comments.length > 0) {
        commentsText =
          "\n\n## Comments\n\n" +
          comments
            .map(
              (c) =>
                `**${c.author_name}** (${new Date(c.date).toLocaleDateString(
                  "en-US"
                )}):\n${stripHtml(c.content.rendered).slice(0, 500)}`
            )
            .join("\n\n---\n\n");
      }
    } catch {
      commentsText = "\n\n(Comments unavailable — may require authentication)";
    }
  }

  const full: ParsedPostFull = {
    ...parsed,
    content,
    comments: [],
  };

  const date = new Date(full.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const cats = full.categories.length > 0 ? ` [${full.categories.join(", ")}]` : "";

  return [
    `# ${full.title}`,
    `${date} · ${full.url}${cats}`,
    "",
    content,
    commentsText,
  ].join("\n");
}
