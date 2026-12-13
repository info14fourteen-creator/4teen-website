export const whitepaperV15DocumentEn = {
  href: "/whitepaper",
  version: "Version 1.5",
  date: "December 13, 2026",
  status: "Current",
  title: "TRON Mainnet Protocol and Dual-DEX Liquidity",
  lead:
    "4TEEN retains its direct mint and 14-day lock. This edition documents the new TRX reserve and independent liquidity execution on JustMoney and SunSwap V4.",
  document: `# 4TEEN Whitepaper

**Version:** 1.5 • **Date:** December 13, 2026

# TRON Mainnet Protocol and Dual-DEX Liquidity

This edition describes 4TEEN on TRON Mainnet as of December 13, 2026. It supersedes the May 2026 architecture described in [version 1.4](/whitepaper/v1-4).

---

## Summary

4TEEN is a TRC-20 token with six decimals. Direct purchases mint 4TEEN under a 14-day lock and route purchase TRX in a 90 / 7 / 3 split. The 90% share funds a reserve that releases a portion of its TRX to JustMoney and SunSwap V4 under independent daily execution rules.

## Table of Contents

- [Token overview](#wp-token)
- [Direct buy and unlocking](#direct-buy-and-unlocking)
- [Purchase proceeds](#purchase-proceeds)
- [Liquidity architecture](#wp-liquidity)
- [Liquidity execution](#wp-execution)
- [DEX executors](#wp-dex)
- [Vault architecture](#wp-vaults)
- [Governance and operations](#governance-and-operations)
- [Website, wallet and API](#website-wallet-and-api)
- [Verification](#wp-verify)
- [Security considerations](#wp-security)

---

## 1. Token Overview

Fourteen Token (4TEEN) continues to use [TMLXiCW2ZAkvjmn79ZXa4vdHX5BE3n9x4A](https://tronscan.org/#/contract/TMLXiCW2ZAkvjmn79ZXa4vdHX5BE3n9x4A) on TRON Mainnet. The liquidity migration retains the token contract, account balances and token identity.

## 2. Direct Buy and Unlocking

A direct purchase sends TRX to FourteenToken and mints 4TEEN at the contract's direct-buy price. Check the current quote on the [buy page](/buy) or in the wallet before signing. DEX swaps use their own pool liquidity and market pricing.

Each direct purchase creates a separate lock that runs for 14 days from the purchase. The contract restricts transfers to the unlocked portion of the balance. The [unlock page](/unlock) and wallet show the locked and available amounts and release times.

## 3. Purchase Proceeds

| Share | Recipient | Purpose |
| --- | --- | --- |
| 90% | FourteenLiquidityReserve | TRX reserve for the two DEX routes |
| 7% | FourteenController | Controller-side accounting and protocol funds |
| 3% | AirdropVault | TRX funding for the airdrop program |

The token contract and FourteenController retain their separate roles. FourteenToken enforces minting, locks and purchase routing. FourteenController handles token administration and accounting for eligible ambassador referrals. The services that reconcile purchases and prepare settlement operate separately from liquidity execution.

## 4. Liquidity Architecture

FourteenLiquidityReserve requires a balance of at least **100 TRX** to open a new daily allocation. Its daily budget is **6.43%** of the reserve balance at allocation, split **50 / 50** between JustMoney and SunSwap V4, subject to integer rounding. Each branch can successfully execute once per UTC day.

The legacy FourteenLiquidityController transfers old TRX tranches into the new reserve. Historical executions can still appear in the protocol record. SunSwap V3 has no allocation in the active route.

## 5. Liquidity Execution

The new bootstrapper exposes \`bootstrapAndExecute()\`, which attempts JustMoney and then SunSwap V4 within one transaction. If one branch succeeds and the other fails, the successful branch is retained. If both branches fail, the transaction reverts. \`executeLane(uint8)\` attempts a single branch, with lane 0 for JustMoney and lane 1 for SunSwap V4.

The operator and designated keeper can execute before the public window. Public access opens at **06:00 UTC**, subject to the reserve, execution and pause checks. The opening time determines eligibility to submit a transaction. Execution requires an eligible call and can fail if an executor cannot complete its operation.

For each branch, the bootstrapper obtains the allocated TRX, checks the executor's token needs and requests any shortfall in 4TEEN from FourteenVault before calling the executor.

## 6. DEX Executors

### JustMoney

The JustMoney executor is bound to the existing 4TEEN / TRX pair. It retains the new LP tokens minted in that route. Trading fees accrue within the LP position. The executor has no owner withdrawal path for those LP tokens.

### SunSwap V4

The V4 executor holds the position NFT for the configured 4TEEN / TRX pool. When it moves the position to a different price range, assets recovered from the previous range are reused in the position management flow. The executor has no owner withdrawal path for the position NFT. The pool price and available liquidity vary with market activity.

## 7. Vault Architecture

FourteenVault holds the 4TEEN inventory used by both executors. The new bootstrapper requests inventory for a specific execution, and the vault sends that inventory to the corresponding executor under its authorization rules. Team and airdrop custody have separate vaults. Vault balances are governed by their respective contract permissions and do not represent freely circulating supply.

## 8. Governance and Operations

Contract permissions govern token administration, vault inventory access, configuration, pausing and operator-window execution. The daily release limits still apply to earlier execution by the operator or keeper. Public execution and the optional public reward are separate features. On December 13, 2026, both on-chain public reward amounts were set to zero and server-side liquidity automation was disabled.

## 9. Website, Wallet and API

The [liquidity page](/liquidity) presents the current route, reserve and execution history. The [verification page](/verification) maps contract roles and public evidence. The [public liquidity API](https://api.4teen.me/site/liquidity) supplies a read-side snapshot. Use TRON Mainnet contract state and transaction receipts to confirm configuration and final execution.

[4TEEN Wallet](/app) supports transaction preparation and signing, balance and lock inspection, and swap quotes. The route shown by an installed wallet depends on the app version. A wallet quote can change before execution, and a signed transaction can fail.

## 10. Verification

| Component | Mainnet reference |
| --- | --- |
| FourteenToken | [TMLXiCW2ZAkvjmn79ZXa4vdHX5BE3n9x4A](https://tronscan.org/#/contract/TMLXiCW2ZAkvjmn79ZXa4vdHX5BE3n9x4A) |
| FourteenLiquidityReserve | [TMFqgRByEUNRXdnoj5pH1wtJwb5TwwMhtV](https://tronscan.org/#/contract/TMFqgRByEUNRXdnoj5pH1wtJwb5TwwMhtV) |
| Bootstrapper | [TF1HfU8fwr4h8pm3nKnf9id7y3FEpaUvWa](https://tronscan.org/#/contract/TF1HfU8fwr4h8pm3nKnf9id7y3FEpaUvWa) |
| FourteenVault | [TNwkuHA727RZGtpbowH7q5B1yZWk2JEZTq](https://tronscan.org/#/contract/TNwkuHA727RZGtpbowH7q5B1yZWk2JEZTq) |
| JustMoney executor | [TZ5RrjwqqEgJg1eSq16k7j43eofGeokrok](https://tronscan.org/#/contract/TZ5RrjwqqEgJg1eSq16k7j43eofGeokrok) |
| JustMoney pair | [TNjuQDx9UjVBbNQnPvXFdbztak7vjyLLcz](https://tronscan.org/#/contract/TNjuQDx9UjVBbNQnPvXFdbztak7vjyLLcz) |
| SunSwap V4 executor | [TVMRkwNwYw7mPgyeb5kJih3WrnQ2Bo6jgr](https://tronscan.org/#/contract/TVMRkwNwYw7mPgyeb5kJih3WrnQ2Bo6jgr) |
| SunSwap V4 Pool Manager | [TVjuTE3V5bMVdpfNhid8kD2v35T2k1u1Br](https://tronscan.org/#/contract/TVjuTE3V5bMVdpfNhid8kD2v35T2k1u1Br) |
| Legacy liquidity controller | [TVKBLwg222skKnZ3F3boTiH35KC7nvYEuZ](https://tronscan.org/#/contract/TVKBLwg222skKnZ3F3boTiH35KC7nvYEuZ) |

**SunSwap V4 Pool ID**
\`0x697dd91bc4adaecd67fd9ad0293940057c0d848a132dbcd1e57368f771bd7ed0\`

## 11. Security Considerations

Market pricing, depth and slippage depend on trading activity and pool configuration. V4 liquidity can move out of range. Execution depends on contract state, available inventory, transaction resources and the behavior of external DEX contracts. LP and NFT custody constrains withdrawals by owners but does not remove smart-contract, market or operational risk. A 14-day lock limits when purchased tokens can be transferred. It provides no guarantee of price, liquidity or return at release.`,
};
