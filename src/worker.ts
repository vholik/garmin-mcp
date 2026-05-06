import {
  OAuthProvider,
  type OAuthHelpers,
} from "@cloudflare/workers-oauth-provider";
import { McpAgent } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerTools } from "./tools.js";

interface Env {
  OAUTH_KV: KVNamespace;
  OAUTH_PROVIDER: OAuthHelpers;
  OAUTH_PASSWORD: string;
  MCP_OBJECT: DurableObjectNamespace;
}

type Props = { userId: string };

export class GarminMCP extends McpAgent<Env, unknown, Props> {
  server = new McpServer({
    name: "garmin-mcp",
    version: "0.1.0",
  });

  async init() {
    registerTools(this.server);
  }
}

const authHandler = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/authorize") {
      return new Response("Not found", { status: 404 });
    }

    const oauthReqInfo = await env.OAUTH_PROVIDER.parseAuthRequest(request);

    if (request.method === "GET") {
      return htmlResponse(loginPage(oauthReqInfo.clientId));
    }

    if (request.method === "POST") {
      const formData = await request.formData();
      const password = formData.get("password");

      if (
        typeof password !== "string" ||
        !env.OAUTH_PASSWORD ||
        password !== env.OAUTH_PASSWORD
      ) {
        return htmlResponse(
          loginPage(oauthReqInfo.clientId, "Wrong password."),
          401,
        );
      }

      const { redirectTo } = await env.OAUTH_PROVIDER.completeAuthorization({
        request: oauthReqInfo,
        userId: "viktor",
        metadata: { label: "Viktor" },
        scope: oauthReqInfo.scope,
        props: { userId: "viktor" } satisfies Props,
      });

      return Response.redirect(redirectTo, 302);
    }

    return new Response("Method not allowed", { status: 405 });
  },
} satisfies ExportedHandler<Env>;

function htmlResponse(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function loginPage(clientId: string, error?: string): string {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>garmin-mcp · sign in</title>
<style>
  body{font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;max-width:360px;margin:80px auto;padding:0 16px;color:#111}
  h1{font-size:20px;margin:0 0 8px}
  p{color:#555}
  code{background:#f4f4f5;padding:2px 6px;border-radius:4px;font-size:13px}
  input[type=password]{width:100%;padding:10px;font:inherit;border:1px solid #d4d4d8;border-radius:6px;box-sizing:border-box}
  button{margin-top:12px;padding:10px 16px;font:inherit;cursor:pointer;background:#111;color:#fff;border:0;border-radius:6px}
  .err{color:#b91c1c;margin:8px 0 0}
</style>
</head><body>
<h1>Sign in to garmin-mcp</h1>
<p>Client requesting access: <code>${escapeHtml(clientId)}</code></p>
${error ? `<p class="err">${escapeHtml(error)}</p>` : ""}
<form method="post">
  <input type="password" name="password" autofocus required placeholder="Password">
  <button type="submit">Authorize</button>
</form>
</body></html>`;
}

function escapeHtml(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c]!,
  );
}

export default new OAuthProvider<Env>({
  apiRoute: "/mcp",
  apiHandler: GarminMCP.serve("/mcp") as never,
  defaultHandler: authHandler,
  authorizeEndpoint: "/authorize",
  tokenEndpoint: "/token",
  clientRegistrationEndpoint: "/register",
});
