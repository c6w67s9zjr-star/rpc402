#!/usr/bin/env node
/**
 * RPC402 — minimal paid-call example (JavaScript, Base settlement).
 *
 * Makes ONE paid call to POST /api/chain-status ($0.002 USDC flat). The
 * payment is an EIP-3009 `transferWithAuthorization` signature — GASLESS for
 * the payer: you need USDC on Base, but no ETH for gas. The facilitator
 * submits the transaction and pays the network fee.
 *
 * Note: /api/chain-status also carries a small per-IP daily FREE trial
 * quota (being rolled out) — if your IP still has quota, the call may be
 * served without payment. All other endpoints are paid per call.
 *
 * Setup:
 *   npm i @x402/fetch @x402/evm viem
 *   EVM_PRIVATE_KEY=0x<64 hex chars of a wallet holding USDC on Base> \
 *     node examples/call.mjs
 *
 * The key is read from the environment only and never leaves this machine:
 * it signs the payment authorization locally; only the signature is sent.
 *
 * Other endpoints (all $0.002 flat; `chain` is the chain to READ):
 *   /api/token-balance    { chain, wallet, token }
 *   /api/wallet-balances  { chain, wallet, tokens: [...] }   (up to 20 tokens)
 *   /api/tx-lookup        { chain, hash }
 *   /api/event-logs       { chain, address, fromBlock, toBlock }
 * This example registers only the Base (eip155:8453) scheme, so the client
 * can only ever select the Base accept.
 */

import { wrapFetchWithPayment, x402Client } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm";
import { privateKeyToAccount } from "viem/accounts";

const ORIGIN = "https://rpc.zero-orbit.online";
const PATH = "/api/chain-status";
const BASE_CAIP2 = "eip155:8453";

// Read Ethereum's status bundle (settlement is on Base — the two are independent).
const BODY = { chain: "ethereum" };

const key = process.env.EVM_PRIVATE_KEY;
if (!key) {
  console.error("Set EVM_PRIVATE_KEY to the 0x-prefixed private key of a wallet holding USDC on Base.");
  process.exit(1);
}
const account = privateKeyToAccount(key);
console.log(`Paying wallet: ${account.address}`);

const client = new x402Client();
client.register(BASE_CAIP2, new ExactEvmScheme(account));
const fetchWithPay = wrapFetchWithPayment(fetch, client);

const res = await fetchWithPay(ORIGIN + PATH, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(BODY),
});

console.log(`HTTP status: ${res.status}`);
console.log(JSON.stringify(await res.json(), null, 2));
