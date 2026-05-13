# DoC MCP

MCP (Model Context Protocol) server for [Doctor of Credit](https://www.doctorofcredit.com/) — the leading source for bank account bonuses, credit card offers, and personal finance deals.

## Features

- **Search** posts by keyword across all categories
- **Browse** by category (Bank Accounts, Credit Cards, Brokerage, etc.)
- **Read** full post content including comments
- **Hot posts** — discover trending discussions
- **WordPress REST API** backend — no scraping needed, clean structured data

## Installation

```bash
npm install -g @guava-tech/doc-mcp
```

Or run directly:

```bash
npx @guava-tech/doc-mcp
```

## MCP Client Configuration

Add to your MCP client's configuration:

```json
{
  "mcpServers": {
    "doc-mcp": {
      "command": "npx",
      "args": ["-y", "@guava-tech/doc-mcp"]
    }
  }
}
```

See [skill/SKILL.md](skill/SKILL.md) for detailed configuration and usage examples.

## Tools

| Tool | Description |
|------|-------------|
| `doc_search` | Search posts by keyword, optionally filter by category |
| `doc_read_post` | Read a post by ID or slug, with comments |
| `doc_hot_posts` | Get trending posts within recent days |
| `doc_list_categories` | List all categories with post counts |
| `doc_category_posts` | Browse posts in a specific category |

## Development

```bash
npm install
npm run build
npm start
```

Set `DOC_MCP_DEBUG=1` for debug output.

## Architecture

```
doc-mcp/
├── src/
│   ├── index.ts          # MCP server entry — tool registration, stdio transport
│   ├── client.ts         # WordPress REST API client (fetch wrapper)
│   ├── types.ts          # TypeScript interfaces (WPPost, WPCategory, etc.)
│   └── tools/
│       ├── search.ts     # doc_search
│       ├── read-post.ts  # doc_read_post
│       ├── hot-posts.ts  # doc_hot_posts
│       ├── categories.ts # doc_list_categories, doc_category_posts
│       └── utils.ts      # HTML stripping, category extraction
├── skill/
│   └── SKILL.md          # ClawHub / OpenClaw skill definition
└── package.json
```

## Related Projects

- [DoCScan](https://github.com/imohideen/DoCScan) — Python CLI for scanning DoC active discussions
- [Nitan MCP](https://github.com/nitansde/nitan-mcp) — MCP server for US Card Forum (inspiration)

## License

MIT
