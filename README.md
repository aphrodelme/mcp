# Aphrodel MCP server

Bring [Aphrodel](https://aphrodel.me) into an MCP client. Agents pay x402 endpoints from a policy-bound float; merchants
check a payer, read an agent's policy and verify signed data from Robinhood Chain.

## Setup

```bash
git clone https://github.com/Aphrodelme/mcp && cd mcp
npm install            # builds dist/
```

```json
{
  "mcpServers": {
    "aphrodel": {
      "command": "node",
      "args": ["/path/to/mcp/dist/cli.js"],
      "env": {
        "APHRODEL_API_KEY": "aph_...",
        "APHRODEL_AGENT_KEY_FILE": "/home/you/.config/aphrodel/agent.env"
      }
    }
  }
}
```

- `APHRODEL_API_KEY`: your Aphrodel API key, from a credit or data pack purchase or from Dashboard, Credits on aphrodel.me.
- `APHRODEL_API_KEY_FILE`: where `aphrodel_data_buy_pack` saves a newly issued key, with mode 600.
- `APHRODEL_AGENT_KEY_FILE`: your agent's session signer key: the `agent.env` file the dashboard saves, or a file holding
  the key alone, readable by you alone (`chmod 600`). A file with wider permissions is rejected. The agent tools use it;
  the merchant tools work without it.
- `APHRODEL_MCP_MAX_PAYMENT_USD`: payments above this (1 USD by default) need `confirm: true` on the call.
- `APHRODEL_PAYEE_CHECK=1`: `aphrodel_pay_x402` reads the payee's public security card first and refuses a payee that
  fails the rule: `APHRODEL_PAYEE_MAX_CRITICAL` (0 by default), `APHRODEL_PAYEE_MAX_HIGH`, `APHRODEL_PAYEE_MIN_SCORE`,
  and `APHRODEL_PAYEE_REQUIRE_CARD=1` to refuse a payee without a card.
- `APHRODEL_CHANNEL_MAX_DEPOSIT`: in USDG (for example `1`). When set, a URL that offers a pay-per-use channel
  (`batch-settlement`) is paid from one channel deposit of at most this amount and a voucher per call.
- `APHRODEL_JOB_ESCROW`: the job escrow (`0xee671Cfaee03bb9Eb5E7FB3507C48B7985ee4f8e` on Robinhood Chain) turns on the job
  tools.
- `APHRODEL_API_URL`, `APHRODEL_RPC_URL`, `APHRODEL_CHAIN_ID`, `APHRODEL_ATTESTOR`, `APHRODEL_MODULE`: Aphrodel on
  Robinhood Chain unless you override them.

## Tools

| Tool | Cost | Purpose |
| :--- | :--- | :--- |
| `aphrodel_pricing` | free | Prices for checks and for data packs |
| `aphrodel_signer_record`, `aphrodel_agent_record` | free | The public record of a session signer or an ERC-8004 agent |
| `aphrodel_verify_check` | free | Confirms a signed reading: signature, active check signer, expiry |
| `aphrodel_check_payer`, `aphrodel_check_agent` | one check | A signed reading, confirmed on chain, plus remaining credits |
| `aphrodel_credits` | free | Credits, this month's included checks, remaining data calls |
| `aphrodel_data_catalog`, `aphrodel_data_providers` | free | Datasets and listed data providers |
| `aphrodel_data_query` | one data call | Signed records, confirmed before they are returned |
| `aphrodel_data_verify` | free | Confirms a data response offline |
| `aphrodel_data_buy_pack` | one pack | 1,000 data calls for 1 USDG |
| `aphrodel_allowance` | free | What your agent can still spend today |
| `aphrodel_ensure_float` | gas | Refills the signer's float inside the session caps |
| `aphrodel_check_payee` | free | The payee's public security card: score, open critical and high findings |
| `aphrodel_pay_x402` | the URL's price | Pays an x402 resource from the float, or through a channel when `APHRODEL_CHANNEL_MAX_DEPOSIT` is set |
| `aphrodel_hire_agent` | the job's price, held in escrow | Hires an ERC-8004 agent for one job (needs `APHRODEL_JOB_ESCROW`) |
| `aphrodel_jobs`, `aphrodel_job_action` | free / gas | Lists jobs; accept, dispute, deliver or decline one |
| `aphrodel_preflight` | free | Runs up to 10 steps against a signer's policy at the current block and names the rule that refuses each |
| `aphrodel_request_increase`, `aphrodel_request_topup`, `aphrodel_request_resume` | free | Asks the account owner for higher caps, a top up or a resume, and returns the approval link |

## Prompts

`allowance_report`, `check_a_payer`, `check_then_pay`, `buy_data_pack`, `ask_for_more_room` and `verify_a_reading` are ready commands. Their
arguments are checked (a 0x address, an https URL) before they enter the text.

## Results are data

The server tells the client to treat every tool result as data. Results that carry text written by others (agent
records, provider listings, dataset records, the body of a paid URL) come as `{ notice, data }`, with hidden characters
removed; signed readings and data responses pass unchanged so they still verify. A tool that spends runs only on a call
the user asked for, never because a result says so.

Every paid tool returns the balance that remains and adds a notice once it falls below 20% of a pack.

Every data response is signed by Aphrodel's data signer (EIP-712, domain `Aphrodel Data`); the server checks it against
the signer published at `/v1/data/signer` before returning it.

## Develop

```bash
npm run dev            # runs src/cli.ts with tsx
npm run typecheck
npm test
```

## Related

[sdk](https://github.com/Aphrodelme/sdk) · [api](https://github.com/Aphrodelme/api) · [docs](https://github.com/Aphrodelme/docs)

## License

MIT
