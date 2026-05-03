import { request, FormData, fetch } from "undici";
import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import type { TrelloConfig } from "./config.js";

export class TrelloError extends Error {
  status: number;
  body: unknown;
  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "TrelloError";
    this.status = status;
    this.body = body;
  }
}

export type TrelloQuery = Record<string, unknown> | undefined;

export class TrelloClient {
  constructor(private readonly config: TrelloConfig) {}

  private buildUrl(path: string, query: TrelloQuery): string {
    const normalized = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(`${this.config.baseUrl}${normalized}`);
    url.searchParams.set("key", this.config.apiKey);
    url.searchParams.set("token", this.config.apiToken);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v === undefined || v === null) continue;
        if (Array.isArray(v)) {
          url.searchParams.set(k, v.join(","));
        } else if (typeof v === "object") {
          url.searchParams.set(k, JSON.stringify(v));
        } else {
          url.searchParams.set(k, String(v));
        }
      }
    }
    return url.toString();
  }

  async request<T = unknown>(
    method: string,
    path: string,
    options: {
      query?: TrelloQuery;
      body?: unknown;
      headers?: Record<string, string>;
      raw?: boolean;
    } = {},
  ): Promise<T> {
    const url = this.buildUrl(path, options.query);
    const headers: Record<string, string> = { Accept: "application/json", ...(options.headers ?? {}) };

    let body: string | Buffer | undefined;
    if (options.body !== undefined && options.body !== null) {
      if (!headers["Content-Type"]) headers["Content-Type"] = "application/json";
      body = headers["Content-Type"]?.includes("application/json")
        ? JSON.stringify(options.body)
        : (options.body as string | Buffer);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);
    try {
      const res = await request(url, { method: method as never, headers, body, signal: controller.signal });
      const text = await res.body.text();
      const parsed = parseJsonSafe(text);
      if (res.statusCode >= 400) {
        throw new TrelloError(
          `Trello ${method} ${path} failed: ${res.statusCode}`,
          res.statusCode,
          parsed ?? text,
        );
      }
      return (options.raw ? text : (parsed ?? text)) as T;
    } finally {
      clearTimeout(timer);
    }
  }

  async uploadAttachment(
    cardId: string,
    args: {
      filePath?: string;
      fileBase64?: string;
      fileName?: string;
      mimeType?: string;
      url?: string;
      name?: string;
      setCover?: boolean;
    },
  ): Promise<unknown> {
    const target = new URL(`${this.config.baseUrl}/cards/${cardId}/attachments`);
    target.searchParams.set("key", this.config.apiKey);
    target.searchParams.set("token", this.config.apiToken);
    if (args.setCover !== undefined) target.searchParams.set("setCover", String(args.setCover));

    if (args.url) {
      // URL attachment — use JSON body, no multipart needed.
      return this.request("POST", `/cards/${cardId}/attachments`, {
        query: { url: args.url, name: args.name, setCover: args.setCover },
      });
    }

    const form = new FormData();
    let buffer: Uint8Array;
    let name: string;
    let type: string;

    if (args.filePath) {
      buffer = await readFile(args.filePath);
      name = args.fileName ?? basename(args.filePath);
      type = args.mimeType ?? guessMime(name);
    } else if (args.fileBase64) {
      buffer = Buffer.from(args.fileBase64, "base64");
      name = args.fileName ?? "attachment.bin";
      type = args.mimeType ?? guessMime(name);
    } else {
      throw new Error("upload_attachment requires filePath, fileBase64 or url");
    }

    const blob = new Blob([buffer], { type });
    form.append("file", blob, name);
    if (args.name) form.append("name", args.name);
    if (args.mimeType) form.append("mimeType", args.mimeType);

    const res = await fetch(target.toString(), { method: "POST", body: form });
    const text = await res.text();
    const parsed = parseJsonSafe(text);
    if (!res.ok) throw new TrelloError("Trello attachment upload failed", res.status, parsed ?? text);
    return parsed ?? text;
  }
}

function parseJsonSafe(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

const MIME_BY_EXT: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  pdf: "application/pdf",
  json: "application/json",
  txt: "text/plain",
  md: "text/markdown",
  csv: "text/csv",
  mp4: "video/mp4",
  mp3: "audio/mpeg",
  zip: "application/zip",
};

function guessMime(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase();
  return (ext && MIME_BY_EXT[ext]) || "application/octet-stream";
}
