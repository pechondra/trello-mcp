import type { TrelloClient, TrelloQuery } from "./client.js";

export interface ToolDef {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  handler: (args: Record<string, unknown>, client: TrelloClient) => Promise<unknown>;
}

const fieldsParam = {
  fields: {
    description:
      "Comma-separated list of fields to return (Trello-style), or 'all'. Example: 'name,desc,due'",
  },
};

function buildQuery(args: Record<string, unknown>, allow: string[]): TrelloQuery {
  const q: Record<string, unknown> = {};
  for (const k of allow) if (args[k] !== undefined) q[k] = args[k];
  return Object.keys(q).length ? q : undefined;
}

export const TOOLS: ToolDef[] = [
  // ────────────── Members / Auth ──────────────
  {
    name: "trello_get_me",
    description: "Get the authenticated member (GET /members/me).",
    inputSchema: {
      type: "object",
      properties: { ...fieldsParam },
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("GET", "/members/me", { query: buildQuery(args, ["fields"]) }),
  },
  {
    name: "trello_get_member",
    description: "Get a member by id or username (GET /members/{idOrUsername}).",
    inputSchema: {
      type: "object",
      properties: {
        idOrUsername: { type: "string" },
        ...fieldsParam,
      },
      required: ["idOrUsername"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/members/${args.idOrUsername}`, { query: buildQuery(args, ["fields"]) }),
  },
  {
    name: "trello_list_my_boards",
    description: "List boards the authenticated member belongs to (GET /members/me/boards).",
    inputSchema: {
      type: "object",
      properties: {
        filter: {
          type: "string",
          description: "open|closed|members|organization|public|starred|all (default: all)",
        },
        ...fieldsParam,
      },
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", "/members/me/boards", { query: buildQuery(args, ["filter", "fields"]) }),
  },
  {
    name: "trello_list_my_organizations",
    description: "List workspaces (organizations) the authenticated member belongs to.",
    inputSchema: {
      type: "object",
      properties: { ...fieldsParam },
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", "/members/me/organizations", { query: buildQuery(args, ["fields"]) }),
  },

  // ────────────── Workspaces (Organizations) ──────────────
  {
    name: "trello_get_organization",
    description: "Get a workspace (organization) by id (GET /organizations/{id}).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" }, ...fieldsParam },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/organizations/${args.id}`, { query: buildQuery(args, ["fields"]) }),
  },
  {
    name: "trello_list_organization_boards",
    description: "List boards in a workspace (GET /organizations/{id}/boards).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        filter: { type: "string" },
        ...fieldsParam,
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/organizations/${args.id}/boards`, {
        query: buildQuery(args, ["filter", "fields"]),
      }),
  },
  {
    name: "trello_list_organization_members",
    description: "List members in a workspace (GET /organizations/{id}/members).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" }, ...fieldsParam },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/organizations/${args.id}/members`, { query: buildQuery(args, ["fields"]) }),
  },

  // ────────────── Boards ──────────────
  {
    name: "trello_get_board",
    description: "Get a board by id (GET /boards/{id}).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        ...fieldsParam,
        lists: { type: "string", description: "open|closed|none|all" },
        cards: { type: "string", description: "open|closed|none|all|visible" },
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/boards/${args.id}`, { query: buildQuery(args, ["fields", "lists", "cards"]) }),
  },
  {
    name: "trello_create_board",
    description: "Create a new board (POST /boards).",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        desc: { type: "string" },
        idOrganization: { type: "string", description: "Workspace id" },
        defaultLabels: { type: "boolean" },
        defaultLists: { type: "boolean" },
        prefs_permissionLevel: { type: "string", enum: ["org", "private", "public"] },
        prefs_voting: { type: "string" },
        prefs_comments: { type: "string" },
        prefs_invitations: { type: "string" },
        prefs_selfJoin: { type: "boolean" },
        prefs_cardCovers: { type: "boolean" },
        prefs_background: { type: "string" },
        prefs_cardAging: { type: "string" },
      },
      required: ["name"],
      additionalProperties: true,
    },
    handler: async (args, c) => c.request("POST", "/boards", { query: args }),
  },
  {
    name: "trello_update_board",
    description: "Update a board (PUT /boards/{id}).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        name: { type: "string" },
        desc: { type: "string" },
        closed: { type: "boolean" },
        idOrganization: { type: "string" },
        subscribed: { type: "boolean" },
      },
      required: ["id"],
      additionalProperties: true,
    },
    handler: async (args, c) => {
      const { id, ...rest } = args;
      return c.request("PUT", `/boards/${id}`, { query: rest });
    },
  },
  {
    name: "trello_delete_board",
    description: "Delete a board (DELETE /boards/{id}). This is permanent.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("DELETE", `/boards/${args.id}`),
  },
  {
    name: "trello_list_board_lists",
    description: "List the lists on a board (GET /boards/{id}/lists).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        filter: { type: "string", description: "open|closed|all|none" },
        cards: { type: "string", description: "open|closed|all|none|visible" },
        ...fieldsParam,
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/boards/${args.id}/lists`, {
        query: buildQuery(args, ["filter", "cards", "fields"]),
      }),
  },
  {
    name: "trello_list_board_cards",
    description: "List cards on a board (GET /boards/{id}/cards). Pass filter='open|closed|all|visible'.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        filter: { type: "string" },
        ...fieldsParam,
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => {
      const filter = args.filter ?? "open";
      return c.request("GET", `/boards/${args.id}/cards/${filter}`, {
        query: buildQuery(args, ["fields"]),
      });
    },
  },
  {
    name: "trello_list_board_labels",
    description: "List labels on a board (GET /boards/{id}/labels).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        ...fieldsParam,
        limit: { type: "number" },
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/boards/${args.id}/labels`, { query: buildQuery(args, ["fields", "limit"]) }),
  },
  {
    name: "trello_list_board_members",
    description: "List members of a board (GET /boards/{id}/members).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" }, ...fieldsParam },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/boards/${args.id}/members`, { query: buildQuery(args, ["fields"]) }),
  },
  {
    name: "trello_list_board_checklists",
    description: "List checklists on a board (GET /boards/{id}/checklists).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("GET", `/boards/${args.id}/checklists`),
  },

  // ────────────── Lists ──────────────
  {
    name: "trello_get_list",
    description: "Get a list by id (GET /lists/{id}).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" }, ...fieldsParam },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/lists/${args.id}`, { query: buildQuery(args, ["fields"]) }),
  },
  {
    name: "trello_create_list",
    description: "Create a list on a board (POST /lists).",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        idBoard: { type: "string" },
        pos: {
          description: "Position: 'top', 'bottom' or a number",
        },
      },
      required: ["name", "idBoard"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("POST", "/lists", { query: args }),
  },
  {
    name: "trello_update_list",
    description: "Update a list (PUT /lists/{id}).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        name: { type: "string" },
        closed: { type: "boolean", description: "Archive when true" },
        pos: {},
        idBoard: { type: "string", description: "Move to another board" },
        subscribed: { type: "boolean" },
      },
      required: ["id"],
      additionalProperties: true,
    },
    handler: async (args, c) => {
      const { id, ...rest } = args;
      return c.request("PUT", `/lists/${id}`, { query: rest });
    },
  },
  {
    name: "trello_archive_list",
    description: "Archive (close) a list — shortcut for update with closed=true.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("PUT", `/lists/${args.id}`, { query: { closed: true } }),
  },
  {
    name: "trello_unarchive_list",
    description: "Unarchive (reopen) a list — shortcut for update with closed=false.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("PUT", `/lists/${args.id}`, { query: { closed: false } }),
  },
  {
    name: "trello_archive_all_cards_in_list",
    description: "Archive all cards in a list (POST /lists/{id}/archiveAllCards).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("POST", `/lists/${args.id}/archiveAllCards`),
  },
  {
    name: "trello_move_all_cards_in_list",
    description: "Move all cards in a list to another list (POST /lists/{id}/moveAllCards).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        idBoard: { type: "string" },
        idList: { type: "string" },
      },
      required: ["id", "idBoard", "idList"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("POST", `/lists/${args.id}/moveAllCards`, {
        query: { idBoard: args.idBoard, idList: args.idList },
      }),
  },
  {
    name: "trello_list_list_cards",
    description: "List cards in a specific list (GET /lists/{id}/cards).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        ...fieldsParam,
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/lists/${args.id}/cards`, { query: buildQuery(args, ["fields"]) }),
  },

  // ────────────── Cards ──────────────
  {
    name: "trello_get_card",
    description: "Get a card by id (GET /cards/{id}).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        ...fieldsParam,
        attachments: { type: ["boolean", "string"], description: "true/false/cover" },
        members: { type: "boolean" },
        checklists: { type: "string", description: "all|none" },
        actions: { type: "string", description: "comma-separated action types" },
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/cards/${args.id}`, {
        query: buildQuery(args, ["fields", "attachments", "members", "checklists", "actions"]),
      }),
  },
  {
    name: "trello_create_card",
    description: "Create a card (POST /cards). Required: idList. Optional: name, desc, due, idMembers, idLabels, pos.",
    inputSchema: {
      type: "object",
      properties: {
        idList: { type: "string" },
        name: { type: "string" },
        desc: { type: "string" },
        pos: {},
        due: { type: ["string", "null"], description: "ISO date" },
        start: { type: ["string", "null"], description: "ISO date" },
        dueComplete: { type: "boolean" },
        idMembers: { type: "array", items: { type: "string" } },
        idLabels: { type: "array", items: { type: "string" } },
        urlSource: { type: "string" },
        idCardSource: { type: "string", description: "Copy from existing card" },
        keepFromSource: {
          type: "string",
          description: "Comma-separated. Used with idCardSource.",
        },
      },
      required: ["idList"],
      additionalProperties: true,
    },
    handler: async (args, c) => c.request("POST", "/cards", { query: args }),
  },
  {
    name: "trello_update_card",
    description: "Update a card (PUT /cards/{id}). Use closed=true to archive, idList to move, idBoard to move across boards.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        name: { type: "string" },
        desc: { type: "string" },
        closed: { type: "boolean" },
        idList: { type: "string" },
        idBoard: { type: "string" },
        pos: {},
        due: { type: ["string", "null"] },
        start: { type: ["string", "null"] },
        dueComplete: { type: "boolean" },
        idMembers: { type: "array", items: { type: "string" } },
        idLabels: { type: "array", items: { type: "string" } },
        subscribed: { type: "boolean" },
      },
      required: ["id"],
      additionalProperties: true,
    },
    handler: async (args, c) => {
      const { id, ...rest } = args;
      return c.request("PUT", `/cards/${id}`, { query: rest });
    },
  },
  {
    name: "trello_delete_card",
    description: "Permanently delete a card (DELETE /cards/{id}).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("DELETE", `/cards/${args.id}`),
  },
  {
    name: "trello_archive_card",
    description: "Archive a card — shortcut for update with closed=true.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("PUT", `/cards/${args.id}`, { query: { closed: true } }),
  },
  {
    name: "trello_unarchive_card",
    description: "Unarchive a card — shortcut for update with closed=false.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("PUT", `/cards/${args.id}`, { query: { closed: false } }),
  },
  {
    name: "trello_move_card",
    description: "Move a card to a different list (and optionally board).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        idList: { type: "string" },
        idBoard: { type: "string" },
        pos: {},
      },
      required: ["id", "idList"],
      additionalProperties: false,
    },
    handler: async (args, c) => {
      const { id, ...rest } = args;
      return c.request("PUT", `/cards/${id}`, { query: rest });
    },
  },
  {
    name: "trello_add_card_comment",
    description: "Add a comment to a card (POST /cards/{id}/actions/comments).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        text: { type: "string" },
      },
      required: ["id", "text"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("POST", `/cards/${args.id}/actions/comments`, { query: { text: args.text } }),
  },
  {
    name: "trello_list_card_comments",
    description: "List comments on a card (GET /cards/{id}/actions?filter=commentCard).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" }, limit: { type: "number" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("GET", `/cards/${args.id}/actions`, {
        query: { filter: "commentCard", limit: args.limit },
      }),
  },
  {
    name: "trello_add_card_member",
    description: "Add a member to a card (POST /cards/{id}/idMembers).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" }, idMember: { type: "string" } },
      required: ["id", "idMember"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("POST", `/cards/${args.id}/idMembers`, { query: { value: args.idMember } }),
  },
  {
    name: "trello_remove_card_member",
    description: "Remove a member from a card (DELETE /cards/{id}/idMembers/{idMember}).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" }, idMember: { type: "string" } },
      required: ["id", "idMember"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("DELETE", `/cards/${args.id}/idMembers/${args.idMember}`),
  },
  {
    name: "trello_add_card_label",
    description: "Attach a label to a card (POST /cards/{id}/idLabels).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" }, idLabel: { type: "string" } },
      required: ["id", "idLabel"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("POST", `/cards/${args.id}/idLabels`, { query: { value: args.idLabel } }),
  },
  {
    name: "trello_remove_card_label",
    description: "Remove a label from a card (DELETE /cards/{id}/idLabels/{idLabel}).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" }, idLabel: { type: "string" } },
      required: ["id", "idLabel"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("DELETE", `/cards/${args.id}/idLabels/${args.idLabel}`),
  },
  {
    name: "trello_add_card_attachment",
    description:
      "Attach a file or URL to a card. Provide one of: filePath (local), fileBase64, or url. (POST /cards/{id}/attachments).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        filePath: { type: "string" },
        fileBase64: { type: "string" },
        fileName: { type: "string" },
        mimeType: { type: "string" },
        url: { type: "string" },
        name: { type: "string", description: "Optional display name" },
        setCover: { type: "boolean" },
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.uploadAttachment(String(args.id), {
        filePath: args.filePath as string | undefined,
        fileBase64: args.fileBase64 as string | undefined,
        fileName: args.fileName as string | undefined,
        mimeType: args.mimeType as string | undefined,
        url: args.url as string | undefined,
        name: args.name as string | undefined,
        setCover: args.setCover as boolean | undefined,
      }),
  },
  {
    name: "trello_list_card_attachments",
    description: "List attachments on a card (GET /cards/{id}/attachments).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("GET", `/cards/${args.id}/attachments`),
  },
  {
    name: "trello_delete_card_attachment",
    description: "Delete an attachment from a card (DELETE /cards/{id}/attachments/{idAttachment}).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" }, idAttachment: { type: "string" } },
      required: ["id", "idAttachment"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("DELETE", `/cards/${args.id}/attachments/${args.idAttachment}`),
  },

  // ────────────── Checklists ──────────────
  {
    name: "trello_create_checklist",
    description: "Create a checklist on a card (POST /checklists).",
    inputSchema: {
      type: "object",
      properties: {
        idCard: { type: "string" },
        name: { type: "string" },
        pos: {},
        idChecklistSource: { type: "string", description: "Copy from existing checklist" },
      },
      required: ["idCard"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("POST", "/checklists", { query: args }),
  },
  {
    name: "trello_get_checklist",
    description: "Get a checklist by id (GET /checklists/{id}).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("GET", `/checklists/${args.id}`),
  },
  {
    name: "trello_update_checklist",
    description: "Update a checklist (PUT /checklists/{id}).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        name: { type: "string" },
        pos: {},
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => {
      const { id, ...rest } = args;
      return c.request("PUT", `/checklists/${id}`, { query: rest });
    },
  },
  {
    name: "trello_delete_checklist",
    description: "Delete a checklist (DELETE /checklists/{id}).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("DELETE", `/checklists/${args.id}`),
  },
  {
    name: "trello_add_checkitem",
    description: "Add a check item to a checklist (POST /checklists/{id}/checkItems).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Checklist id" },
        name: { type: "string" },
        pos: {},
        checked: { type: "boolean" },
        due: { type: ["string", "null"] },
        idMember: { type: "string" },
      },
      required: ["id", "name"],
      additionalProperties: false,
    },
    handler: async (args, c) => {
      const { id, ...rest } = args;
      return c.request("POST", `/checklists/${id}/checkItems`, { query: rest });
    },
  },
  {
    name: "trello_update_checkitem",
    description:
      "Update a check item on a card (PUT /cards/{idCard}/checkItem/{idCheckItem}). Both card id and checkItem id are required.",
    inputSchema: {
      type: "object",
      properties: {
        idCard: { type: "string" },
        idCheckItem: { type: "string" },
        name: { type: "string" },
        state: { type: "string", enum: ["complete", "incomplete"] },
        idChecklist: { type: "string" },
        pos: {},
        due: { type: ["string", "null"] },
        idMember: { type: "string" },
      },
      required: ["idCard", "idCheckItem"],
      additionalProperties: false,
    },
    handler: async (args, c) => {
      const { idCard, idCheckItem, ...rest } = args;
      return c.request("PUT", `/cards/${idCard}/checkItem/${idCheckItem}`, { query: rest });
    },
  },
  {
    name: "trello_delete_checkitem",
    description: "Delete a check item from a checklist (DELETE /checklists/{id}/checkItems/{idCheckItem}).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Checklist id" },
        idCheckItem: { type: "string" },
      },
      required: ["id", "idCheckItem"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request("DELETE", `/checklists/${args.id}/checkItems/${args.idCheckItem}`),
  },

  // ────────────── Labels ──────────────
  {
    name: "trello_create_label",
    description: "Create a label on a board (POST /labels).",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        color: {
          type: ["string", "null"],
          description: "yellow|purple|blue|red|green|orange|black|sky|pink|lime|null",
        },
        idBoard: { type: "string" },
      },
      required: ["name", "idBoard"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("POST", "/labels", { query: args }),
  },
  {
    name: "trello_update_label",
    description: "Update a label (PUT /labels/{id}).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        name: { type: "string" },
        color: { type: ["string", "null"] },
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => {
      const { id, ...rest } = args;
      return c.request("PUT", `/labels/${id}`, { query: rest });
    },
  },
  {
    name: "trello_delete_label",
    description: "Delete a label (DELETE /labels/{id}).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
    handler: async (args, c) => c.request("DELETE", `/labels/${args.id}`),
  },

  // ────────────── Search ──────────────
  {
    name: "trello_search",
    description: "Search Trello content (GET /search). Supports cards, boards, organizations, members.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        idBoards: {
          description: "Comma-separated board ids or 'mine' to limit search",
        },
        idOrganizations: { description: "Comma-separated workspace ids" },
        modelTypes: {
          description: "Comma-separated: actions,boards,cards,members,organizations",
        },
        board_fields: { type: "string" },
        boards_limit: { type: "number" },
        card_fields: { type: "string" },
        cards_limit: { type: "number" },
        cards_page: { type: "number" },
        partial: { type: "boolean" },
      },
      required: ["query"],
      additionalProperties: true,
    },
    handler: async (args, c) => c.request("GET", "/search", { query: args }),
  },
  {
    name: "trello_search_members",
    description: "Search for members by name (GET /search/members).",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        limit: { type: "number" },
        idBoard: { type: "string" },
        idOrganization: { type: "string" },
        onlyOrgMembers: { type: "boolean" },
      },
      required: ["query"],
      additionalProperties: true,
    },
    handler: async (args, c) => c.request("GET", "/search/members", { query: args }),
  },

  // ────────────── Generic ──────────────
  {
    name: "trello_request",
    description:
      "Generic Trello REST request escape hatch. Use for any endpoint not covered by a dedicated tool. The API key + token are added automatically.",
    inputSchema: {
      type: "object",
      properties: {
        method: { type: "string", enum: ["GET", "POST", "PUT", "DELETE", "PATCH"] },
        path: {
          type: "string",
          description:
            "Path beginning with '/'. Example: '/cards/{id}/customField/{idCustomField}/item'",
        },
        query: { type: "object", additionalProperties: true },
        body: { description: "Request body (object will be JSON-stringified)" },
        headers: { type: "object", additionalProperties: { type: "string" } },
      },
      required: ["method", "path"],
      additionalProperties: false,
    },
    handler: async (args, c) =>
      c.request(String(args.method), String(args.path), {
        query: args.query as TrelloQuery,
        body: args.body,
        headers: args.headers as Record<string, string> | undefined,
      }),
  },
];
