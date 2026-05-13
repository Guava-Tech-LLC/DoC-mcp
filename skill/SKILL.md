# DoC MCP Skill

MCP server for Doctor of Credit — search, browse, and read bank bonus and credit card posts.

## Configuration

Add to your MCP client configuration (Claude Desktop, OpenClaw, Poke, etc.):

### Via npx (recommended)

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

### Via global install

```bash
npm install -g @guava-tech/doc-mcp
```

```json
{
  "mcpServers": {
    "doc-mcp": {
      "command": "doc-mcp"
    }
  }
}
```

## Tools

| Tool | Description | Key Parameters |
|------|-------------|----------------|
| `doc_search` | Search posts by keyword, optionally filtered by category | `query`, `category?`, `page?`, `per_page?` |
| `doc_read_post` | Read a post with full content and comments | `id`, `include_comments?`, `comment_limit?` |
| `doc_hot_posts` | Get trending posts within recent days | `days?`, `limit?` |
| `doc_list_categories` | List all DoC categories with post counts | _(none)_ |
| `doc_category_posts` | Browse posts in a specific category | `category`, `page?`, `per_page?` |

## Example Usage

```
Search for Chase bank bonuses:
  doc_search --query "chase checking bonus" --category "bank-accounts"

Find recent credit card offers:
  doc_category_posts --category "credit-cards" --per_page 5

Read a specific post:
  doc_read_post --id "chase-sapphire-preferred-100k"

Check what's hot this week:
  doc_hot_posts --days 7 --limit 10

List all categories:
  doc_list_categories
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DOC_MCP_DEBUG` | Enable debug logging to stderr | _(unset)_ |

## Source

- GitHub: https://github.com/Guava-Tech-LLC/DoC-mcp
- npm: https://www.npmjs.com/package/@guava-tech/doc-mcp
- Website: https://www.doctorofcredit.com
