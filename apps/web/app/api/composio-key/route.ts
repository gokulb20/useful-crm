import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { readDenchAuthProfileKey } from "@/lib/dench-auth";
import { resolveOpenClawStateDir } from "@/lib/workspace";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type UnknownRecord = Record<string, unknown>;

const AUTH_PROFILES_REL = join("agents", "main", "agent", "auth-profiles.json");

function authProfilePath(): string {
  return join(resolveOpenClawStateDir(), AUTH_PROFILES_REL);
}

function persistAuthProfileKey(apiKey: string): void {
  const path = authProfilePath();
  let raw: UnknownRecord = { version: 1, profiles: {} };
  if (existsSync(path)) {
    try {
      const parsed = JSON.parse(readFileSync(path, "utf-8")) as UnknownRecord;
      if (parsed && typeof parsed === "object") {
        raw = parsed;
      }
    } catch {
      // fall through to fresh file
    }
  }

  const profiles =
    raw.profiles && typeof raw.profiles === "object" && !Array.isArray(raw.profiles)
      ? (raw.profiles as UnknownRecord)
      : {};
  profiles["dench-cloud:default"] = {
    type: "api_key",
    provider: "dench-cloud",
    key: apiKey,
  };
  raw.profiles = profiles;
  if (raw.version !== 1) {
    raw.version = 1;
  }

  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(raw, null, 2) + "\n", "utf-8");
}

export async function GET() {
  const key = readDenchAuthProfileKey();
  return Response.json({ configured: Boolean(key) });
}

type PostBody = {
  apiKey?: unknown;
};

export async function POST(request: Request) {
  let body: PostBody;
  try {
    body = (await request.json()) as PostBody;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
  if (!apiKey) {
    return Response.json({ error: "`apiKey` is required." }, { status: 400 });
  }

  // Validate the key against Composio's backend.
  // Only reject on 401/403 (auth errors). Lazy validation — don't
  // reject on 404, network errors, or other upstream failures.
  try {
    const res = await fetch("https://backend.composio.dev/api/v3.1/connected_accounts", {
      method: "GET",
      headers: { "x-api-key": apiKey },
    });
    if (res.status === 401 || res.status === 403) {
      return Response.json({ error: "Invalid API key. Composio rejected the key." }, { status: 400 });
    }
  } catch {
    // Network error — lazy validation, proceed to save.
  }

  persistAuthProfileKey(apiKey);

  return Response.json({ ok: true, configured: true });
}
