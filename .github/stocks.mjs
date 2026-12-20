// 냉털셰프 모의투자 시세 모으기 (GitHub Actions에서 15분마다)
// 야후 파이낸스 차트 API에서 종목별 시세 · 기간별 캔들을 받아 stocks.json 하나로 만들어요.
// 앱은 raw.githubusercontent.com/…/stock-data/stocks.json 을 읽어요 (브라우저에서 바로 읽을 수 있는 주소).
// 한 종목이 실패하면 지난번 값을 그대로 둬요.
const SYMS = [
  ['005930.KS', '삼성전자', '005930', 'KR', 'samsung 삼전'],
  ['000660.KS', 'SK하이닉스', '000660', 'KR', 'sk hynix 하이닉스'],
  ['373220.KS', 'LG에너지솔루션', '373220', 'KR', 'lg energy 엘지 엔솔'],
  ['207940.KS', '삼성바이오로직스', '207940', 'KR', 'samsung biologics 삼바'],
  ['005380.KS', '현대차', '005380', 'KR', 'hyundai 현대자동차'],
  ['000270.KS', '기아', '000270', 'KR', 'kia'],
  ['068270.KS', '셀트리온', '068270', 'KR', 'celltrion'],
  ['035420.KS', '네이버', '035420', 'KR', 'naver'],
  ['035720.KS', '카카오', '035720', 'KR', 'kakao'],
  ['005490.KS', 'POSCO홀딩스', '005490', 'KR', 'posco 포스코'],
  ['051910.KS', 'LG화학', '051910', 'KR', 'lg chem 엘지화학'],
  ['006400.KS', '삼성SDI', '006400', 'KR', 'samsung sdi'],
  ['105560.KS', 'KB금융', '105560', 'KR', 'kb 국민은행'],
  ['352820.KS', '하이브', '352820', 'KR', 'hybe bts'],
  ['259960.KS', '크래프톤', '259960', 'KR', 'krafton 배그'],
  ['AAPL', '애플', 'AAPL', 'US', 'apple 아이폰'],
  ['MSFT', '마이크로소프트', 'MSFT', 'US', 'microsoft 마소'],
  ['NVDA', '엔비디아', 'NVDA', 'US', 'nvidia'],
  ['TSLA', '테슬라', 'TSLA', 'US', 'tesla'],
  ['AMZN', '아마존', 'AMZN', 'US', 'amazon'],
  ['GOOGL', '구글(알파벳)', 'GOOGL', 'US', 'google alphabet 알파벳'],
  ['META', '메타', 'META', 'US', 'meta facebook 페이스북 인스타그램'],
  ['NFLX', '넷플릭스', 'NFLX', 'US', 'netflix'],
  ['AMD', 'AMD', 'AMD', 'US', '에이엠디'],
  ['AVGO', '브로드컴', 'AVGO', 'US', 'broadcom'],
  ['PLTR', '팔란티어', 'PLTR', 'US', 'palantir'],
  ['TSM', 'TSMC', 'TSM', 'US', '대만 반도체 taiwan'],
  ['KO', '코카콜라', 'KO', 'US', 'coca cola coke'],
  ['DIS', '디즈니', 'DIS', 'US', 'disney'],
  ['SBUX', '스타벅스', 'SBUX', 'US', 'starbucks'],
];
const RANGES = { d: ['1d', '5m'], w: ['5d', '30m'], m: ['1mo', '1d'], y: ['1y', '1wk'] };
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept': 'application/json' };
const PREV_URL = `https://raw.githubusercontent.com/${process.env.GITHUB_REPOSITORY || 'hooparkhoo-wq/naengtul_drrk'}/stock-data/stocks.json`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r2 = (n, d = 2) => (n == null || !isFinite(n)) ? null : Math.round(n * 10 ** d) / 10 ** d;

async function chart(sym, range, interval) {
  for (const host of ['query1', 'query2']) {
    try {
      const u = `https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=${interval}&includePrePost=false`;
      const res = await fetch(u, { headers: UA });
      if (!res.ok) { console.error(sym, range, host, res.status); await sleep(800); continue; }
      const j = await res.json();
      const R = j && j.chart && j.chart.result && j.chart.result[0];
      if (R) return R;
    } catch (e) { console.error(sym, range, host, String(e)); }
    await sleep(800);
  }
  return null;
}
function pack(R, dp) {
  const ts = R.timestamp || [], q = (R.indicators && R.indicators.quote && R.indicators.quote[0]) || {};
  const out = { t: [], o: [], h: [], l: [], c: [], v: [] };
  ts.forEach((t, i) => {
    const c = q.close && q.close[i]; if (c == null) return;
    out.t.push(t); out.o.push(r2(q.open[i] ?? c, dp)); out.h.push(r2(q.high[i] ?? c, dp)); out.l.push(r2(q.low[i] ?? c, dp)); out.c.push(r2(c, dp)); out.v.push(q.volume && q.volume[i] || 0);
  });
  return out;
}

const prev = {};
try { const p = await (await fetch(PREV_URL + '?t=' + Date.now())).json(); (p.list || []).forEach(x => prev[x.sym] = x); var prevFx = p.fx; } catch (e) { }

let fx = prevFx || 1400;
const F = await chart('KRW=X', '1d', '1d');
if (F && F.meta && F.meta.regularMarketPrice) fx = r2(F.meta.regularMarketPrice, 2);

const list = [];
for (const [sym, name, code, mkt, alias] of SYMS) {
  const dp = mkt === 'KR' ? 0 : 2;
  const row = { sym, name, code, mkt, alias: alias || '', cur: mkt === 'KR' ? 'KRW' : 'USD', s: {} };
  let meta = null, ok = 0;
  for (const [k, [range, interval]] of Object.entries(RANGES)) {
    const R = await chart(sym, range, interval);
    if (R) { row.s[k] = pack(R, dp); if (k === 'd') meta = R.meta; ok++; }
    else if (prev[sym] && prev[sym].s && prev[sym].s[k]) row.s[k] = prev[sym].s[k];
    await sleep(250);
  }
  if (!meta) { if (prev[sym]) { list.push({ ...prev[sym], stale: true }); } continue; }
  const price = meta.regularMarketPrice, pc = meta.chartPreviousClose ?? meta.previousClose;
  const d = row.s.d || { h: [], l: [], v: [] };
  Object.assign(row, {
    price: r2(price, dp), prev: r2(pc, dp), chg: r2(price - pc, dp), chgPct: r2((price - pc) / pc * 100, 2),
    vol: meta.regularMarketVolume ?? d.v.reduce((a, b) => a + b, 0),
    high: r2(meta.regularMarketDayHigh ?? Math.max(...d.h), dp), low: r2(meta.regularMarketDayLow ?? Math.min(...d.l), dp),
    h52: r2(meta.fiftyTwoWeekHigh ?? Math.max(...(row.s.y ? row.s.y.h : [price])), dp), l52: r2(meta.fiftyTwoWeekLow ?? Math.min(...(row.s.y ? row.s.y.l : [price])), dp),
    mt: meta.regularMarketTime || 0, tz: meta.exchangeTimezoneName || '',
  });
  list.push(row);
  console.error('ok', sym, row.price, ok + '/4');
}
if (!list.length) { console.error('no data'); process.exit(1); }
process.stdout.write(JSON.stringify({ v: 1, ts: Math.floor(Date.now() / 1000), fx, list }));
