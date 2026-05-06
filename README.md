# garmin-mcp

MCP server for querying Garmin Connect strength training data. Runs locally over stdio or remotely on Cloudflare Workers behind OAuth 2.1.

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

## Cloudflare Workers (OAuth 2.1, single user)

The Worker exposes the MCP streamable-HTTP transport at `POST /mcp`, gated by OAuth. There is one hardcoded user (`viktor`) who logs in with a password (`OAUTH_PASSWORD` secret). claude.ai's Custom Connector will discover the OAuth endpoints automatically.

### One-time setup

```bash
npm install
npx wrangler login

# 1. Create the KV namespace that stores OAuth grants/tokens
npx wrangler kv namespace create OAUTH_KV
# → copy the printed id into wrangler.jsonc under kv_namespaces[0].id

# 2. Set the login password (production secret)
npx wrangler secret put OAUTH_PASSWORD

# 3. (optional) Local-dev password
cp .dev.vars.example .dev.vars   # then edit OAUTH_PASSWORD
```

### Run locally

```bash
npm run dev:worker   # http://localhost:8787
```

### Deploy

```bash
npm run deploy
```

### Connect from claude.ai (Custom Connector)

1. Settings → Connectors → *Add custom connector*
2. URL: `https://garmin-mcp.<your-subdomain>.workers.dev/mcp`
3. Click *Connect* → claude.ai opens the password page → enter `OAUTH_PASSWORD` → it's connected.

### Connect from Claude Code

```bash
claude mcp add --transport http garmin \
  https://garmin-mcp.<your-subdomain>.workers.dev/mcp
```
Claude Code auto-discovers OAuth and opens a browser for the password.
