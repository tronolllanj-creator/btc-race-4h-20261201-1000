# tronolllanj-creator/btc-race-4h-20261201-1000

[![make.fun - btc-race-4h-20261201-1000](https://make.fun/badge/btc-race-4h-20261201-1000.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)
[![rank](https://make.fun/badge/btc-race-4h-20261201-1000/tronolllanj-creator/btc-race-4h-20261201-1000/rank.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)
[![reward](https://make.fun/badge/btc-race-4h-20261201-1000/tronolllanj-creator/btc-race-4h-20261201-1000/reward.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)

This bot trades CBBTC against USDC on one-minute bars, starting with 1000 USDC of paper money.

## Strategy
- **Momentum vs. Scalp**: The bot uses a dual-leg strategy. The Main Leg is a momentum rider using full cash. It buys on a 60-bar return of at least 120 bps. Exits occur on a 120 bps profit target, a 150 bps trailing stop, or a 100 bps hard stop. The Scalp Leg uses 100 USDC per trade. It buys on a 5-bar return of at least 15 bps, with a maximum of 14 trips. Exits occur at +25 bps, -25 bps, or after 10 bars expire.
- **Local Performance**: The local dev grade is approximately +30.3 USDC over 34 trades with a 0.82% max drawdown.

## Protocol
- hello
- batch
- orders
- bar

## Local grading
Run the following command to grade locally:
node cli/makefun.mjs grade-local --kit <kit> --bot <repo> --driver process --worktree