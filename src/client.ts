import type { WPPost, WPCategory, WPComment, WPHeaders } from "./types.js";

const BASE_URL = "https://www.doctorofcredit.com";

/**
 * Simple WordPress REST API client.
 * Uses fetch() — available natively in Node 18+.
 */
export class DoCClient {
  private baseUrl: string;

  constructor(baseUrl = BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  /** Build full REST API URL */
  private api(path: string, params?: Record<string, string | number>): string {
    const url = new URL(`/wp-json/wp/v2${path}`, this.baseUrl);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          url.searchParams.set(k, String(v));
        }
      });
    }
    return url.toString();
  }

  /** Fetch with error handling, returns JSON and pagination headers */
  private async fetch<T>(url: string): Promise<{ data: T; headers: WPHeaders }> {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "DoC-MCP/0.1.0",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      throw new Error(`DoC API error: ${res.status} ${res.statusText}`);
    }

    const data = (await res.json()) as T;
    const headers: WPHeaders = {
      total: parseInt(res.headers.get("X-WP-Total") ?? "0", 10),
      totalPages: parseInt(res.headers.get("X-WP-TotalPages") ?? "0", 10),
    };

    return { data, headers };
  }

  /** Search posts by keyword */
  async searchPosts(
    query: string,
    page = 1,
    perPage = 10
  ): Promise<{ posts: WPPost[]; headers: WPHeaders }> {
    const { data, headers } = await this.fetch<WPPost[]>(
      this.api("/posts", {
        search: query,
        page,
        per_page: perPage,
        _embed: "wp:term,author",
      })
    );
    return { posts: data, headers };
  }

  /** Get posts by category ID */
  async getPostsByCategory(
    categoryId: number,
    page = 1,
    perPage = 10
  ): Promise<{ posts: WPPost[]; headers: WPHeaders }> {
    const { data, headers } = await this.fetch<WPPost[]>(
      this.api("/posts", {
        categories: categoryId,
        page,
        per_page: perPage,
        _embed: "wp:term,author",
      })
    );
    return { posts: data, headers };
  }

  /** Get a single post by slug */
  async getPost(slug: string): Promise<WPPost | null> {
    try {
      const { data } = await this.fetch<WPPost[]>(
        this.api("/posts", {
          slug,
          _embed: "wp:term,author",
        })
      );
      return data.length > 0 ? data[0] : null;
    } catch {
      return null;
    }
  }

  /** Get post by numeric ID */
  async getPostById(id: number): Promise<WPPost | null> {
    try {
      const { data } = await this.fetch<WPPost>(
        this.api(`/posts/${id}`, { _embed: "wp:term,author" })
      );
      return data;
    } catch {
      return null;
    }
  }

  /** Get comments for a post */
  async getComments(
    postId: number,
    page = 1,
    perPage = 20
  ): Promise<{ comments: WPComment[]; headers: WPHeaders }> {
    const { data, headers } = await this.fetch<WPComment[]>(
      this.api("/comments", {
        post: postId,
        page,
        per_page: perPage,
        orderby: "date_gmt",
        order: "asc",
      })
    );
    return { comments: data, headers };
  }

  /** List all categories */
  async getCategories(): Promise<WPCategory[]> {
    const { data } = await this.fetch<WPCategory[]>(
      this.api("/categories", { per_page: 100, orderby: "name", order: "asc" })
    );
    return data;
  }

  /** Find a category by name (case-insensitive exact slug or name match) */
  async findCategory(name: string): Promise<WPCategory | null> {
    const cats = await this.getCategories();
    const lower = name.toLowerCase();
    return (
      cats.find(
        (c) =>
          c.name.toLowerCase() === lower || c.slug.toLowerCase() === lower
      ) ?? null
    );
  }

  /** Get recent posts (optionally filtered by category slug) */
  async getRecentPosts(
    page = 1,
    perPage = 10,
    categorySlug?: string
  ): Promise<{ posts: WPPost[]; headers: WPHeaders }> {
    const params: Record<string, string | number> = {
      page,
      per_page: perPage,
      _embed: "wp:term,author",
      orderby: "date",
      order: "desc",
    };

    if (categorySlug) {
      const cat = await this.findCategory(categorySlug);
      if (cat) {
        params.categories = cat.id;
      }
    }

    const { data, headers } = await this.fetch<WPPost[]>(
      this.api("/posts", params)
    );
    return { posts: data, headers };
  }
}
