import { McpAgent } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerTools } from "./tools.js";

interface Env {
  MCP_BEARER_TOKEN: string;
  MCP_OBJECT: DurableObjectNamespace;
}

export class GarminMCP extends McpAgent<Env> {
  server = new McpServer({
    name: "garmin-mcp",
    version: "0.1.0",
  });

  async init() {
    registerTools(this.server);
  }
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname !== "/mcp") {
      return new Response("Not found", { status: 404 });
    }

    const expected = env.MCP_BEARER_TOKEN;
    const provided = request.headers.get("authorization");
    if (!expected || provided !== `Bearer ${expected}`) {
      return new Response("Unauthorized", { status: 401 });
    }

    return GarminMCP.serve("/mcp").fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
