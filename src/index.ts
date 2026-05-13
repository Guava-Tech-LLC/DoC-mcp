#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { DoCClient } from "./client.js";
import { docSearch } from "./tools/search.js";
import { docReadPost } from "./tools/read-post.js";
import { docHotPosts } from "./tools/hot-posts.js";
import { docListCategories, docCategoryPosts } from "./tools/categories.js";

const VERSION = "0.1.0";

async function main() {
  const client = new DoCClient();
  const server = new McpServer({
    name: "doc-mcp",
    version: VERSION,
  });

  // ── Tool: doc_search ──────────────────────────────────────
  server.tool(
    "doc_search",
    "Search Doctor of Credit posts by keyword. Optionally filter by category.",
    {
      query: z.string().describe("Search keyword(s)"),
      category: z
        .string()
        .optional()
        .describe("Category slug to filter by (e.g. 'bank-accounts', 'credit-cards')"),
      page: z
        .number()
        .int()
        .min(1)
        .optional()
        .default(1)
        .describe("Page number (default: 1)"),
      per_page: z
        .number()
        .int()
        .min(1)
        .max(50)
        .optional()
        .default(10)
        .describe("Results per page (default: 10, max: 50)"),
    },
    async ({ query, category, page, per_page }) => {
      const result = await docSearch(client, {
        query,
        category,
        page,
        perPage: per_page,
      });
      return { content: [{ type: "text", text: result }] };
    }
  );

  // ── Tool: doc_read_post ───────────────────────────────────
  server.tool(
    "doc_read_post",
    "Read a Doctor of Credit post by ID or slug, including comments.",
    {
      id: z.string().describe("Post ID (number) or slug (e.g. 'chase-sapphire-preferred-100k')"),
      include_comments: z
        .boolean()
        .optional()
        .default(true)
        .describe("Include comments (default: true)"),
      comment_limit: z
        .number()
        .int()
        .min(1)
        .max(100)
        .optional()
        .default(20)
        .describe("Max comments to fetch (default: 20)"),
    },
    async ({ id, include_comments, comment_limit }) => {
      const result = await docReadPost(client, id, include_comments, comment_limit);
      return { content: [{ type: "text", text: result }] };
    }
  );

  // ── Tool: doc_hot_posts ───────────────────────────────────
  server.tool(
    "doc_hot_posts",
    "Get trending or hot posts from Doctor of Credit within recent days.",
    {
      days: z
        .number()
        .int()
        .min(1)
        .max(90)
        .optional()
        .default(7)
        .describe("Look back window in days (default: 7)"),
      limit: z
        .number()
        .int()
        .min(1)
        .max(30)
        .optional()
        .default(10)
        .describe("Max posts to return (default: 10)"),
    },
    async ({ days, limit }) => {
      const result = await docHotPosts(client, { days, limit });
      return { content: [{ type: "text", text: result }] };
    }
  );

  // ── Tool: doc_list_categories ─────────────────────────────
  server.tool(
    "doc_list_categories",
    "List all Doctor of Credit categories with post counts.",
    {},
    async () => {
      const result = await docListCategories(client);
      return { content: [{ type: "text", text: result }] };
    }
  );

  // ── Tool: doc_category_posts ──────────────────────────────
  server.tool(
    "doc_category_posts",
    "Browse posts in a specific Doctor of Credit category.",
    {
      category: z
        .string()
        .describe("Category slug (e.g. 'bank-accounts', 'credit-cards', 'brokerage')"),
      page: z
        .number()
        .int()
        .min(1)
        .optional()
        .default(1)
        .describe("Page number (default: 1)"),
      per_page: z
        .number()
        .int()
        .min(1)
        .max(50)
        .optional()
        .default(10)
        .describe("Results per page (default: 10, max: 50)"),
    },
    async ({ category, page, per_page }) => {
      const result = await docCategoryPosts(client, {
        category,
        page,
        perPage: per_page,
      });
      return { content: [{ type: "text", text: result }] };
    }
  );

  // ── Start server ──────────────────────────────────────────
  const transport = new StdioServerTransport();
  await server.connect(transport);

  if (process.env.DOC_MCP_DEBUG) {
    console.error(`[doc-mcp v${VERSION}] Running on stdio`);
  }
}

main().catch((err) => {
  console.error("[doc-mcp] Fatal error:", err);
  process.exit(1);
});
