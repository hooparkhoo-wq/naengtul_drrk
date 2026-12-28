/* 부동산(서울) 실거래가 모으기
 * - 공공데이터포털 국토교통부 실거래가: 아파트·연립다세대(빌라)·오피스텔 매매/전월세, 상업업무용 매매
 * - 브이월드 지오코더로 지번 주소 → 좌표 (한 번 바꾼 좌표는 geo.json에 저장해서 다음부터 다시 안 물어봐요)
 * - 결과는 out/ 에 쓰고, 워크플로가 re-data 가지에 올려요
 *   re/sum.json        : 구별 요약 (개수, 중심 좌표, 종류별 중간 가격)
 *   re/g/<구코드>.json  : 지도 핀용 가벼운 목록
 *   re/d/<구코드>.json  : 단지별 거래 내역 · 월세 수준
 */
import fs from 'fs';
import path from 'path';

const OUT = 'out', PREV = 'prev';
const KEY = (process.env.DATA_GO_KR_KEY || '').trim().replace(/^["']|["']$/g, '');
/* 키 모양만 알려 줘요(값은 안 보여요) */
console.log('KEY shape', JSON.stringify({ len: KEY.length, pct: /%[0-9A-Fa-f]{2}/.test(KEY), eq: /=+$/.test(KEY), plus: KEY.includes('+'), slash: KEY.includes('/'), space: /\s/.test(KEY), hex64: /^[0-9a-f]{64}$/i.test(KEY) }));
const VW = process.env.VWORLD_KEY || '';
const VW_DOMAIN = 'https://hooparkhoo-wq.github.io';
const TRADE_MONTHS = +(process.env.TRADE_MONTHS || 36);
const RENT_MONTHS = +(process.env.RENT_MONTHS || 36);   // 전세가 흐름(차트)용 · 단지별 월세 수준은 최근 6달만
const FRESH_MONTHS = 3;            // 최근 3달은 매번 다시 받기(신고가 늦게 올라와서)
const GEO_MAX = +(process.env.GEO_MAX || 30000);
const T0 = Date.now(), BUDGET = +(process.env.BUDGET_MIN || 300) * 60e3;   // 시간이 모자라면 받은 데까지만 저장(다음 실행이 이어서)
const late = () => Date.now() - T0 > BUDGET;
const ONLY = process.env.ONLY_GU ? String(process.env.ONLY_GU).split(',') : null;

const GU = { 11110: '종로구', 11140: '중구', 11170: '용산구', 11200: '성동구', 11215: '광진구', 11230: '동대문구', 11260: '중랑구', 11290: '성북구', 11305: '강북구', 11320: '도봉구', 11350: '노원구', 11380: '은평구', 11410: '서대문구', 11440: '마포구', 11470: '양천구', 11500: '강서구', 11530: '구로구', 11545: '금천구', 11560: '영등포구', 11590: '동작구', 11620: '관악구', 11650: '서초구', 11680: '강남구', 11710: '송파구', 11740: '강동구' };
const SVC = {
  apt_t: 'RTMSDataSvcAptTrade', apt_r: 'RTMSDataSvcAptRent',
  rh_t: 'RTMSDataSvcRHTrade', rh_r: 'RTMSDataSvcRHRent',
  of_t: 'RTMSDataSvcOffiTrade', of_r: 'RTMSDataSvcOffiRent',
  sg_t: 'RTMSDataSvcNrgTrade'
};

const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.error(...a);
const rd = f => { try { return JSON.parse(fs.readFileSync(path.join(PREV, f), 'utf8')); } catch (e) { return null; } };
const wr = (f, o) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o)); };
const hide = u => u.replace(/(serviceKey|key)=[^&]*/g, '$1=*');

/* 아주 단순한 XML 읽기: <item>…</item> 안의 <태그>값</태그> */
function items(xml) {
  const out = [];
  const re = /<item>([\s\S]*?)<\/item>/g; let m;
  while ((m = re.exec(xml))) {
    const o = {}; const r2 = /<([A-Za-z0-9_가-힣]+)>([\s\S]*?)<\/\1>/g; let k;
    while ((k = r2.exec(m[1]))) o[k[1]] = k[2].replace(/<!\[CDATA\[|\]\]>/g, '').trim();
    out.push(o);
  }
  return out;
}
const tag = (xml, t) => { const m = new RegExp(`<${t}>([\\s\\S]*?)</${t}>`).exec(xml); return m ? m[1].trim() : ''; };

async function fetchText(u, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(u, { signal: AbortSignal.timeout(45000) });
      const t = await r.text();
      if (r.ok) return t;
      if (/SERVICE_KEY_IS_NOT_REGISTERED|SERVICE ERROR|returnReasonCode/.test(t)) return t;   // 키 문제는 다시 시도해도 같아요
      log('HTTP', r.status, hide(u).slice(0, 120), t.replace(/\s+/g, ' ').slice(0, 160));
    } catch (e) { log('ERR', String(e).slice(0, 80), e && e.cause ? String(e.cause.code || e.cause.message || '').slice(0, 60) : '', hide(u).slice(0, 100)); }
    await sleep(1500 * (i + 1));
  }
  return null;
}

/* 키 형식(Encoding/Decoding) 둘 다 시도해서 되는 쪽을 기억 */
const KEYS = /%[0-9A-Fa-f]{2}/.test(KEY) ? [KEY, encodeURIComponent(decodeURIComponent(KEY))] : [encodeURIComponent(KEY)];
let keyIdx = 0;
let PROTO = 'https', protoTried = false;   // https 연결이 안 되면 http 로도 시도
const SVC_USE = {};   // 「상세 자료」(…Dev)로 신청했으면 그 주소로
const SVC_ALT = { apt_t: 'RTMSDataSvcAptTradeDev', rh_t: 'RTMSDataSvcRHTrade2' };
const stat = {};
const shown = {};
async function rtms(api, lawd, ym) {
  const svc = SVC[api];
  const all = [];
  for (let page = 1; page <= 30; page++) {
    let xml = null;
    for (let ki = keyIdx; ki < KEYS.length; ki++) {
      const sv = SVC_USE[api] || svc;
      const u = `${PROTO}://apis.data.go.kr/1613000/${sv}/get${sv}?serviceKey=${KEYS[ki]}&LAWD_CD=${lawd}&DEAL_YMD=${ym}&pageNo=${page}&numOfRows=1000`;
      xml = await fetchText(u, PROTO === 'https' && !protoTried ? 1 : 3);
      if (!xml && !protoTried) { protoTried = true; PROTO = PROTO === 'https' ? 'http' : 'https'; log('switch to', PROTO); xml = await fetchText(u.replace(/^https?/, PROTO), 1); if (!xml) { PROTO = PROTO === 'https' ? 'http' : 'https'; } }
      if (!xml) continue;
      const code = tag(xml, 'resultCode') || tag(xml, 'returnReasonCode');
      if (code && !/^0+$/.test(code)) {
        if (code === '30' && SVC_ALT[api] && !SVC_USE[api]) { SVC_USE[api] = SVC_ALT[api]; log('try', SVC_ALT[api]); ki--; xml = null; continue; }   // 「상세 자료」로 신청한 키면 그 주소로
        log('API', api, lawd, ym, 'code', code, (tag(xml, 'resultMsg') || tag(xml, 'returnAuthMsg') || xml.replace(/\s+/g, ' ').slice(0, 160)));
        xml = null; continue;
      }
      if (ki !== keyIdx) { keyIdx = ki; log('key form', ki); }
      break;
    }
    if (xml == null) { stat[api] = stat[api] || { ok: 0, fail: 0, rows: 0 }; stat[api].fail++; return null; }
    const its = items(xml);
    if (!shown[api] && its[0]) { shown[api] = 1; log('FIELDS', api, Object.keys(its[0]).join(',')); }
    all.push(...its);
    const total = +tag(xml, 'totalCount') || 0;
    if (all.length >= total || its.length < 1000) break;
  }
  stat[api] = stat[api] || { ok: 0, fail: 0, rows: 0 }; stat[api].ok++; stat[api].rows += all.length;
  return all;
}

const num = s => { const n = parseFloat(String(s == null ? '' : s).replace(/,/g, '')); return isFinite(n) ? n : 0; };
const pick = (o, ...ks) => { for (const k of ks) if (o[k] != null && o[k] !== '') return o[k]; return ''; };
const ymd = o => {
  const y = pick(o, 'dealYear', '년'), m = pick(o, 'dealMonth', '월'), d = pick(o, 'dealDay', '일');
  return +(String(y) + String(m).padStart(2, '0') + String(d).padStart(2, '0')) || 0;
};

/* 거래 한 줄 → 짧은 배열 */
function compactTrade(type, o) {
  if (/O/.test(pick(o, 'cdealType', '해제여부'))) return null;          // 해제된 거래 빼기
  const price = num(pick(o, 'dealAmount', '거래금액'));                    // 만원
  if (!price) return null;
  const umd = pick(o, 'umdNm', '법정동').trim(), jibun = pick(o, 'jibun', '지번').trim();
  let name, area;
  if (type === 'apt') { name = pick(o, 'aptNm', '아파트'); area = num(pick(o, 'excluUseAr', '전용면적')); }
  else if (type === 'rh') { name = pick(o, 'mhouseNm', '연립다세대'); area = num(pick(o, 'excluUseAr', '전용면적')); }
  else if (type === 'of') { name = pick(o, 'offiNm', '단지'); area = num(pick(o, 'excluUseAr', '전용면적')); }
  else { name = [pick(o, 'buildingUse', '건물주용도'), pick(o, 'buildingType', '유형')].filter(Boolean).join('·'); area = num(pick(o, 'buildingAr', '건물면적')); }
  return [type, umd, jibun, String(name).trim(), ymd(o), Math.round(area * 100) / 100, +pick(o, 'floor', '층') || 0, price, +pick(o, 'buildYear', '건축년도') || 0];
}
function compactRent(type, o) {
  const umd = pick(o, 'umdNm', '법정동').trim(), jibun = pick(o, 'jibun', '지번').trim();
  const area = num(pick(o, 'excluUseAr', '전용면적'));
  const dep = num(pick(o, 'deposit', '보증금액', '보증금')), mon = num(pick(o, 'monthlyRent', '월세금액', '월세'));
  if (!dep && !mon) return null;
  return [type, umd, jibun, ymd(o), Math.round(area * 100) / 100, dep, mon];
}

function months(n) {
  const out = []; const d = new Date(Date.now() + 9 * 3600e3);
  for (let i = 0; i < n; i++) { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1)); out.push(String(x.getUTCFullYear()) + String(x.getUTCMonth() + 1).padStart(2, '0')); }
  return out;
}

async function pool(jobs, n, fn) {
  let i = 0; const run = async () => { while (i < jobs.length) { const j = jobs[i++]; await fn(j); } };
  await Promise.all(Array.from({ length: n }, run));
}

/* ── 1. 실거래 받기 (지난 달 것은 prev/raw 재사용) ── */
const gus = Object.keys(GU).filter(g => !ONLY || ONLY.includes(g));
const tM = months(TRADE_MONTHS), rM = months(RENT_MONTHS);
const fresh = new Set(months(FRESH_MONTHS));
const jobs = [];
for (const api of Object.keys(SVC)) {
  const ms = api.endsWith('_r') ? rM : tM;
  for (const ym of ms) jobs.push([api, ym]);
}
const raw = {};   // api_ym → {lawd: rows}
let fetched = 0, reused = 0;
if (!KEY) log('DATA_GO_KR_KEY 없음');
await pool(jobs, 4, async ([api, ym]) => {
  const f = `raw/${api}_${ym}.json`;
  const old = rd(f) || {};
  const cur = {};
  for (const lawd of gus) {
    if (!fresh.has(ym) && Array.isArray(old[lawd])) { cur[lawd] = old[lawd]; reused++; continue; }
    if (late()) { if (Array.isArray(old[lawd])) cur[lawd] = old[lawd]; continue; }
    const its = KEY ? await rtms(api, lawd, ym) : null;
    if (its == null) { if (Array.isArray(old[lawd])) cur[lawd] = old[lawd]; continue; }
    const type = api.split('_')[0];
    cur[lawd] = its.map(o => api.endsWith('_r') ? compactRent(type, o) : compactTrade(type, o)).filter(Boolean);
    fetched++;
  }
  raw[`${api}_${ym}`] = cur;
  wr(f, cur);
});
log('fetched', fetched, 'reused', reused, 'min', Math.round((Date.now() - T0) / 60e3), JSON.stringify(stat));

/* ── 2. 단지별로 묶기 ── */
const C = new Map();   // key → complex
const keyOf = (lawd, type, umd, jibun, name) => type === 'sg' ? `${lawd}|sg|${umd}|${jibun}|${name}` : `${lawd}|${type}|${umd}|${jibun}`;
for (const [k, byGu] of Object.entries(raw)) {
  if (!k.includes('_t_')) continue;
  for (const [lawd, rows] of Object.entries(byGu)) for (const r of rows) {
    const [type, umd, jibun, name, day, area, floor, price, by] = r;
    const key = keyOf(lawd, type, umd, jibun, name);
    let c = C.get(key);
    if (!c) { c = { lawd, type, umd, jibun, name, by: 0, tr: [], rent: {} }; C.set(key, c); }
    if (name && (!c.name || day >= (c._nd || 0))) { c.name = name; c._nd = day; }
    if (by) c.by = by;
    c.tr.push([day, area, floor, price]);
  }
}
const RCUT = +months(6).sort()[0] * 100;   // 최근 6달(yyyymm00)
const serJAll = {}, gserJ = {};   // 전세 평당가: type → ym → [..] · 구별
for (const [k, byGu] of Object.entries(raw)) {
  if (!k.includes('_r_')) continue;
  for (const [lawd, rows] of Object.entries(byGu)) for (const r of rows) {
    const [type, umd, jibun, day, area, dep, mon] = r;
    if (!(mon > 0) && dep > 0 && area > 0) {
      const ym = String(day).slice(0, 6), v = dep / area * 3.3058;
      const S = serJAll[type] = serJAll[type] || {}; (S[ym] = S[ym] || []).push(v);
      const G = (gserJ[lawd] = gserJ[lawd] || {}); const GT = G[type] = G[type] || {}; (GT[ym] = GT[ym] || []).push(v);
    }
    if (day < RCUT) continue;
    const c = C.get(keyOf(lawd, type, umd, jibun, ''));
    if (!c) continue;
    const a = String(Math.round(area));
    const x = c.rent[a] = c.rent[a] || [0, 0, 0, 0, 0];   // 전세 보증금 합, 전세 수, 월세 보증금 합, 월세 합, 월세 수
    if (mon > 0) { x[2] += dep; x[3] += mon; x[4]++; } else { x[0] += dep; x[1]++; }
  }
}
log('complexes', C.size);

/* ── 3. 좌표 (브이월드 지오코더 · 캐시) ── */
const geo = rd('geo.json') || {};
const addrOf = c => `서울특별시 ${GU[c.lawd]} ${c.umd} ${c.jibun}`;
const need = [], needS = new Set();
for (const c of C.values()) {
  if (c.type === 'sg' || !c.jibun || /\*/.test(c.jibun)) continue;   // 상가 지번은 가려져 있어서 동 위치로
  const a = addrOf(c); if (!(a in geo) && !needS.has(a)) { needS.add(a); need.push(a); }
}
log('geo cached', Object.keys(geo).length, 'need', need.length, VW ? '' : '(VWORLD_KEY 없음)');
let gOk = 0, gFail = 0, gErr = 0, gShown = 0;
if (VW && need.length) {
  const todo = need.slice(0, GEO_MAX);
  await pool(todo, 6, async a => {
    if (gErr > 40 || Date.now() - T0 > BUDGET + 20 * 60e3) return;          // 계속 실패하면 그만(키·접속 문제) · 시간 넘으면 다음에
    const u = `https://api.vworld.kr/req/address?service=address&request=getcoord&version=2.0&crs=epsg:4326&refine=true&simple=true&format=json&type=PARCEL&address=${encodeURIComponent(a)}&key=${VW}&domain=${encodeURIComponent(VW_DOMAIN)}`;
    const t = await fetchText(u, 2);
    if (!t) { gErr++; return; }
    let j = null; try { j = JSON.parse(t); } catch (e) { }
    const st = j && j.response && j.response.status;
    if (st === 'OK') { const p = j.response.result.point; geo[a] = [Math.round(+p.x * 1e6) / 1e6, Math.round(+p.y * 1e6) / 1e6]; gOk++; }
    else if (st === 'NOT_FOUND') { geo[a] = 0; gFail++; }
    else { gErr++; if (gShown++ < 3) log('GEO', st, t.replace(/\s+/g, ' ').slice(0, 200)); }
  });
}
log('geo ok', gOk, 'notfound', gFail, 'err', gErr);

/* ── 3-2. 브이월드가 안 닿을 때(해외 서버) → 오픈스트리트맵(Nominatim)으로 동 중심 · 단지 이름 찾기
 *  · 정책대로 1초에 1번 · 한 번 찾은 건 geo.json 에 저장 · 한 번에 NOM_MAX 개까지만 */
const NOM_MAX = +(process.env.NOM_MAX || 1500);
const NOM_UA = 'NaengteolChef-realestate/1.0 (+https://github.com/hooparkhoo-wq/naengtul_drrk)';
const vwDown = !VW || (gOk === 0 && gErr > 0);
const dKey = (lawd, umd) => `d:${lawd}:${umd}`;
const nKey = c => `n:${c.lawd}|${c.type}|${c.umd}|${c.jibun}`;
const dist = (a, b) => Math.hypot((a[0] - b[0]) * 88, (a[1] - b[1]) * 111);   // km(대충)
let nOk = 0, nMiss = 0, nErr = 0, nCalls = 0;
async function nom(q) {
  if (nCalls >= NOM_MAX || nErr > 15 || Date.now() - T0 > BUDGET + 20 * 60e3) return undefined;
  nCalls++;
  await sleep(1100);
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=kr&accept-language=ko&q=${encodeURIComponent(q)}`, { headers: { 'User-Agent': NOM_UA, 'Accept-Language': 'ko' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) { nErr++; if (nErr < 4) log('NOM HTTP', r.status); return undefined; }
    const j = await r.json();
    if (!j[0]) return null;
    return [Math.round(+j[0].lon * 1e6) / 1e6, Math.round(+j[0].lat * 1e6) / 1e6];
  } catch (e) { nErr++; if (nErr < 4) log('NOM ERR', String(e).slice(0, 80)); return undefined; }
}
{
  /* 동 중심 (서울 전체 400여 개 · 한 번만) */
  const dongs = new Map();
  for (const c of C.values()) if (c.umd && !(dKey(c.lawd, c.umd) in geo)) dongs.set(dKey(c.lawd, c.umd), c);
  for (const [k, c] of dongs) {
    const g = await nom(`${c.umd}, ${GU[c.lawd]}, 서울특별시`);
    if (g === undefined) break;
    geo[k] = g && g[1] > 37.4 && g[1] < 37.72 && g[0] > 126.76 && g[0] < 127.19 ? g : 0;
  }
  /* 단지 이름으로 (브이월드가 안 될 때만) */
  if (vwDown) {
    const list = [...C.values()].filter(c => c.type !== 'sg' && c.name && !geo[addrOf(c)] && !(nKey(c) in geo) && geo[dKey(c.lawd, c.umd)])
      .sort((a, b) => b.tr.length - a.tr.length);   // 거래 많은 곳부터
    for (const c of list) {
      const g = await nom(`${c.name}, ${c.umd}, ${GU[c.lawd]}, 서울특별시`);
      if (g === undefined) break;
      const ctr = geo[dKey(c.lawd, c.umd)];
      if (g && dist(g, ctr) < 2.5) { geo[nKey(c)] = g; nOk++; } else { geo[nKey(c)] = 0; nMiss++; }
    }
  }
  log('nominatim', { vwDown, calls: nCalls, ok: nOk, miss: nMiss, err: nErr, dongs: Object.keys(geo).filter(k => k.startsWith('d:') && geo[k]).length });
}
wr('geo.json', geo);
const geoOf = c => geo[addrOf(c)] || geo[nKey(c)] || null;

/* ── 4. 결과 파일 ── */
const hid = k => { let h = 0x811c9dc5; for (const ch of k) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const sum = { ts: Math.floor(Date.now() / 1000), months: TRADE_MONTHS, gu: {}, ser: {} };
const serAll = {};
const IDX = [];   // 검색용: [id, 구코드, 종류, 이름, 동, 지번]   // type → ym → [평당가]
const pp = t => t[3] / Math.max(1, t[1]) * 3.3058;
for (const lawd of gus) {
  const list = [...C.values()].filter(c => c.lawd === lawd);
  /* 동 중심(그 동의 좌표 평균) → 상가·좌표 못 찾은 곳에 씀 */
  const dc = {};
  for (const c of list) { const g = geoOf(c); if (g) { const d = dc[c.umd] = dc[c.umd] || [0, 0, 0]; d[0] += g[0]; d[1] += g[1]; d[2]++; } }
  for (const c of list) { const g = geo[dKey(lawd, c.umd)]; if (!dc[c.umd] && g) dc[c.umd] = [g[0], g[1], 1]; }   // 좌표 하나도 없는 동은 동 중심
  let gx = 0, gy = 0, gn = 0;
  for (const d of Object.values(dc)) { gx += d[0]; gy += d[1]; gn += d[2]; }
  const pins = [], det = {};
  const byType = {};
  const gser = {};
  list.sort((a, b) => (a.type + a.name).localeCompare(b.type + b.name));
  const used = new Set();
  for (const c of list) {
    c.tr.sort((a, b) => a[0] - b[0]);
    const last = c.tr[c.tr.length - 1];
    let g = geoOf(c), approx = 0;
    if (!g && dc[c.umd]) {
      const d = dc[c.umd];
      /* 같은 동 안에서 살짝 흩어 놓기(핀 겹침 방지) */
      const h = [...(c.jibun + c.name)].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7);
      g = [Math.round((d[0] / d[2] + ((h % 200) - 100) * 0.00002) * 1e6) / 1e6, Math.round((d[1] / d[2] + (((h >> 8) % 200) - 100) * 0.00002) * 1e6) / 1e6]; approx = 1;
    }
    if (!g) continue;
    let id = hid(keyOf(lawd, c.type, c.umd, c.jibun, c.type === 'sg' ? c.name : ''));
    while (used.has(id)) id += 'x';
    used.add(id);
    /* 같은 평형의 직전 거래 대비 등락 */
    let prev = 0;
    for (let k = c.tr.length - 2; k >= 0; k--) if (Math.abs(c.tr[k][1] - last[1]) < 3) { prev = c.tr[k][3]; break; }
    const rent = {};
    for (const [a, x] of Object.entries(c.rent)) rent[a] = [x[1] ? Math.round(x[0] / x[1]) : 0, x[4] ? Math.round(x[2] / x[4]) : 0, x[4] ? Math.round(x[3] / x[4]) : 0, x[1] + x[4]];
    /* 같은 평형의 전세 보증금 평균(만원) */
    let jeon = 0; { let bd = 99; for (const [a, x] of Object.entries(rent)) { const d = Math.abs(+a - last[1]); if (d < bd && x[0] > 0) { bd = d; jeon = x[0]; } } if (bd > 8) jeon = 0; }
    pins.push([id, c.type, c.name, c.umd, g[0], g[1], last[3], last[0], last[1], prev, c.tr.length, approx, jeon, c.by || 0]);
    IDX.push([id, lawd, c.type, c.name, c.umd, c.jibun]);
    det[id] = { j: c.jibun, by: c.by, tr: c.tr, rent };
    (byType[c.type] = byType[c.type] || []).push(pp(last));   // 평당가(만원)
    for (const t of c.tr) { const ym = String(t[0]).slice(0, 6); const S = serAll[c.type] = serAll[c.type] || {}; (S[ym] = S[ym] || []).push(pp(t)); const G = (gser[c.type] = gser[c.type] || {}); (G[ym] = G[ym] || []).push(pp(t)); }
  }
  sum.gu[lawd] = { n: GU[lawd], c: gn ? [Math.round(gx / gn * 1e5) / 1e5, Math.round(gy / gn * 1e5) / 1e5] : null, cnt: pins.length, ty: Object.fromEntries(Object.entries(byType).map(([t, a]) => {
    /* 최근 3달 vs 그 전 3달 평당가 중간값 변화(%) */
    const G = gser[t] || {}; const ks = Object.keys(G).sort(); const a3 = ks.slice(-3).flatMap(k => G[k]), b3 = ks.slice(-6, -3).flatMap(k => G[k]);
    const chg = a3.length && b3.length ? Math.round((median(a3) / median(b3) - 1) * 1000) / 10 : 0;
    return [t, [a.length, Math.round(median(a)), chg]];
  })) };
  /* 구별 월별 평당가(매매 · 전세) → 차트 */
  const toSer = O => Object.fromEntries(Object.entries(O || {}).map(([t, S]) => [t, Object.keys(S).sort().map(ym => [+ym, Math.round(median(S[ym])), S[ym].length])]));
  sum.gu[lawd].s = toSer(gser); sum.gu[lawd].j = toSer(gserJ[lawd]);
  wr(`re/g/${lawd}.json`, { ts: sum.ts, f: ['id', 'type', 'name', 'dong', 'lng', 'lat', 'price', 'date', 'area', 'prev', 'n', 'approx', 'jeon', 'by'], p: pins });
  wr(`re/d/${lawd}.json`, det);
}
sum.serJ = {};
for (const [t, S] of Object.entries(serJAll)) sum.serJ[t] = Object.keys(S).sort().map(ym => [+ym, Math.round(median(S[ym])), S[ym].length]);
for (const [t, S] of Object.entries(serAll)) sum.ser[t] = Object.keys(S).sort().map(ym => [+ym, Math.round(median(S[ym])), S[ym].length]);
wr('re/sum.json', sum);
wr('re/idx.json', IDX);
log('done', Object.values(sum.gu).reduce((s, g) => s + g.cnt, 0), 'pins');
if (!fetched && !reused) process.exit(1);
