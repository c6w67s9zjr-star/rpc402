# RPC402 — client examples

**RPC402** is a live pay-per-call x402 API for **composed on-chain reads**:
one call returns a whole answer — a wallet's full balance sheet, a chain's
status bundle, a transaction *with* its receipt — instead of raw RPC
passthrough. No accounts, no API keys — your agent pays **$0.002 USDC flat**
per call over the [x402 protocol](https://www.x402.org/).

- Landing page: https://rpc.zero-orbit.online/
- llms.txt: https://rpc.zero-orbit.online/llms.txt
- OpenAPI spec (free): https://rpc.zero-orbit.online/openapi.json
- Health (free): https://rpc.zero-orbit.online/health
- Listing: https://www.x402scan.com/server/3c748d7f-2501-44ce-a466-eb9d157ada8c
- Contact: hello@zero-orbit.online

This repository is **client snippets and real sample outputs only** — the API
itself is hosted at the base URL above.

## Endpoints

Every endpoint costs **$0.002 USDC flat**. In each body, `chain` is the chain
to *read* (`ethereum | solana | base`) — independent of the network you pay on.

| Endpoint | Body | What you get |
|---|---|---|
| `POST /api/token-balance` | `{"chain": "ethereum", "wallet": "0x…", "token": "0x…"}` | One token balance with decimals + symbol resolved |
| `POST /api/wallet-balances` | `{"chain": "ethereum", "wallet": "0x…", "tokens": ["0x…"]}` | Native + up to 20 token balances in one call |
| `POST /api/chain-status` | `{"chain": "ethereum"}` | Block/slot, chain id, gas price, head age (EVM) or slot/epoch/blockhash (Solana) |
| `POST /api/tx-lookup` | `{"chain": "ethereum", "hash": "0x…"}` | Transaction + receipt composed; `found: false` is a 200 answer |
| `POST /api/event-logs` | `{"chain": "ethereum", "address": "0x…", "fromBlock": 1, "toBlock": 100}` | EVM logs (≤2,000 blocks, ≤1,000 entries) or Solana account signatures |

**Free trial:** `/api/chain-status` carries a small per-IP daily free quota
(being rolled out) — an unpaid chain-status call may be served free while
quota remains; beyond it, the standard $0.002 price applies.

**Make-good policy:** if a paid call fails after settlement, RPC402 issues a
free single-use re-call credit for the same endpoint + input, valid 24 hours.
Input validation runs *before* payment, so a malformed request is a 400 —
never a charge.

## Payment

- Protocol: x402 v1 + v2, scheme `exact`, asset USDC, $0.002 (2000 atomic USDC) per call.
- Settlement networks: Base, Solana, Polygon.
- Facilitators: PayAI; Coinbase CDP for Base v2. EVM payment is an EIP-3009
  signature — gasless for the payer (you need USDC, no gas token).

| Settlement network | USDC asset | payTo |
|---|---|---|
| Base | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | `0xAF7d3eAc06bEd94ACAdcab68c55Ea626d82D9915` |
| Solana | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | `AfRirTZ1gpb8W6Vfgx8vifFTovQhTLkUq7z1s8QsfNZg` |
| Polygon | `0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359` | `0xAF7d3eAc06bEd94ACAdcab68c55Ea626d82D9915` |

## Examples

- [`examples/call.mjs`](examples/call.mjs) — JavaScript (Node 20+):
  `@x402/fetch` + `@x402/evm` signer from the `EVM_PRIVATE_KEY` env var.
  Pays on Base by default.
- [`examples/call.py`](examples/call.py) — Python 3.10+:
  the `x402` package's httpx client (`x402[httpx,evm]`), same env var.

```bash
# JavaScript
npm i @x402/fetch @x402/evm viem
EVM_PRIVATE_KEY=0x… node examples/call.mjs

# Python
pip install "x402[httpx,evm]"
EVM_PRIVATE_KEY=0x… python examples/call.py
```

> ⚠️ The examples sign whatever payment the live 402 asks for. Before running
> them with real funds, make an unpaid call first and confirm the amount
> (2000 atomic USDC), asset and `payTo` match the table above.

## Samples (real outputs)

- [`samples/sample-chain-status.json`](samples/sample-chain-status.json) — Ethereum status bundle
- [`samples/sample-token-balance.json`](samples/sample-token-balance.json) — USDC balance of vitalik.eth on Ethereum

Benchmark: 382/382 fields (100%) matched independent ground truth in both
local and production environments — see the landing page for the full evidence.

Read results reflect live chain state at the moment of the call; they are
data, not financial advice.

## Free token checks on Telegram

From the same team: [@ZeroOrbit402Bot](https://t.me/ZeroOrbit402Bot?start=gh_rpc) is a free Telegram bot that pairs the Radar402 safety verdict with the Smart402 smart-money view — paste any Solana or EVM contract in DM, or [add the bot to your group](https://t.me/ZeroOrbit402Bot?startgroup) for in-chat checks. For groups, the group plan (1000 Stars ≈ $19.99 / 30 days) adds auto-scan of posted contracts, 1,000 checks/day and change alerts for liquidity pulled (≥50% drop), deployer selling, top holders dumping and mint/freeze authority changes.
