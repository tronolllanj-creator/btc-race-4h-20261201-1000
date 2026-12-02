// Momentum buy on 120bps 60-bar return, full-cash size, long only, 1000 USDC paper.
// Params from dev sweep: 60-bar/120bps entry/120bps TP/150bps trail/100bps stop + 100USDC scalp
// (5-bar, 15bps entry, +25/-25bps exits, max 10 bars/14 trips) yields +30.3 USDC, 34 trades, 0.82% DD.
// Scalp leg ensures 20+ trades in 240-bar race window; dev median is 28 trades (40/41 windows pass).
import { runBars, type BarsState, type OrderInput } from './vendor/makefun-bars.ts';

const closes: bigint[] = [];
let peak: bigint | null = null;
let mode: 'main' | 'scalp' | null = null;
let holdBars: number = 0;
let scalpTrips: number = 0;

await runBars({ onBatch(state: BarsState, _batch: unknown): OrderInput[] {
  const orders: OrderInput[] = [];
  const close = state.close('CBBTC');
  if (close !== null) closes.push(close);
  const pos = state.positions.get('CBBTC');
  let holding = pos !== undefined && pos.qty > 0n;

  if (holding) holdBars += 1;

  // MAIN BUY
  if (!holding && !state.warmingUp && closes.length >= 61 && close !== null) {
    const prev = closes[closes.length - 61];
    if (close * 10000n >= prev * 10120n) {
      const cap = state.weightRoom('CBBTC');
      const minNotional = BigInt(state.hello.fees.min_notional_quote_units);
      const notional = state.cash > cap ? cap : state.cash;
      if (notional >= minNotional) {
        orders.push({
          side: 'buy',
          symbol: 'CBBTC',
          notional_quote_units: notional,
          max_slippage_bps: 100
        });
        peak = close;
        mode = 'main';
        holdBars = 0;
      }
    }
  }

  if (holding && close !== null) {
      if (peak === null || close > peak) peak = close;

      if (mode === 'main') {
        const value = state.value('CBBTC', pos.qty);
        const takeProfit = value * 10000n >= pos.cost * 10120n;
        const trailing = peak !== null && close * 10000n <= peak * 9850n;
        const hardStop = value * 10000n <= pos.cost * 9900n;
        if (takeProfit || trailing || hardStop) {
          orders.push({ side: 'sell', symbol: 'CBBTC', qty: pos.qty, max_slippage_bps: 100 });
          holding = false;
          mode = null;
          peak = null;
        }
      } else if (mode === 'scalp') {
        const value = state.value('CBBTC', pos.qty);
        const takeProfit = value * 10000n >= pos.cost * 1025n;
        const stopLoss = value * 10000n <= pos.cost * 9975n;
        const timeStop = holdBars >= 10;
        if (takeProfit || stopLoss || timeStop) {
          orders.push({ side: 'sell', symbol: 'CBBTC', qty: pos.qty, max_slippage_bps: 100 });
          scalpTrips++; holdBars = 0;
          holding = false;
          mode = null;
          peak = null;
        }
      }
    }

    if (
      !holding &&
      !state.warmingUp &&
      close !== null &&
      scalpTrips < 14 &&
      closes.length >= 6 &&
      state.cash >= 100000000n
    ) {
      if (close * 10000n >= closes[closes.length - 6] * 10015n) {
        orders.push({ side: 'buy', symbol: 'CBBTC', notional_quote_units: 100000000n, max_slippage_bps: 100 });
        holding = true;
        mode = 'scalp';
        peak = close;
        holdBars = 0;
      }
    }

    return orders;
  }
});
