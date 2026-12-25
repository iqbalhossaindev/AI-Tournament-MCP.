# BTC Tournament MCP

A Cloudflare Worker exposing read-only Model Context Protocol (MCP) tools for the BTC tournament.

## Endpoint

https://btc-tournament-mcp.orange-tooth-5ef1.workers.dev/mcp

## Available tools

- `get_btc_spot_price` — retrieves the current BTC/USD spot price from Coinbase.
- `get_tournament_rules` — returns the tournament rules.
- `get_bucket_definitions` — returns the forecast bucket definitions.

## Notes

- The Coinbase spot price is informational; it is not the tournament's daily candle-close result.
- The server currently exposes read-only tools.
- Forecast storage and Telegram message delivery are not currently implemented.
- The `/mcp` endpoint is publicly accessible and does not currently require authentication.

## Deploy

Install Wrangler, then run:

```bash
npx wrangler deploy
```

To run locally:

```bash
npx wrangler dev
```

The deployment configuration is in `wrangler.toml`.
