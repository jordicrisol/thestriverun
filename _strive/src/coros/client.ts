/**
 * Client for the official COROS MCP gateway (https://mcp.coros.com).
 *
 * Authentication is OAuth 2.1 (PKCE, public client, refresh tokens). The user
 * signs in on a COROS page; The Strive never sees or stores the COROS password.
 * Tools are invoked with JSON-RPC `tools/call` over streamable HTTP.
 */
import { createHash, randomBytes } from "node:crypto";

export const COROS_DEFAULT_ISSUER = "https://mcp.coros.com";
const SCOPES = "openid offline_access mcp.tools";
const CLIENT_NAME = "The Strive";
// Device-style login: COROS redirects here only nominally; the code is
// retrieved server-side via the login ticket, so nothing listens on it.
const REDIRECT_URI = "http://127.0.0.1:43123/callback";
const PROTOCOL_VERSION = "2025-06-18";

export interface CorosTokenSet {
  issuer: string;
  client_id: string;
  access_token: string;
  refresh_token: string;
  expires_at: number; // epoch seconds
  scope?: string;
}

export interface CorosPendingLogin {
  issuer: string;
  client_id: string;
  verifier: string;
  state: string;
  authorize_url: string;
  session_id: string;
  poll_token: string;
  login_url: string;
  expires_at: string;
}

export class CorosError extends Error {
  constructor(message: string, readonly code: "auth" | "upstream" | "parse" = "upstream") {
    super(message);
  }
}

const b64url = (buf: Buffer) => buf.toString("base64url");
const nowEpoch = () => Math.floor(Date.now() / 1000);

async function readJson(res: Response): Promise<any> {
  const type = res.headers.get("content-type") ?? "";
  const text = await res.text();
  if (type.includes("text/event-stream")) {
    // Take the last `data:` frame carrying a JSON-RPC message.
    const frames = text
      .split("\n")
      .filter((l) => l.startsWith("data:"))
      .map((l) => l.slice(5).trim())
      .filter(Boolean);
    for (let i = frames.length - 1; i >= 0; i--) {
      try {
        return JSON.parse(frames[i]);
      } catch {
        /* keep looking */
      }
    }
    throw new CorosError("Empty event stream from COROS", "parse");
  }
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new CorosError(`Unexpected response from COROS (${res.status})`, "parse");
  }
}

/** COROS routes each account to a regional gateway. */
export async function discoverIssuer(issuer = COROS_DEFAULT_ISSUER): Promise<string> {
  const base = issuer.replace(/\/+$/, "");
  try {
    const res = await fetch(`${base}/.well-known/openid-configuration`, {
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const cfg = await res.json();
      if (typeof cfg.issuer === "string" && cfg.issuer.startsWith("https://")) {
        return cfg.issuer.replace(/\/+$/, "");
      }
    }
  } catch {
    /* fall back to the default issuer */
  }
  return base;
}

// ── Login (device-style flow) ─────────────────────────────────────────────

export async function startLogin(issuerHint?: string): Promise<CorosPendingLogin> {
  const issuer = await discoverIssuer(issuerHint);
  const reg = await fetch(`${issuer}/connect/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      client_name: CLIENT_NAME,
      redirect_uris: [REDIRECT_URI],
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      scope: SCOPES,
      token_endpoint_auth_method: "none",
    }),
  });
  const regBody = await readJson(reg);
  if (!reg.ok || typeof regBody.client_id !== "string") {
    throw new CorosError("COROS client registration failed", "auth");
  }
  const client_id: string = regBody.client_id;

  const verifier = b64url(randomBytes(48));
  const challenge = b64url(createHash("sha256").update(verifier).digest());
  const state = b64url(randomBytes(24));
  const authorize_url =
    `${issuer}/oauth2/authorize?` +
    new URLSearchParams({
      response_type: "code",
      client_id,
      redirect_uri: REDIRECT_URI,
      scope: SCOPES,
      code_challenge: challenge,
      code_challenge_method: "S256",
      resource: `${issuer}/mcp`,
      state,
    });

  const sess = await fetch(`${issuer}/api/v1/cli/login-sessions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ clientId: client_id }),
  });
  const s = await readJson(sess);
  for (const k of ["sessionId", "pollToken", "loginUrl", "expiresAt"]) {
    if (typeof s[k] !== "string") throw new CorosError("COROS login session failed", "auth");
  }
  return {
    issuer,
    client_id,
    verifier,
    state,
    authorize_url,
    session_id: s.sessionId,
    poll_token: s.pollToken,
    login_url: s.loginUrl,
    expires_at: s.expiresAt,
  };
}

export type LoginPoll =
  | { status: "pending" }
  | { status: "failed"; reason: string }
  | { status: "authorized"; tokens: CorosTokenSet };

/** One non-blocking poll. Call repeatedly from the UI until it resolves. */
export async function pollLogin(p: CorosPendingLogin): Promise<LoginPoll> {
  const res = await fetch(`${p.issuer}/api/v1/cli/login-sessions/${p.session_id}/claim`, {
    method: "POST",
    headers: { "X-Poll-Token": p.poll_token },
  });
  const body = await readJson(res);
  const status = String(body.status ?? "").toLowerCase();
  if (status === "pending") return { status: "pending" };
  if (status !== "authorized" || typeof body.loginTicket !== "string") {
    return { status: "failed", reason: status || `http ${res.status}` };
  }
  const url = new URL(p.authorize_url);
  url.searchParams.set("login_ticket", body.loginTicket);
  const auth = await fetch(url, { redirect: "manual" });
  const loc = auth.headers.get("location");
  if (!loc) return { status: "failed", reason: "no authorization redirect" };
  const cb = new URL(loc);
  const code = cb.searchParams.get("code");
  if (!code || cb.searchParams.get("state") !== p.state) {
    return { status: "failed", reason: "invalid authorization response" };
  }
  const tokens = await tokenRequest(p.issuer, {
    grant_type: "authorization_code",
    client_id: p.client_id,
    code,
    redirect_uri: REDIRECT_URI,
    code_verifier: p.verifier,
  });
  return { status: "authorized", tokens };
}

async function tokenRequest(issuer: string, form: Record<string, string>): Promise<CorosTokenSet> {
  const res = await fetch(`${issuer}/oauth2/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(form),
  });
  const b = await readJson(res);
  if (!res.ok || typeof b.access_token !== "string" || typeof b.refresh_token !== "string") {
    throw new CorosError(`COROS token request failed (${res.status})`, "auth");
  }
  return {
    issuer,
    client_id: form.client_id,
    access_token: b.access_token,
    refresh_token: b.refresh_token,
    expires_at: nowEpoch() + Number(b.expires_in ?? 3600),
    scope: b.scope,
  };
}

// ── Tool calls ────────────────────────────────────────────────────────────

export class CorosClient {
  private initialized = false;

  constructor(
    private tokens: CorosTokenSet,
    /** Persist rotated tokens. Called whenever a refresh happens. */
    private onTokens: (t: CorosTokenSet) => Promise<void>,
  ) {}

  get tokenSet() {
    return this.tokens;
  }

  private async ensureFresh() {
    if (this.tokens.expires_at - nowEpoch() > 300) return;
    const next = await tokenRequest(this.tokens.issuer, {
      grant_type: "refresh_token",
      client_id: this.tokens.client_id,
      refresh_token: this.tokens.refresh_token,
    });
    this.tokens = next;
    await this.onTokens(next);
  }

  private async rpc(id: number, method: string, params: unknown) {
    await this.ensureFresh();
    const res = await fetch(`${this.tokens.issuer}/mcp`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${this.tokens.access_token}`,
        accept: "application/json, text/event-stream",
        "content-type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
      signal: AbortSignal.timeout(60_000),
    });
    const body = await readJson(res);
    if (res.status === 401) throw new CorosError("COROS authorization expired", "auth");
    if (!res.ok || body.error) {
      throw new CorosError(`COROS ${method} failed: ${JSON.stringify(body.error ?? res.status)}`);
    }
    return body.result;
  }

  private async init() {
    if (this.initialized) return;
    await this.rpc(1, "initialize", {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: CLIENT_NAME, version: "0.1.0" },
    });
    this.initialized = true;
  }

  /** Calls a tool and returns its text payload (COROS returns formatted text). */
  async callText(name: string, args: Record<string, unknown> = {}): Promise<string> {
    await this.init();
    const result = await this.rpc(2, "tools/call", { name, arguments: args });
    if (result?.isError) {
      throw new CorosError(`COROS tool ${name} returned an error`);
    }
    const text = result?.content?.find((c: any) => c.type === "text")?.text;
    if (typeof text !== "string") throw new CorosError(`COROS tool ${name}: no text`, "parse");
    // Some tools wrap the text in a JSON string literal.
    if (text.startsWith('"')) {
      try {
        return JSON.parse(text);
      } catch {
        return text;
      }
    }
    return text;
  }

  async callJson<T = unknown>(name: string, args: Record<string, unknown> = {}): Promise<T> {
    const text = await this.callText(name, args);
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new CorosError(`COROS tool ${name}: expected JSON`, "parse");
    }
  }
}
