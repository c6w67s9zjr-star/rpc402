#!/usr/bin/env python3
"""
RPC402 — minimal paid-call example (Python, Base settlement).

Makes ONE paid call to POST /api/chain-status ($0.002 USDC flat), using the
official `x402` Python package's httpx client. The payment is an EIP-3009
signature — gasless for the payer: you need USDC on Base, but no ETH for gas.

Note: /api/chain-status also carries a small per-IP daily FREE trial quota
(being rolled out) — if your IP still has quota, the call may be served
without payment. All other endpoints are paid per call.

Setup:
    pip install "x402[httpx,evm]"
    EVM_PRIVATE_KEY=0x<64 hex chars of a wallet holding USDC on Base> \
        python examples/call.py

The key is read from the environment only and never leaves this machine:
it signs the payment authorization locally; only the signature is sent.

Other endpoints (all $0.002 flat; `chain` is the chain to READ):
    /api/token-balance    {"chain", "wallet", "token"}
    /api/wallet-balances  {"chain", "wallet", "tokens": [...]}  (up to 20)
    /api/tx-lookup        {"chain", "hash"}
    /api/event-logs       {"chain", "address", "fromBlock", "toBlock"}
"""

import asyncio
import os

from eth_account import Account
from x402 import x402Client
from x402.http.clients import x402HttpxClient
from x402.mechanisms.evm import EthAccountSigner
from x402.mechanisms.evm.exact.register import register_exact_evm_client

URL = "https://rpc.zero-orbit.online/api/chain-status"

# Read Ethereum's status bundle (settlement is on Base — independent).
BODY = {"chain": "ethereum"}


async def main() -> None:
    key = os.environ.get("EVM_PRIVATE_KEY")
    if not key:
        raise SystemExit(
            "Set EVM_PRIVATE_KEY to the 0x-prefixed private key of a wallet "
            "holding USDC on Base."
        )

    signer = EthAccountSigner(Account.from_key(key))
    client = x402Client()
    register_exact_evm_client(client, signer)

    async with x402HttpxClient(client) as http:
        resp = await http.post(URL, json=BODY)
        print(f"HTTP status: {resp.status_code}")
        print(resp.json())


if __name__ == "__main__":
    asyncio.run(main())
