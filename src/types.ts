/** WordPress REST API response types for Doctor of Credit */

export interface WPPost {
  id: number;
  date: string;
  modified: string;
  slug: string;
  status: string;
  type: string;
  link: string;
  title: {
    rendered: string;
  };
  content: {
    rendered: string;
    protected: boolean;
  };
  excerpt: {
    rendered: string;
    protected: boolean;
  };
  categories: number[];
  tags: number[];
  _embedded?: {
    "wp:term"?: WPTerm[][];
    author?: WPAuthor[];
    "wp:featuredmedia"?: WPMedia[];
  };
}

export interface WPCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  parent: number;
  count: number;
  link: string;
}

export interface WPTag {
  id: number;
  name: string;
  slug: string;
  count: number;
}

export type WPTerm = WPCategory | WPTag;

export interface WPAuthor {
  id: number;
  name: string;
  avatar_urls?: Record<string, string>;
}

export interface WPMedia {
  id: number;
  source_url: string;
  alt_text: string;
}

export interface WPComment {
  id: number;
  post: number;
  parent: number;
  author_name: string;
  date: string;
  content: {
    rendered: string;
  };
  status: string;
}

/** Parsed post for tool output */
export interface ParsedPost {
  id: number;
  title: string;
  url: string;
  date: string;
  modified: string;
  excerpt: string;
  categories: string[];
  commentCount: number;
}

/** Parsed post with full content */
export interface ParsedPostFull extends ParsedPost {
  content: string;
  comments: ParsedComment[];
}

export interface ParsedComment {
  id: number;
  author: string;
  date: string;
  content: string;
}

/** WordPress API list response headers */
export interface WPHeaders {
  total: number;
  totalPages: number;
}

/** Search options */
export interface SearchOptions {
  query: string;
  category?: string;
  page?: number;
  perPage?: number;
}

/** Category posts options */
export interface CategoryPostsOptions {
  category: string;
  page?: number;
  perPage?: number;
}

/** Hot posts options */
export interface HotPostsOptions {
  days?: number;
  minComments?: number;
  limit?: number;
}
