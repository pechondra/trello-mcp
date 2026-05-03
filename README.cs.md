<div align="center">

# 📋 trello-mcp

**Lokální Model Context Protocol (MCP) server pro Trello (Atlassian)**

Propojte své Trello workspaces, boardy a karty s Claude, Cursor, Codex i ChatGPT.

[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)
[![Node 18+](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org/)
[![Trello API](https://img.shields.io/badge/Trello-REST%20API-0079BF.svg)](https://developer.atlassian.com/cloud/trello/rest/)
[![MCP](https://img.shields.io/badge/MCP-1.x-orange.svg)](https://modelcontextprotocol.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6.svg)](https://www.typescriptlang.org/)

[Vlastnosti](#-vlastnosti) · [Rychlý start](#-rychlý-start) · [Konfigurace](#-konfigurace-trello) · [MCP klienti](#-konfigurace-mcp-klientů) · [Nástroje](#-dostupné-nástroje) · [Příklady](#-příklady-použití) · [Troubleshooting](#-řešení-problémů)

🇬🇧 **English version:** [README.md](./README.md)

</div>

---

## ✨ Vlastnosti

| | |
|---|---|
| 🗂️ **Boardy a listy** | Plný CRUD pro boardy a listy, archivace/odarchivování, hromadné přesuny |
| 🃏 **Karty** | Vytvořit, upravit, smazat, archivovat, přesouvat mezi listy/boardy |
| 💬 **Komentáře** | Přidávání komentářů a výpis historie |
| 👥 **Členové** | Přiřazení / odebrání členů na kartách, vyhledávání a lookup |
| 🏷️ **Labels** | Vytváření, úprava, mazání labelů a jejich připojování ke kartám |
| ✅ **Checklisty** | Plný životní cyklus checklistů a check itemů (vytvoření, stav, smazání) |
| 📎 **Přílohy** | Upload souborů (lokální cesta / base64) nebo URL přílohy ke kartám |
| 🏢 **Workspaces** | List workspaces, jejich boardů a členů |
| 🔍 **Vyhledávání** | Univerzální search napříč kartami / boardy / organizacemi / členy |
| 🛠️ **Escape hatch** | Generický `trello_request` pro libovolný endpoint (custom fields, webhooks…) |
| 🔐 **Auth** | API key + token přes env proměnné (přidají se automaticky ke každému dotazu) |

> **53 nástrojů** napříč členy, boardy, listy, kartami, přílohami, checklisty, labely a vyhledáváním.

---

## ☕ Podpořte projekt

Tenhle MCP server vzniká a udržuje se ve volném čase. Pokud vám `trello-mcp` ušetří pár hodin proklikávání v Trellu — káva dlouho vydrží a pomůže projektu růst.

<div align="center">

<a href="https://buymeacoffee.com/infofhv" target="_blank">
  <img src="https://img.shields.io/badge/Kupte%20mi%20kávu-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me a Coffee" />
</a>

*Bez tlaku — ⭐ na repu mi taky udělá radost.*

</div>

---

## ⚡ Rychlý start

```bash
git clone https://github.com/pechondra/trello-mcp.git
cd trello-mcp
npm install && npm run build
```

Přidejte do svého MCP klienta (Claude Desktop, Claude Code, Cursor, Codex, ChatGPT — viz [níže](#-konfigurace-mcp-klientů)):

```json
{
  "mcpServers": {
    "trello": {
      "command": "node",
      "args": ["/ABSOLUTNI/CESTA/trello-mcp/dist/index.js"],
      "env": {
        "TRELLO_API_KEY": "<vas-api-key>",
        "TRELLO_API_TOKEN": "<vas-api-token>"
      }
    }
  }
}
```

A je to. Restartujte klienta a začněte modelu zadávat úkoly nad Trellem.

---

## 📦 Instalace

> **Vyžaduje:** Node.js ≥ 18 a `git`.

<details>
<summary><b>A) Clone &amp; build (doporučeno)</b></summary>

```bash
git clone https://github.com/pechondra/trello-mcp.git
cd trello-mcp
npm install
npm run build
```

Hotová binárka: `./dist/index.js`. Absolutní cestu zjistíte:

```bash
echo "$(pwd)/dist/index.js"
```

</details>

<details>
<summary><b>B) Globální instalace přímo z GitHubu</b></summary>

```bash
npm install -g github:pechondra/trello-mcp
```

Tím se nainstaluje příkaz `trello-mcp` do `PATH` (skript `prepare` automaticky vybuilduje TypeScript). V konfiguraci MCP klienta pak použijete:

```json
{ "command": "trello-mcp", "args": [] }
```

Cestu lze ověřit přes `which trello-mcp`.

</details>

<details>
<summary><b>C) Bez instalace přes <code>npx</code></b></summary>

```bash
npx -y github:pechondra/trello-mcp
```

V konfiguraci MCP klienta:

```json
{
  "command": "npx",
  "args": ["-y", "github:pechondra/trello-mcp"]
}
```

> ⚠️ První spuštění přes `npx` z GitHubu balíček stáhne a vybuilduje (může chvíli trvat). Pro produkční / opakované použití preferujte variantu A nebo B.

</details>

<details>
<summary><b>Aktualizace</b></summary>

```bash
# varianta A (clone)
cd trello-mcp && git pull && npm install && npm run build

# varianta B (globální)
npm install -g github:pechondra/trello-mcp
```

</details>

---

## 🔧 Konfigurace Trello

Server čte tyto proměnné prostředí.

| Proměnná | Povinné | Default | Popis |
|---|:---:|---|---|
| `TRELLO_API_KEY` | ✅ | — | API key z [trello.com/app-key](https://trello.com/app-key) (nebo [Power-Up admin](https://trello.com/power-ups/admin)). |
| `TRELLO_API_TOKEN` | ✅ | — | Personal token. Na stránce s API key klikněte na **Token** a vygenerujte (doporučené scopes: read, write, account). |
| `TRELLO_BASE_URL` | ⚪ | `https://api.trello.com/1` | API base URL. Měnit jen při proxy. |
| `TRELLO_TIMEOUT_MS` | ⚪ | `30000` | HTTP timeout v ms. |

> 🔐 Tokeny jsou citlivé — **nikdy je nedávejte do gitu**. Ukládejte je do šifrované konfigurace MCP klienta nebo do `.env` souboru ignorovaného gitem.

> 💡 Podle Trello docs **OAuth2 / Forge aplikace tento server nevyužijí** — REST endpointy zde používané vyžadují personal API key + token. Pro OAuth flow použijte oficiální Trello OAuth.

---

## 🔌 Konfigurace MCP klientů

Cestu `/ABSOLUTNI/CESTA/trello-mcp/dist/index.js` v příkladech nahraďte skutečnou cestou (z `pwd` v naklonovaném adresáři).

<details>
<summary><b>🤖 Claude Desktop</b></summary>

Konfigurační soubor:

| OS | Cesta |
|---|---|
| macOS | `~/Library/Application Support/Claude/claude_desktop_config.json` |
| Windows | `%APPDATA%\Claude\claude_desktop_config.json` |
| Linux | `~/.config/Claude/claude_desktop_config.json` |

```json
{
  "mcpServers": {
    "trello": {
      "command": "node",
      "args": ["/ABSOLUTNI/CESTA/trello-mcp/dist/index.js"],
      "env": {
        "TRELLO_API_KEY": "<vas-api-key>",
        "TRELLO_API_TOKEN": "<vas-api-token>"
      }
    }
  }
}
```

Restartujte Claude Desktop. V chatu by se měl objevit nový MCP zdroj `trello`.

</details>

<details>
<summary><b>⌨️ Claude Code (CLI)</b></summary>

Nejjednodušší — přidat přes CLI:

```bash
claude mcp add trello \
  --env TRELLO_API_KEY=<vas-api-key> \
  --env TRELLO_API_TOKEN=<vas-api-token> \
  -- node /ABSOLUTNI/CESTA/trello-mcp/dist/index.js
```

Nebo ručně do `~/.claude.json` (klíč `mcpServers`):

```json
{
  "mcpServers": {
    "trello": {
      "command": "node",
      "args": ["/ABSOLUTNI/CESTA/trello-mcp/dist/index.js"],
      "env": {
        "TRELLO_API_KEY": "<vas-api-key>",
        "TRELLO_API_TOKEN": "<vas-api-token>"
      }
    }
  }
}
```

Pro **per-project** nastavení použijte `.mcp.json` v rootu projektu (stejný formát).

</details>

<details>
<summary><b>💻 Claude Code v IDE / Cursor</b></summary>

Cursor / VS Code Claude rozšíření čte `.mcp.json` v rootu workspace nebo `~/.cursor/mcp.json` (Cursor):

```json
{
  "mcpServers": {
    "trello": {
      "command": "node",
      "args": ["/ABSOLUTNI/CESTA/trello-mcp/dist/index.js"],
      "env": {
        "TRELLO_API_KEY": "<vas-api-key>",
        "TRELLO_API_TOKEN": "<vas-api-token>"
      }
    }
  }
}
```

</details>

<details>
<summary><b>🧪 OpenAI Codex CLI</b></summary>

Codex CLI (`codex`) podporuje MCP servery v `~/.codex/config.toml`:

```toml
[mcp_servers.trello]
command = "node"
args = ["/ABSOLUTNI/CESTA/trello-mcp/dist/index.js"]

[mcp_servers.trello.env]
TRELLO_API_KEY = "<vas-api-key>"
TRELLO_API_TOKEN = "<vas-api-token>"
```

Pak v rámci Codex relace volejte tooly `trello_*`.

</details>

<details>
<summary><b>💬 ChatGPT (OpenAI)</b></summary>

ChatGPT Desktop / Web má dva způsoby napojení MCP.

**1) Lokální MCP přes ChatGPT Desktop** *(macOS/Windows, Pro/Team/Enterprise)*

Otevřete **Settings → Connectors → Add MCP server** a vyplňte:

| Pole | Hodnota |
|---|---|
| Name | `trello` |
| Command | `node` |
| Args | `/ABSOLUTNI/CESTA/trello-mcp/dist/index.js` |
| Env: `TRELLO_API_KEY` | `<vas-api-key>` |
| Env: `TRELLO_API_TOKEN` | `<vas-api-token>` |

Uložte, povolte server v dialogu *Connectors* a v chatu zapněte **Developer mode** (umožní volat tools).

**2) Custom GPT / Actions (vzdálený přístup)**

ChatGPT Custom GPTs volají MCP servery nativně přes HTTP. Pro vystavení tohoto serveru na webu použijte `mcp-proxy` nebo `supergateway`:

```bash
npx -y supergateway --stdio "node /ABSOLUTNI/CESTA/trello-mcp/dist/index.js" --port 8788
```

Pak v Custom GPT přidejte Action s `https://<vase-domena>:8788/sse`. Doporučujeme provoz za HTTPS reverse proxy s autorizací — viz [docs supergateway](https://github.com/supercorp-ai/supergateway).

</details>

---

## 🧰 Dostupné nástroje

Server publikuje **53 nástrojů** pokrývajících celou Trello content surface. Každý vrací JSON z Trello REST API.

### 👤 Členové & auth

| Tool | Endpoint | Účel |
|---|---|---|
| `trello_get_me` | `GET /members/me` | Aktuální přihlášený člen |
| `trello_get_member` | `GET /members/{idOrUsername}` | Konkrétní člen |
| `trello_list_my_boards` | `GET /members/me/boards` | Boardy, které vidím |
| `trello_list_my_organizations` | `GET /members/me/organizations` | Workspaces, kde jsem |

### 🏢 Workspaces (organizace)

| Tool | Endpoint | Účel |
|---|---|---|
| `trello_get_organization` | `GET /organizations/{id}` | Detail workspace |
| `trello_list_organization_boards` | `GET /organizations/{id}/boards` | Boardy ve workspace |
| `trello_list_organization_members` | `GET /organizations/{id}/members` | Členové ve workspace |

### 🗂️ Boardy

| Tool | Endpoint | Účel |
|---|---|---|
| `trello_get_board` | `GET /boards/{id}` | Detail boardu (volitelně lists/cards) |
| `trello_create_board` | `POST /boards` | Vytvořit board |
| `trello_update_board` | `PUT /boards/{id}` | Upravit name, desc, prefs… |
| `trello_delete_board` | `DELETE /boards/{id}` | Trvalé smazání |
| `trello_list_board_lists` | `GET /boards/{id}/lists` | Listy na boardu |
| `trello_list_board_cards` | `GET /boards/{id}/cards` | Karty na boardu |
| `trello_list_board_labels` | `GET /boards/{id}/labels` | Labels na boardu |
| `trello_list_board_members` | `GET /boards/{id}/members` | Členové boardu |
| `trello_list_board_checklists` | `GET /boards/{id}/checklists` | Checklisty boardu |

### 📋 Listy

| Tool | Endpoint | Účel |
|---|---|---|
| `trello_get_list` | `GET /lists/{id}` | Detail listu |
| `trello_create_list` | `POST /lists` | Vytvořit list na boardu |
| `trello_update_list` | `PUT /lists/{id}` | Upravit name, position, board… |
| `trello_archive_list` / `trello_unarchive_list` | `PUT /lists/{id}` | Toggle `closed` |
| `trello_archive_all_cards_in_list` | `POST /lists/{id}/archiveAllCards` | Hromadná archivace |
| `trello_move_all_cards_in_list` | `POST /lists/{id}/moveAllCards` | Hromadný přesun |
| `trello_list_list_cards` | `GET /lists/{id}/cards` | Karty v listu |

### 🃏 Karty

| Tool | Endpoint | Účel |
|---|---|---|
| `trello_get_card` | `GET /cards/{id}` | Detail karty (vč. attachments / members / checklists) |
| `trello_create_card` | `POST /cards` | Vytvořit kartu |
| `trello_update_card` | `PUT /cards/{id}` | Update polí |
| `trello_delete_card` | `DELETE /cards/{id}` | Trvalé smazání |
| `trello_archive_card` / `trello_unarchive_card` | `PUT /cards/{id}` | Toggle `closed` |
| `trello_move_card` | `PUT /cards/{id}` | Přesun mezi listy/boardy |
| `trello_add_card_comment` | `POST /cards/{id}/actions/comments` | Přidat komentář |
| `trello_list_card_comments` | `GET /cards/{id}/actions?filter=commentCard` | Historie komentářů |
| `trello_add_card_member` / `trello_remove_card_member` | `…/idMembers` | Přiřadit / odebrat |
| `trello_add_card_label` / `trello_remove_card_label` | `…/idLabels` | Připojit / odebrat label |
| `trello_add_card_attachment` | `POST /cards/{id}/attachments` | Soubor / URL příloha |
| `trello_list_card_attachments` | `GET /cards/{id}/attachments` | List příloh |
| `trello_delete_card_attachment` | `DELETE /cards/{id}/attachments/{idAttachment}` | Odstranit přílohu |

### ✅ Checklisty

| Tool | Endpoint | Účel |
|---|---|---|
| `trello_create_checklist` | `POST /checklists` | Nový checklist na kartě |
| `trello_get_checklist` | `GET /checklists/{id}` | Detail |
| `trello_update_checklist` | `PUT /checklists/{id}` | Přejmenovat / přesunout |
| `trello_delete_checklist` | `DELETE /checklists/{id}` | Smazat |
| `trello_add_checkitem` | `POST /checklists/{id}/checkItems` | Přidat položku |
| `trello_update_checkitem` | `PUT /cards/{idCard}/checkItem/{idCheckItem}` | Toggle complete / přejmenovat |
| `trello_delete_checkitem` | `DELETE /checklists/{id}/checkItems/{idCheckItem}` | Smazat položku |

### 🏷️ Labels

| Tool | Endpoint | Účel |
|---|---|---|
| `trello_create_label` | `POST /labels` | Vytvořit label na boardu |
| `trello_update_label` | `PUT /labels/{id}` | Přejmenovat / změnit barvu |
| `trello_delete_label` | `DELETE /labels/{id}` | Smazat |

### 🔍 Vyhledávání & generic

| Tool | Endpoint | Účel |
|---|---|---|
| `trello_search` | `GET /search` | Univerzální search napříč kartami/boardy/orgs/členy |
| `trello_search_members` | `GET /search/members` | Hledání členů podle jména |
| `trello_request` | *libovolný* | Generický REST escape hatch — `method`, `path`, `query`, `body`, `headers` |

---

## 💡 Příklady použití

<details open>
<summary><b>List mých boardů a vytvoření karty v prvním listu</b></summary>

```json
// 1) získat boardy
{ "tool": "trello_list_my_boards", "args": { "filter": "open", "fields": "name,url" } }

// 2) lists na boardu
{ "tool": "trello_list_board_lists", "args": { "id": "<boardId>" } }

// 3) vytvořit kartu
{
  "tool": "trello_create_card",
  "args": {
    "idList": "<listId>",
    "name": "Napsat měsíční report",
    "desc": "Termín do konce týdne.",
    "due": "2026-05-09T17:00:00.000Z"
  }
}
```

</details>

<details>
<summary><b>Přidat komentář a přiřadit člena ke kartě</b></summary>

```json
{ "tool": "trello_add_card_comment", "args": { "id": "<cardId>", "text": "FYI @alex – připraveno k review." } }
{ "tool": "trello_add_card_member", "args": { "id": "<cardId>", "idMember": "<memberId>" } }
```

</details>

<details>
<summary><b>Upload souboru jako příloha karty</b></summary>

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

Nebo jen URL příloha (bez uploadu):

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
<summary><b>Přesun karty do jiného listu a odškrtnutí check itemu</b></summary>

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
<summary><b>Vyhledávání napříč Trellem</b></summary>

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

## 🩺 Řešení problémů

| Symptom | Pravděpodobná příčina / oprava |
|---|---|
| `401 Unauthorized` / `invalid token` | Token chybí, expiroval nebo byl odvolán. Vygenerujte nový na [trello.com/app-key](https://trello.com/app-key) → **Token**. |
| `400 invalid id` | Trello používá 24znakové hex id (např. `5abbe4b7ddc1b351ef961414`) nebo shortLinks. Zkontrolujte hodnotu. |
| `429 Too Many Requests` | Trello má rate limit ~100 req / 10 s na token. Zpomalte nebo batchujte. |
| Upload přílohy selhává | Free workspaces mají limit 10 MB na přílohu; zkontrolujte plán Trella. |
| Server nestartuje v Claude Desktop | Zkontrolujte log: macOS `~/Library/Logs/Claude/mcp*.log`. Nejčastější chyba: špatná absolutní cesta nebo chybějící `node` v `PATH`. |

---

## 🤝 Příspěvky

Issues a pull requesty vítány na [github.com/pechondra/trello-mcp](https://github.com/pechondra/trello-mcp).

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

Pokud vám projekt pomohl, dejte mu prosím ⭐ na [GitHubu](https://github.com/pechondra/trello-mcp).

</div>
