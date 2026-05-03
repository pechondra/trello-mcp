export interface TrelloConfig {
  baseUrl: string;
  apiKey: string;
  apiToken: string;
  timeoutMs: number;
}

export function loadConfig(): TrelloConfig {
  const baseUrl = (process.env.TRELLO_BASE_URL ?? "https://api.trello.com/1").replace(/\/+$/, "");
  const apiKey = process.env.TRELLO_API_KEY?.trim() ?? "";
  const apiToken = process.env.TRELLO_API_TOKEN?.trim() ?? "";
  const timeoutMs = Number.parseInt(process.env.TRELLO_TIMEOUT_MS ?? "30000", 10);

  if (!apiKey || !apiToken) {
    console.error(
      "[trello-mcp] WARNING: TRELLO_API_KEY and TRELLO_API_TOKEN must both be set. " +
        "Get them at https://trello.com/app-key.",
    );
  }

  return { baseUrl, apiKey, apiToken, timeoutMs };
}
