# garmin-mcp

MCP server for querying Garmin Connect strength training data. Runs locally over stdio or remotely on Cloudflare Workers over HTTP.

## Tools

- `get_exercises` — list of all unique exercises ever logged
- `get_exercise_history` — every set logged for a given exercise, by date
- `get_recent_workouts` — last N strength sessions with sets/reps/weights

## Local (stdio)

```bash
npm install
npm run build
npm start
```

Point any MCP client at `node /path/to/garmin-mcp/dist/index.js`.

## Cloudflare Workers (HTTP)

The Worker exposes the MCP streamable-HTTP transport at `POST /mcp`, gated by a bearer token.

### One-time setup

```bash
npm install
cp .dev.vars.example .dev.vars   # local-dev token
npx wrangler login
npx wrangler secret put MCP_BEARER_TOKEN   # production token
```

### Run locally

```bash
npm run dev:worker   # http://localhost:8787/mcp
```

### Deploy

```bash
npm run deploy
```

Wrangler will print the public URL (e.g. `https://garmin-mcp.<your-subdomain>.workers.dev`).

### Connect from a client

```
URL:     https://garmin-mcp.<your-subdomain>.workers.dev/mcp
Header:  Authorization: Bearer <MCP_BEARER_TOKEN>
```
