// 냉털셰프 모의투자 시세 모으기 (GitHub Actions에서 15분마다)
// 결과 (stock-data 가지, out/ 폴더):
//   stocks.json   인기 종목: 기간별 캔들 + 거래량 (상세 차트용)
//   dir.json      전체 종목 목록 [야후기호, 이름, 코드, 시장, 묶음번호] (하루 한 번 새로)
//   q.json        전체 종목 [현재가, 전일 종가, 오늘 고가, 오늘 저가, 거래량] (15분마다)
//   i/<n>.json    묶음별 오늘 5분 선 차트 (15분마다)
//   h/<n>.json    묶음별 1달(일) · 1년(주) 선 차트 (하루 한 번)
// 실패한 건 지난번 값을 그대로 둬요 (이전 가지는 prev/ 폴더에 받아 둬요).
import fs from 'node:fs';
import path from 'node:path';

const TOP = [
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
/* d = 오늘(5분) · D = 일봉 6달 · W = 주봉 2년 · M = 월봉 5년 */
const RANGES = { d: ['1d', '5m'], D: ['6mo', '1d'], W: ['2y', '1wk'], M: ['5y', '1mo'] };
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept': '*/*' };
const OUT = 'out', PREV = 'prev', CH = 20;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r2 = (n, d = 2) => (n == null || !isFinite(n)) ? null : Math.round(n * 10 ** d) / 10 ** d;
/* v451 EXTH: 미국 프리 · 애프터마켓 시간 → 미국 종목은 그 시간 가격(마지막 체결)을 현재가로 */
const EXTH = !!process.env.EXTH;
const LIVE = !!process.env.LIVE, FULL = !LIVE || !!process.env.FULL, OPEN = new Set(String(process.env.OPEN || 'KR US').split(/\s+/).filter(Boolean));
const now = Math.floor(Date.now() / 1000);
const rd = f => { try { return JSON.parse(fs.readFileSync(path.join(PREV, f), 'utf8')); } catch (e) { return null; } };
const wr = (f, o) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o)); };
const log = (...a) => console.error(...a);
async function get(u, as = 'json', tries = 2) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(u, { headers: UA }); if (r.ok) return as === 'json' ? await r.json() : as === 'buf' ? Buffer.from(await r.arrayBuffer()) : await r.text(); log('HTTP', r.status, u.replace(/serviceKey=[^&]*/, 'serviceKey=*').slice(0, 110)); }
    catch (e) { log('ERR', String(e).slice(0, 80), e && e.cause ? String(e.cause.code || e.cause.message || e.cause).slice(0, 60) : '', u.replace(/serviceKey=[^&]*/, 'serviceKey=*').slice(0, 110)); }
    await sleep(700 * (i + 1));
  }
  return null;
}
async function getRaw(u) {
  for (let i = 0; i < 2; i++) {
    try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(40000) }); const t = await r.text(); if (r.ok) return t; log('HTTP', r.status, u.replace(/serviceKey=[^&]*/, 'serviceKey=*').slice(0, 90), t.replace(/\s+/g, ' ').slice(0, 120)); return null; }
    catch (e) { log('ERR', String(e).slice(0, 60), e && e.cause ? String(e.cause.code || e.cause.message || e.cause).slice(0, 60) : '', u.slice(0, 40)); }
    await sleep(1500);
  }
  return null;
}
async function pool(items, n, fn) { let k = 0; await Promise.all(Array.from({ length: n }, async () => { while (k < items.length) { const i = k++; await fn(items[i], i); } })); }

/* ── 1. 인기 종목: 기간별 캔들 ── */
async function chart(sym, range, interval, pp) {
  for (const host of ['query1', 'query2']) {
    const j = await get(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${pp && range === '1d' ? '2d' : range}&interval=${interval}&includePrePost=${pp ? 'true' : 'false'}`, 'json', 1);
    const R = j && j.chart && j.chart.result && j.chart.result[0]; if (R) return R; await sleep(400);
  }
  return null;
}
/* 프리 · 애프터마켓: 2일치를 받아 마지막 거래일(새벽 4시~저녁 8시, 16시간)만 남겨요 */
function trimDay(o) { if (!o || !o.t.length) return o; const t0 = o.t[o.t.length - 1] - 16 * 3600, out = { t: [], o: [], h: [], l: [], c: [], v: [] }; o.t.forEach((t, i) => { if (t >= t0) for (const k of Object.keys(out)) out[k].push(o[k][i]); }); return out; }
function pack(R, dp) {
  const ts = R.timestamp || [], q = (R.indicators && R.indicators.quote && R.indicators.quote[0]) || {};
  const out = { t: [], o: [], h: [], l: [], c: [], v: [] };
  ts.forEach((t, i) => { const c = q.close && q.close[i]; if (c == null) return; out.t.push(t); out.o.push(r2(q.open[i] ?? c, dp)); out.h.push(r2(q.high[i] ?? c, dp)); out.l.push(r2(q.low[i] ?? c, dp)); out.c.push(r2(c, dp)); out.v.push(q.volume && q.volume[i] || 0); });
  return out;
}
const prevTop = {}; const pS = rd('stocks.json'); (pS && pS.list || []).forEach(x => { const t = rd(`t/${x.sym}.json`); prevTop[x.sym] = t ? { ...x, s: { ...(x.s || {}), ...t } } : x; });
let fx = pS && pS.fx || 1400;
{ const F = await chart('KRW=X', '1d', '1d'); if (F && F.meta && F.meta.regularMarketPrice) fx = r2(F.meta.regularMarketPrice, 2); }
const top = [];
for (const [sym, name, code, mkt, alias] of TOP) {
  const dp = mkt === 'KR' ? 0 : 2, row = { sym, name, code, mkt, alias: alias || '', cur: mkt === 'KR' ? 'KRW' : 'USD', s: {} };
  let meta = null;
  for (const [k, [range, interval]] of Object.entries(RANGES)) {
    /* 실시간 반복(LIVE) 중에는 오늘(5분) 캔들만 새로 받고, 일·주·월은 FULL 때만 */
    if (LIVE && !FULL && k !== 'd' && prevTop[sym] && prevTop[sym].s && prevTop[sym].s[k]) { row.s[k] = prevTop[sym].s[k]; continue; }
    const R = await chart(sym, range, interval, EXTH && mkt === 'US' && k === 'd');
    if (R) { row.s[k] = pack(R, dp); if (k === 'd') { meta = R.meta; if (EXTH && mkt === 'US') row.s[k] = trimDay(row.s[k]); } } else if (prevTop[sym] && prevTop[sym].s && prevTop[sym].s[k]) row.s[k] = prevTop[sym].s[k];
    await sleep(200);
  }
  if (!meta) { if (prevTop[sym]) top.push({ ...prevTop[sym], stale: true }); continue; }
  let price = meta.regularMarketPrice, pcX = null; const pc0 = meta.chartPreviousClose ?? meta.previousClose, d = row.s.d || { h: [], l: [], v: [] };
  if (EXTH && mkt === 'US' && d.c && d.c.length) { const lc = d.c[d.c.length - 1]; if (isFinite(lc) && lc > 0) { pcX = meta.regularMarketPrice; price = lc; } }
  const pc = pcX ?? pc0;
  Object.assign(row, { price: r2(price, dp), prev: r2(pc, dp), chg: r2(price - pc, dp), chgPct: r2((price - pc) / pc * 100, 2), vol: meta.regularMarketVolume ?? d.v.reduce((a, b) => a + b, 0),
    high: r2(meta.regularMarketDayHigh ?? Math.max(...d.h), dp), low: r2(meta.regularMarketDayLow ?? Math.min(...d.l), dp),
    h52: r2(meta.fiftyTwoWeekHigh ?? Math.max(...(row.s.W ? row.s.W.h.slice(-52) : [price])), dp), l52: r2(meta.fiftyTwoWeekLow ?? Math.min(...(row.s.W ? row.s.W.l.slice(-52) : [price])), dp), mt: meta.regularMarketTime || 0 });
  top.push(row);
}
log('top', top.length);
if (!top.length) { log('no top data'); process.exit(1); }
/* 긴 캔들(일·주·월봉)은 종목별 파일로 · 목록 파일엔 오늘(5분)만 */
for (const x of top) { const { d, ...rest } = x.s || {}; if (Object.keys(rest).length) wr(`t/${x.sym}.json`, rest); }
wr('stocks.json', { v: 2, ts: now, fx, list: top.map(x => ({ ...x, s: { d: x.s && x.s.d } })) });

/* ── 2. 전체 종목 목록 (하루 한 번) ── */
let dir = rd('dir.json');
const dirOld = !dir || !Array.isArray(dir.list) || dir.list.length < 1000 || !dir.list.some(x => x[0] === 'TQQQ' || x[0] === '122630.KS') || now - (dir.ts || 0) > 20 * 3600 || process.env.FORCE_DIR || (process.env.DATA_GO_KR_KEY && dir.list.filter(x => x[3] === 'KR').length < 500);
const cut = s => s.replace(/ - .*$/, '').replace(/,? (Inc\.?|Corp\.?|Corporation|Ltd\.?|Limited|Holdings?|Class [A-Z]|Common Stock|Ordinary Shares|American Depositary Shares).*$/i, '').trim().slice(0, 40);
if (dirOld) {
  const list = [];
  /* 한국: 공공데이터포털 「금융위원회_KRX상장종목정보」 (저장소 비밀값 DATA_GO_KR_KEY 가 있을 때) · 최근 영업일 기준 */
  const KEY = process.env.DATA_GO_KR_KEY;
  if (KEY) {
    const ymd = d => d.toISOString().slice(0, 10).replace(/-/g, '');
    /* 키 종류(일반 인증키 Encoding/Decoding) · https/http 둘 다 시도 · 연결 실패 이유를 기록 */
    const keys = /%[0-9A-Fa-f]{2}/.test(KEY) ? [KEY, encodeURIComponent(decodeURIComponent(KEY))] : [encodeURIComponent(KEY)];
    const bases = ['https://apis.data.go.kr', 'http://apis.data.go.kr'];
    /* 포털 상세 화면의 End Point(_V3)를 먼저, 예전 _V2 주소는 다음에 */
    const paths = ['/1160100/GetKrxListedInfoService_V3/getItemInfo_V3', '/1160100/GetKrxListedInfoService_V3/getItemInfo', '/1160100/GetKrxListedInfoService_V2/getItemInfo_V2'];
    let way = null;
    for (let back = 0; back < 10 && !list.length; back++) {
      const basDt = ymd(new Date(Date.now() + 9 * 3600e3 - back * 864e5));
      const tryWays = way ? [way] : paths.flatMap(pa => bases.flatMap(b => keys.map(k => [b, k, pa])));
      for (const [b, k, pa] of tryWays) {
        const r = await getRaw(`${b}${pa}?serviceKey=${k}&resultType=json&numOfRows=5000&pageNo=1&basDt=${basDt}`);
        if (!r) continue;
        let j = null; try { j = JSON.parse(r); } catch (e) { log('KR data.go.kr reply', b.slice(0, 5), r.replace(/\s+/g, ' ').slice(0, 160)); continue; }
        way = [b, k, pa];
        let it = j && j.response && j.response.body && j.response.body.items && j.response.body.items.item;
        if (it && !Array.isArray(it)) it = [it];
        log('KR data.go.kr', basDt, b.slice(0, 5), pa.split('/')[3], 'rows', it ? it.length : 0, j && j.response && j.response.header ? JSON.stringify(j.response.header).slice(0, 80) : '');
        if (it && it.length > 500) {
          for (const x of it) { const c = String(x.srtnCd || '').replace(/^A/, ''); const m = String(x.mrktCtg || ''); if (!/^[0-9A-Z]{6}$/.test(c) || !/KOSPI|KOSDAQ/.test(m)) continue; list.push([c + (/KOSDAQ/.test(m) ? '.KQ' : '.KS'), String(x.itmsNm || c).trim(), c, 'KR']); }
        }
        break;
      }
      if (!way && back >= 1) { log('KR data.go.kr: no connection'); break; }
    }
    if (!list.length) log('KR data.go.kr: no data (key or service not ready)');
  } else log('KR: DATA_GO_KR_KEY not set, top only');
  /* 공공데이터포털이 안 될 때: 자주 찾는 한국 종목 몇 개는 직접 넣어 둬요 (Yahoo 목록은 한국을 따로 주지 않아서 뺐어요) */
  if (!list.some(x => x[3] === 'KR')) {
    const topSet = new Set(TOP.map(x => x[0])), seenK = new Set();
    const KR_EXTRA = [['099320.KQ','쎄트렉아이'],['012450.KS','한화에어로스페이스'],['086520.KQ','에코프로'],['247540.KQ','에코프로비엠'],['196170.KQ','알테오젠'],['329180.KS','HD현대중공업'],['034020.KS','두산에너빌리티'],['042700.KS','한미반도체'],['277810.KQ','레인보우로보틱스'],['259960.KS','크래프톤'],['207940.KS','삼성바이오로직스'],['035720.KS','카카오'],['035420.KS','NAVER'],['068270.KS','셀트리온'],['000270.KS','기아'],['005380.KS','현대차'],['373220.KS','LG에너지솔루션'],['000660.KS','SK하이닉스'],['005490.KS','POSCO홀딩스'],['006400.KS','삼성SDI'],['105560.KS','KB금융'],['055550.KS','신한지주'],['079550.KS','LIG넥스원'],['064350.KS','현대로템'],['047810.KS','한국항공우주'],['028300.KQ','HLB'],['141080.KQ','리가켐바이오'],['263750.KQ','펄어비스'],['293490.KQ','카카오게임즈'],['036570.KS','엔씨소프트'],['352820.KS','하이브'],['035900.KQ','JYP Ent.'],['041510.KQ','에스엠'],['122870.KQ','와이지엔터테인먼트'],['009150.KS','삼성전기'],['051910.KS','LG화학'],['003490.KS','대한항공']];
    for (const [s, n] of KR_EXTRA) { if (topSet.has(s) || seenK.has(s)) continue; seenK.add(s); list.push([s, n, s.slice(0, 6), 'KR']); }
    log('KR fallback', seenK.size);
  }
  for (const [mt, suf] of []) {
    const buf = null;
    if (!buf) continue;
    const html = new TextDecoder('euc-kr').decode(buf); let n = 0;
    for (const tr of html.split(/<tr/i).slice(1)) {
      const td = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim());
      const code = td.find(x => /^[0-9A-Z]{6}$/.test(x)); const name = td[0];
      if (code && name) { list.push([code + suf, name, code, 'KR']); n++; }
    }
    log('KR', mt, n);
  }
  /* v420 레버리지 · 인버스 ETF (한국은 상장종목 API에 ETF가 없어서 자주 찾는 것만 직접) */
  const KR_ETF = [['122630.KS','KODEX 레버리지'],['252670.KS','KODEX 200선물인버스2X'],['114800.KS','KODEX 인버스'],['233740.KS','KODEX 코스닥150레버리지'],['251340.KS','KODEX 코스닥150선물인버스'],['069500.KS','KODEX 200'],['409820.KS','KODEX 미국나스닥100레버리지(합성 H)'],['123320.KS','TIGER 레버리지'],['252710.KS','TIGER 200선물인버스2X'],['233160.KS','TIGER 코스닥150 레버리지'],['253150.KS','PLUS 200선물레버리지'],['252400.KS','RISE 200선물레버리지'],['278240.KS','RISE 코스닥150선물레버리지']];
  { const have = new Set(list.map(x => x[0])); for (const [sy, n] of KR_ETF) if (!have.has(sy)) list.push([sy, n, sy.slice(0, 6), 'KR']); }
  const seen = new Set(list.map(x => x[0]));
  /* 미국 ETF는 레버리지 · 인버스와 대표 ETF만(전부 넣으면 목록이 너무 커져요) */
  const LEV = /\b(Ultra|UltraPro|Leveraged?|Inverse|Bull|Bear|[123]X|-[123]X|2x|3x)\b|Daily .*(Long|Short)/i;
  const ETF_MAJOR = new Set(['SPY','QQQ','VOO','IVV','DIA','IWM','VTI','SCHD','SOXX','SMH','TLT','GLD','SLV','ARKK','JEPI','JEPQ','XLK','XLE','XLF','KWEB','EWY']);
  const etfOk = (sym, name) => ETF_MAJOR.has(sym) || LEV.test(name);
  const etfName = (name) => cut(name) + (LEV.test(name) ? (/\b(Inverse|Bear|Short|-[123]X)\b/i.test(name) ? ' · 인버스' : ' · 레버리지') : '');
  const bad = /\b(warrants?|units?|rights?|preferred|notes? due|debentures?|subordinated)\b|%/i;
  const nq = await get('https://www.nasdaqtrader.com/dynamic/SymDir/nasdaqlisted.txt', 'text');
  if (nq) { let n = 0; for (const ln of nq.split('\n').slice(1)) { const c = ln.split('|'); if (c.length < 8 || c[3] !== 'N') continue; const s = c[0].trim(); const etf = c[6] === 'Y'; if (etf && !etfOk(s, c[1])) continue; if (!etf && c[6] !== 'N') continue; if (!s || /[$.^]/.test(s) || bad.test(c[1]) || seen.has(s)) continue; seen.add(s); list.push([s, etf ? etfName(c[1]) : cut(c[1]), s, 'US']); n++; } log('US nasdaq', n); }
  const ot = await get('https://www.nasdaqtrader.com/dynamic/SymDir/otherlisted.txt', 'text');
  if (ot) { let n = 0; for (const ln of ot.split('\n').slice(1)) { const c = ln.split('|'); if (c.length < 8 || c[6] !== 'N') continue; let s = c[0].trim(); const etf = c[4] === 'Y'; if (etf && !etfOk(s, c[1])) continue; if (!etf && c[4] !== 'N') continue; if (!s || /[$^]/.test(s) || bad.test(c[1])) continue; s = s.replace(/\./g, '-'); if (seen.has(s)) continue; seen.add(s); list.push([s, etf ? etfName(c[1]) : cut(c[1]), s.replace(/-/g, '.'), 'US']); n++; } log('US other', n); }
  if (list.length > 1000) { list.forEach((x, i) => x[4] = Math.floor(i / CH)); dir = { ts: now, list }; }
  else log('dir build failed, keep previous');
}
if (!dir || !dir.list) dir = { ts: now, list: [] };
wr('dir.json', dir);
log('dir', dir.list.length);

/* ── 3. 전체 현재가 + 오늘 선 차트 (15분마다) · 1달/1년 (하루 한 번) ── */
async function spark(syms, range, interval, pp) {
  const qs = `symbols=${syms.map(encodeURIComponent).join(',')}&range=${pp && range === '1d' ? '2d' : range}&interval=${interval}${pp ? '&includePrePost=true' : ''}`;
  let j = await get(`https://query1.finance.yahoo.com/v8/finance/spark?${qs}`, 'json', 2);
  if (!j) j = await get(`https://query2.finance.yahoo.com/v7/finance/spark?${qs}`, 'json', 1);
  const out = {};
  if (!j) return out;
  if (j.spark && j.spark.result) { for (const r of j.spark.result) { const R = r.response && r.response[0]; if (!R) continue; const q = R.indicators && R.indicators.quote && R.indicators.quote[0] || {}; out[r.symbol] = { t: R.timestamp || [], c: q.close || [], pc: R.meta && (R.meta.chartPreviousClose ?? R.meta.previousClose), p: R.meta && R.meta.regularMarketPrice, v: (R.meta && R.meta.regularMarketVolume) ?? (Array.isArray(q.volume) ? q.volume.reduce((a, b) => a + (b || 0), 0) : null) }; } }
  else for (const [s, R] of Object.entries(j)) { if (R && Array.isArray(R.close)) out[s] = { t: R.timestamp || [], c: R.close, pc: R.chartPreviousClose ?? R.previousClose, p: null }; }
  return out;
}
const chunks = []; for (const x of dir.list) { (chunks[x[4]] = chunks[x[4]] || []).push(x); }
const pQ = rd('q.json'); const q = pQ && pQ.q || {};
let okI = 0;
await pool(chunks.map((c, i) => [c, i]), 4, async ([c, i]) => {
  if (!c) return;
  const prevI = rd(`i/${i}.json`) || {};
  /* 실시간 반복 중에는 지금 장이 열린 시장 묶음만 새로 받아요 (닫힌 시장은 마지막 값 그대로) */
  if (LIVE && !FULL) { const kr = c.filter(x => x[3] === 'KR').length * 2 > c.length ? 'KR' : 'US'; if (!OPEN.has(kr)) { wr(`i/${i}.json`, prevI); return; } }
  const usC = c.filter(x => x[3] === 'KR').length * 2 <= c.length;
  const R = await spark(c.map(x => x[0]), '1d', '5m', EXTH && usC);
  const I = {};
  for (const x of c) {
    const s = x[0], r = R[s], dp = x[3] === 'KR' ? 0 : 2;
    if (r && r.c && r.c.length) {
      let t = [], cc = []; r.c.forEach((v, k) => { if (v != null) { t.push(r.t[k]); cc.push(r2(v, dp)); } });
      const ex = EXTH && usC && x[3] !== 'KR';
      if (ex && t.length) { const t0 = t[t.length - 1] - 16 * 3600, k0 = t.findIndex(v => v >= t0); if (k0 > 0) { t = t.slice(k0); cc = cc.slice(k0); } }
      if (cc.length) { const price = ex ? cc[cc.length - 1] : (r.p ?? cc[cc.length - 1]); const pcS = ex && r.p ? r.p : r.pc; I[s] = { t, c: cc }; q[s] = [r2(price, dp), r2(pcS, dp), r2(Math.max(...cc), dp), r2(Math.min(...cc), dp), r.v != null && isFinite(r.v) ? Math.round(r.v) : null]; okI++; continue; }
    }
    if (prevI[s]) I[s] = prevI[s];
  }
  wr(`i/${i}.json`, I); await sleep(120);
});
log('intraday ok', okI, '/', dir.list.length);
wr('q.json', { ts: now, fx, q });
/* v360 거래량: spark에는 거래량이 없어서, 미국은 Yahoo 「거래 활발(most_actives)」 목록에서 거래량을 받아 q에 넣어요 (실패하면 건너뛰어요) */
try {
  const ma = await get('https://query1.finance.yahoo.com/v1/finance/screener/predefined/saved?scrIds=most_actives&count=100&formatted=false', 'json', 1)
    || await get('https://query2.finance.yahoo.com/v1/finance/screener/predefined/saved?scrIds=most_actives&count=100&formatted=false', 'json', 1);
  const qs = ma && ma.finance && ma.finance.result && ma.finance.result[0] && ma.finance.result[0].quotes || [];
  let nv = 0; for (const x of qs) { const s = x && x.symbol, v = x && (x.regularMarketVolume && (x.regularMarketVolume.raw ?? x.regularMarketVolume)); if (s && q[s] && isFinite(v)) { q[s][4] = Math.round(v); nv++; } }
  log('volume most_actives', qs.length, 'matched', nv);
  if (nv) wr('q.json', { ts: now, fx, q });
} catch (e) { log('volume skip', String(e).slice(0, 80)); }

const meta = rd('meta.json') || {};
/* 차트(일 · 주 · 월)는 종목 이름으로 모아 두었다가 지금 묶음 번호에 맞게 다시 나눠요
   (종목 목록이 바뀌면 묶음 번호가 밀려서 차트가 비어 보이던 문제) · 차트 없는 종목이 많으면 바로 새로 받아요 */
const prevAll = {}; for (let i = 0; i < 2000; i++) { const p = rd(`h/${i}.json`); if (!p) { if (i > chunks.length + 50) break; continue; } Object.assign(prevAll, p); }
const missH = dir.list.filter(x => !prevAll[x[0]]).length;
log('hist have', Object.keys(prevAll).length, 'missing', missH);
const histOld = !meta.h || now - meta.h > 20 * 3600 || process.env.FORCE_HIST || meta.hv !== 2 || missH > 300;
let okH = 0;
await pool(chunks.map((c, i) => [c, i]), 4, async ([c, i]) => {
  if (!c) return;
  if (!histOld) { const H = {}; for (const x of c) if (prevAll[x[0]]) H[x[0]] = prevAll[x[0]]; wr(`h/${i}.json`, H); return; }
  const D = await spark(c.map(x => x[0]), '6mo', '1d'); await sleep(120);
  const Wk = await spark(c.map(x => x[0]), '2y', '1wk'); await sleep(120);
  const Mo = await spark(c.map(x => x[0]), '5y', '1mo');
  const H = {};
  for (const x of c) {
    const s = x[0], dp = x[3] === 'KR' ? 0 : 2; const o = {};
    for (const [k, r] of [['D', D[s]], ['W', Wk[s]], ['M', Mo[s]]]) { if (r && r.c && r.c.length) { const t = [], cc = []; r.c.forEach((v, j) => { if (v != null) { t.push(r.t[j]); cc.push(r2(v, dp)); } }); if (cc.length) o[k] = { t, c: cc }; } }
    if (o.D || o.W || o.M) { H[s] = o; okH++; } else if (prevAll[s]) H[s] = prevAll[s];
  }
  wr(`h/${i}.json`, H); await sleep(120);
});
if (histOld && okH > 100) { meta.h = now; meta.hv = 2; }
wr('meta.json', { ...meta, run: now, okI, okH, n: dir.list.length });
log('hist', histOld ? okH : 'kept');
