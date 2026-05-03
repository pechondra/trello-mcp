<div align="center">

# 📋 trello-mcp

**A local Model Context Protocol (MCP) server for Trello (Atlassian)**

Bring your Trello workspaces, boards and cards into Claude, Cursor, Codex and ChatGPT.

[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)
[![Node 18+](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org/)
[![Trello API](https://img.shields.io/badge/Trello-REST%20API-0079BF.svg)](https://developer.atlassian.com/cloud/trello/rest/)
[![MCP](https://img.shields.io/badge/MCP-1.x-orange.svg)](https://modelcontextprotocol.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6.svg)](https://www.typescriptlang.org/)

[Features](#-features) · [Quick start](#-quick-start) · [Configuration](#-trello-configuration) · [MCP clients](#-mcp-client-configuration) · [Tools](#-available-tools) · [Examples](#-usage-examples) · [Troubleshooting](#-troubleshooting)

🇨🇿 **Czech version:** [README.cs.md](./README.cs.md)

</div>

---

## ✨ Features

| | |
|---|---|
| 🗂️ **Boards & lists** | Full CRUD for boards and lists, archive/unarchive, move all cards |
| 🃏 **Cards** | Create, update, delete, archive, move across lists/boards |
| 💬 **Comments** | Add comments and list comment history |
| 👥 **Members** | Assign / unassign members on cards, search and lookup members |
| 🏷️ **Labels** | Create, update, delete board labels and attach/detach on cards |
| ✅ **Checklists** | Full checklist + check item lifecycle (create, update state, delete) |
| 📎 **Attachments** | Upload files (local path / base64) or URL attachments to cards |
| 🏢 **Workspaces** | List workspaces, their boards and members |
| 🔍 **Search** | Universal search across cards / boards / organizations / members |
| 🛠️ **Escape hatch** | Generic `trello_request` for any endpoint (custom fields, webhooks…) |
| 🔐 **Auth** | API key + token via env vars (added to every request automatically) |

> **53 tools** spanning members, boards, lists, cards, attachments, checklists, labels and search.

---

## ☕ Support

This project is built and maintained in spare time. If `trello-mcp` saves you a few hours of clicking around Trello — a coffee goes a long way and keeps the updates coming.

<div align="center">

<a href="https://buymeacoffee.com/infofhv" target="_blank">
  <img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me a Coffee" />
</a>

*No pressure — a ⭐ on the repo also makes my day.*

</div>

---

## ⚡ Quick start

```bash
git clone https://github.com/pechondra/trello-mcp.git
cd trello-mcp
npm install && npm run build
```

Add to your MCP client (Claude Desktop, Claude Code, Cursor, Codex, ChatGPT — see [below](#-mcp-client-configuration)):

```json
{
  "mcpServers": {
    "trello": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/trello-mcp/dist/index.js"],
      "env": {
        "TRELLO_API_KEY": "<your-api-key>",
        "TRELLO_API_TOKEN": "<your-api-token>"
      }
    }
  }
}
```

That's it. Restart your client and start asking your model to manage your Trello.

---

## 📦 Installation

> **Requires:** Node.js ≥ 18 and `git`.

<details>
<summary><b>A) Clone &amp; build (recommended)</b></summary>

```bash
git clone https://github.com/pechondra/trello-mcp.git
cd trello-mcp
npm install
npm run build
```

The binary is `./dist/index.js`. Get its absolute path with:

```bash
echo "$(pwd)/dist/index.js"
```

</details>

<details>
<summary><b>B) Global install from GitHub</b></summary>

```bash
npm install -g github:pechondra/trello-mcp
```

This installs the `trello-mcp` command on your `PATH` (the `prepare` script automatically builds TypeScript). In your MCP client config use:

```json
{ "command": "trello-mcp", "args": [] }
```

Verify with `which trello-mcp`.

</details>

<details>
<summary><b>C) No-install via <code>npx</code></b></summary>

```bash
npx -y github:pechondra/trello-mcp
```

In your MCP client config:

```json
{
  "command": "npx",
  "args": ["-y", "github:pechondra/trello-mcp"]
}
```

> ⚠️ The first `npx` run from GitHub fetches and builds the package, which can take a moment. For repeated use prefer option A or B.

</details>

<details>
<summary><b>Updating</b></summary>

```bash
# option A (clone)
cd trello-mcp && git pull && npm install && npm run build

# option B (global install)
npm install -g github:pechondra/trello-mcp
```

</details>

---

## 🔧 Trello configuration

The server reads the following environment variables.

| Variable | Required | Default | Description |
|---|:---:|---|---|
| `TRELLO_API_KEY` | ✅ | — | API key from [trello.com/app-key](https://trello.com/app-key) (or [Power-Up admin](https://trello.com/power-ups/admin)). |
| `TRELLO_API_TOKEN` | ✅ | — | Personal token. On the API key page click **Token** to generate one (recommended scopes: read, write, account). |
| `TRELLO_BASE_URL` | ⚪ | `https://api.trello.com/1` | API base URL. Override only when proxying. |
| `TRELLO_TIMEOUT_MS` | ⚪ | `30000` | HTTP timeout in milliseconds. |

> 🔐 Tokens are sensitive — **never commit them**. Store them in your MCP client's encrypted config or in a `.env` file ignored by git.

> 💡 Per Trello's docs, **OAuth2 / Forge apps cannot use this server** — the REST endpoints used here require a personal API key + token. For OAuth flows, use Trello's official OAuth flow.

---

## 🔌 MCP client configuration

Replace `/ABSOLUTE/PATH/trello-mcp/dist/index.js` with your real path (run `pwd` inside the cloned directory).

<details>
<summary><b>🤖 Claude Desktop</b></summary>

Edit the configuration file:

| OS | Path |
|---|---|
| macOS | `~/Library/Application Support/Claude/claude_desktop_config.json` |
| Windows | `%APPDATA%\Claude\claude_desktop_config.json` |
| Linux | `~/.config/Claude/claude_desktop_config.json` |

```json
{
  "mcpServers": {
    "trello": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/trello-mcp/dist/index.js"],
      "env": {
        "TRELLO_API_KEY": "<your-api-key>",
        "TRELLO_API_TOKEN": "<your-api-token>"
      }
    }
  }
}
```

Restart Claude Desktop. The new `trello` MCP source should appear in the chat.

</details>

<details>
<summary><b>⌨️ Claude Code (CLI)</b></summary>

Easiest — add via the CLI:

```bash
claude mcp add trello \
  --env TRELLO_API_KEY=<your-api-key> \
  --env TRELLO_API_TOKEN=<your-api-token> \
  -- node /ABSOLUTE/PATH/trello-mcp/dist/index.js
```

Or edit `~/.claude.json` manually under the `mcpServers` key:

```json
{
  "mcpServers": {
    "trello": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/trello-mcp/dist/index.js"],
      "env": {
        "TRELLO_API_KEY": "<your-api-key>",
        "TRELLO_API_TOKEN": "<your-api-token>"
      }
    }
  }
}
```

For **per-project** configuration, use `.mcp.json` at the project root (same format).

</details>

<details>
<summary><b>💻 Claude Code in IDE / Cursor</b></summary>

The Cursor / VS Code Claude extension reads `.mcp.json` at the workspace root or `~/.cursor/mcp.json` (Cursor):

```json
{
  "mcpServers": {
    "trello": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/trello-mcp/dist/index.js"],
      "env": {
        "TRELLO_API_KEY": "<your-api-key>",
        "TRELLO_API_TOKEN": "<your-api-token>"
      }
    }
  }
}
```

</details>

<details>
<summary><b>🧪 OpenAI Codex CLI</b></summary>

Codex CLI (`codex`) supports MCP servers via `~/.codex/config.toml`:

```toml
[mcp_servers.trello]
command = "node"
args = ["/ABSOLUTE/PATH/trello-mcp/dist/index.js"]

[mcp_servers.trello.env]
TRELLO_API_KEY = "<your-api-key>"
TRELLO_API_TOKEN = "<your-api-token>"
```

You can then call any `trello_*` tool inside a Codex session.

</details>

<details>
<summary><b>💬 ChatGPT (OpenAI)</b></summary>

ChatGPT Desktop / Web offers two ways to wire up MCP.

**1) Local MCP via ChatGPT Desktop** *(macOS/Windows, Pro/Team/Enterprise)*

Open **Settings → Connectors → Add MCP server** and fill in:

| Field | Value |
|---|---|
| Name | `trello` |
| Command | `node` |
| Args | `/ABSOLUTE/PATH/trello-mcp/dist/index.js` |
| Env: `TRELLO_API_KEY` | `<your-api-key>` |
| Env: `TRELLO_API_TOKEN` | `<your-api-token>` |

Save, enable the server in *Connectors* and turn on **Developer mode** in the chat to allow tool calls.

**2) Custom GPT / Actions (remote access)**

ChatGPT Custom GPTs call MCP servers natively over HTTP. To expose this server on the web, wrap it with `mcp-proxy` or `supergateway`:

```bash
npx -y supergateway --stdio "node /ABSOLUTE/PATH/trello-mcp/dist/index.js" --port 8788
```

Then add an Action in your Custom GPT pointing at `https://<your-domain>:8788/sse`. We recommend running this behind an HTTPS reverse proxy with proper authorisation — see the [supergateway docs](https://github.com/supercorp-ai/supergateway).

</details>

---

## 🧰 Available tools

The server exposes **53 tools** covering the full Trello content surface. Each returns the raw JSON from the Trello REST API.

### 👤 Members & auth

| Tool | Endpoint | Purpose |
|---|---|---|
| `trello_get_me` | `GET /members/me` | The authenticated member |
| `trello_get_member` | `GET /members/{idOrUsername}` | A specific member |
| `trello_list_my_boards` | `GET /members/me/boards` | Boards visible to me |
| `trello_list_my_organizations` | `GET /members/me/organizations` | Workspaces I belong to |

### 🏢 Workspaces (organizations)

| Tool | Endpoint | Purpose |
|---|---|---|
| `trello_get_organization` | `GET /organizations/{id}` | Workspace detail |
| `trello_list_organization_boards` | `GET /organizations/{id}/boards` | Workspace boards |
| `trello_list_organization_members` | `GET /organizations/{id}/members` | Workspace members |

### 🗂️ Boards

| Tool | Endpoint | Purpose |
|---|---|---|
| `trello_get_board` | `GET /boards/{id}` | Board detail (with optional lists/cards) |
| `trello_create_board` | `POST /boards` | Create a board |
| `trello_update_board` | `PUT /boards/{id}` | Update name, desc, prefs… |
| `trello_delete_board` | `DELETE /boards/{id}` | Permanent delete |
| `trello_list_board_lists` | `GET /boards/{id}/lists` | Lists on a board |
| `trello_list_board_cards` | `GET /boards/{id}/cards` | Cards on a board |
| `trello_list_board_labels` | `GET /boards/{id}/labels` | Labels on a board |
| `trello_list_board_members` | `GET /boards/{id}/members` | Board members |
| `trello_list_board_checklists` | `GET /boards/{id}/checklists` | Board checklists |

### 📋 Lists

| Tool | Endpoint | Purpose |
|---|---|---|
| `trello_get_list` | `GET /lists/{id}` | List detail |
| `trello_create_list` | `POST /lists` | Create a list on a board |
| `trello_update_list` | `PUT /lists/{id}` | Update name, position, board… |
| `trello_archive_list` / `trello_unarchive_list` | `PUT /lists/{id}` | Toggle `closed` |
| `trello_archive_all_cards_in_list` | `POST /lists/{id}/archiveAllCards` | Bulk archive |
| `trello_move_all_cards_in_list` | `POST /lists/{id}/moveAllCards` | Bulk move |
| `trello_list_list_cards` | `GET /lists/{id}/cards` | Cards in this list |

### 🃏 Cards

| Tool | Endpoint | Purpose |
|---|---|---|
| `trello_get_card` | `GET /cards/{id}` | Card detail (incl. attachments / members / checklists) |
| `trello_create_card` | `POST /cards` | Create a card |
| `trello_update_card` | `PUT /cards/{id}` | Update fields |
| `trello_delete_card` | `DELETE /cards/{id}` | Permanent delete |
| `trello_archive_card` / `trello_unarchive_card` | `PUT /cards/{id}` | Toggle `closed` |
| `trello_move_card` | `PUT /cards/{id}` | Move between lists/boards |
| `trello_add_card_comment` | `POST /cards/{id}/actions/comments` | Add a comment |
| `trello_list_card_comments` | `GET /cards/{id}/actions?filter=commentCard` | Comment history |
| `trello_add_card_member` / `trello_remove_card_member` | `…/idMembers` | Assign / unassign |
| `trello_add_card_label` / `trello_remove_card_label` | `…/idLabels` | Attach / detach labels |
| `trello_add_card_attachment` | `POST /cards/{id}/attachments` | File / URL attachment |
| `trello_list_card_attachments` | `GET /cards/{id}/attachments` | List attachments |
| `trello_delete_card_attachment` | `DELETE /cards/{id}/attachments/{idAttachment}` | Remove attachment |

### ✅ Checklists

| Tool | Endpoint | Purpose |
|---|---|---|
| `trello_create_checklist` | `POST /checklists` | New checklist on a card |
| `trello_get_checklist` | `GET /checklists/{id}` | Checklist detail |
| `trello_update_checklist` | `PUT /checklists/{id}` | Rename / reposition |
| `trello_delete_checklist` | `DELETE /checklists/{id}` | Delete |
| `trello_add_checkitem` | `POST /checklists/{id}/checkItems` | Add an item |
| `trello_update_checkitem` | `PUT /cards/{idCard}/checkItem/{idCheckItem}` | Toggle complete / rename |
| `trello_delete_checkitem` | `DELETE /checklists/{id}/checkItems/{idCheckItem}` | Remove an item |

### 🏷️ Labels

| Tool | Endpoint | Purpose |
|---|---|---|
| `trello_create_label` | `POST /labels` | Create label on a board |
| `trello_update_label` | `PUT /labels/{id}` | Rename / recolour |
| `trello_delete_label` | `DELETE /labels/{id}` | Delete |

### 🔍 Search & generic

| Tool | Endpoint | Purpose |
|---|---|---|
| `trello_search` | `GET /search` | Universal search across cards/boards/orgs/members |
| `trello_search_members` | `GET /search/members` | Member name search |
| `trello_request` | *any* | Generic REST escape hatch — `method`, `path`, `query`, `body`, `headers` |

---

## 💡 Usage examples

<details open>
<summary><b>List my boards and create a new card on the first list</b></summary>

```json
// 1) get boards
{ "tool": "trello_list_my_boards", "args": { "filter": "open", "fields": "name,url" } }

// 2) get lists on a board
{ "tool": "trello_list_board_lists", "args": { "id": "<boardId>" } }

// 3) create a card
{
  "tool": "trello_create_card",
  "args": {
    "idList": "<listId>",
    "name": "Write monthly report",
    "desc": "Due end of week.",
    "due": "2026-05-09T17:00:00.000Z"
  }
}
```

</details>

<details>
<summary><b>Add a comment and assign a member to a card</b></summary>

```json
{ "tool": "trello_add_card_comment", "args": { "id": "<cardId>", "text": "FYI @alex – this is ready for review." } }
{ "tool": "trello_add_card_member", "args": { "id": "<cardId>", "idMember": "<memberId>" } }
```

</details>

<details>
<summary><b>Upload a file attachment from a local path</b></summary>

```json
{
  "tool": "trello_add_card_attachment",
  "args": {
    "id": "<cardId>",
    "filePath": "/Users/me/Documents/spec.pdf",
    "name": "Spec v2",
    "setCover": false
  }
}
```

Or attach a URL (no file upload needed):

```json
{
  "tool": "trello_add_card_attachment",
  "args": {
    "id": "<cardId>",
    "url": "https://example.com/diagram.png",
    "name": "Architecture diagram"
  }
}
```

</details>

<details>
<summary><b>Move a card to another list and tick a check item</b></summary>

```json
{ "tool": "trello_move_card", "args": { "id": "<cardId>", "idList": "<targetListId>", "pos": "top" } }
{
  "tool": "trello_update_checkitem",
  "args": {
    "idCard": "<cardId>",
    "idCheckItem": "<checkItemId>",
    "state": "complete"
  }
}
```

</details>

<details>
<summary><b>Search across all my Trello content</b></summary>

```json
{
  "tool": "trello_search",
  "args": {
    "query": "release v2",
    "modelTypes": "cards,boards",
    "cards_limit": 20,
    "card_fields": "name,url,due,idList"
  }
}
```

</details>

<details>
<summary><b>Custom endpoint (escape hatch)</b></summary>

```json
{
  "tool": "trello_request",
  "args": {
    "method": "GET",
    "path": "/boards/<boardId>/customFields"
  }
}
```

</details>

---

## 🩺 Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| `401 Unauthorized` / `invalid token` | Token missing, expired or revoked. Regenerate at [trello.com/app-key](https://trello.com/app-key) → **Token**. |
| `400 invalid id` | Trello uses 24-character hex ids (e.g. `5abbe4b7ddc1b351ef961414`) or shortLinks. Make sure you pass the right one. |
| `429 Too Many Requests` | Trello rate-limits at ~100 req / 10s per token. Slow down or batch. |
| Attachment upload fails | Free workspaces cap attachment size at 10 MB; check Trello plan limits. |
| Server fails to start in Claude Desktop | Check the log: macOS `~/Library/Logs/Claude/mcp*.log`. Most common: incorrect absolute path or `node` missing from `PATH`. |

---

## 🤝 Contributing

Issues and pull requests welcome at [github.com/pechondra/trello-mcp](https://github.com/pechondra/trello-mcp).

```bash
git clone https://github.com/pechondra/trello-mcp.git
cd trello-mcp
npm install
npm run dev   # tsc --watch
```

---

## 📜 Licence

[MIT](./LICENSE) © pechondra

<div align="center">

If this project helps you, consider starring it on [GitHub](https://github.com/pechondra/trello-mcp) ⭐

</div>
