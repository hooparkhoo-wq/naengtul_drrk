// 냉털 셰프 레시피 정리 로봇 (GitHub Actions에서 10분마다 무료로 돌아요)
// 앱 사용자들이 올린 「정리 부탁」(Firestore asks)을 읽어서, 페이지 글 + 화면 캡처를 GitHub Models(무료 AI)에 보여 주고
// 레시피로 정리해 공용 보관함(Firestore links)에 올려요. 부탁한 사람 앱은 보관함을 보고 자동으로 레시피를 받아요.
// 키 · 비밀번호가 필요 없어요: Firebase는 앱과 같은 공개 설정으로 익명 로그인, AI는 Actions 기본 토큰(models: read)을 써요.
import fs from 'node:fs';
const cfg = fs.readFileSync('app/src/main/assets/firebase-config.js', 'utf8');
const API_KEY = (cfg.match(/apiKey\s*:\s*["']([^"']+)/) || [])[1], PROJECT = (cfg.match(/projectId\s*:\s*["']([^"']+)/) || [])[1];
const GH = process.env.GITHUB_TOKEN, TEST = (process.env.TEST_URL || '').trim(), MAX = 6;
const MODEL = process.env.BOT_MODEL || 'openai/gpt-4o-mini';
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
// 같은 익명 계정을 계속 써요(.bot-auth.json을 Actions 캐시에 보관) → 돌 때마다 새 계정이 생기지 않게
async function signIn() {
  try { const c = JSON.parse(fs.readFileSync('.bot-auth.json', 'utf8'));
    const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(c.rt) });
    const j = await r.json(); if (j.id_token) { fs.writeFileSync('.bot-auth.json', JSON.stringify({ rt: j.refresh_token || c.rt })); return { tok: j.id_token, uid: j.user_id }; } } catch (e) {}
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
  const j = await r.json(); if (!j.idToken) throw new Error('익명 로그인 실패: ' + JSON.stringify(j).slice(0, 200));
  fs.writeFileSync('.bot-auth.json', JSON.stringify({ rt: j.refreshToken })); return { tok: j.idToken, uid: j.localId };
}
const fv = v => typeof v === 'number' ? { integerValue: String(Math.floor(v)) } : { stringValue: String(v) };
const unfv = f => { const o = {}; for (const [k, v] of Object.entries(f || {})) o[k] = v.stringValue ?? (v.integerValue != null ? +v.integerValue : v.doubleValue ?? v.booleanValue ?? null); return o; };
const ytKey = u => (String(u).match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/)([\w-]{11})/) || [])[1];
async function pageText(u) {
  const v = ytKey(u); const target = v ? `https://www.youtube.com/watch?v=${v}&hl=ko&gl=KR&persist_hl=1` : u;
  try { const r = await fetch('https://r.jina.ai/' + target, { headers: { 'X-No-Cache': 'true' } }); if (r.ok) return (await r.text()).slice(0, 14000); } catch (e) {}
  return '';
}
async function shot(u) {
  for (const f of ['pageshot', 'screenshot']) { try { const r = await fetch('https://r.jina.ai/' + u, { headers: { 'X-Return-Format': f } }); if (!r.ok) continue;
    const ct = r.headers.get('content-type') || ''; if (/^image\//.test(ct)) { const b = Buffer.from(await r.arrayBuffer()); if (b.length < 4e6) return `data:${ct.split(';')[0]};base64,${b.toString('base64')}`; continue; }
    const t = await r.text(); const m = t.match(/https:\/\/[^\s"')\]]+\.(?:png|jpe?g|webp)(?:\?[^\s"')\]]*)?/i); if (m) return m[0]; } catch (e) {} }
  return '';
}
const PROMPT = (text, src) => `아래는 (${src}) 요리 글/영상 페이지야. 함께 보낸 화면 캡처도 보고, 요리 앱에 넣을 레시피로 정리해 줘.
영상 페이지면 설명란 · 고정 댓글에 적힌 재료와 순서를 찾아. 레시피가 없으면 {"error":"레시피가 없는 글이에요"} 만 답해.
글에 없는 재료나 단계는 지어내지 마.

---
${text}
---

아래 형식의 JSON 하나로만 답해(설명 없이).
{"name":"메뉴 이름(짧게)","time":조리시간(분, 숫자),"diff":"하|중|상","tools":["pan","pot","micro","air" 중 필요한 것],"req":["필수 재료"],"opt":["있으면 좋은 재료"],"tags":["meal","drink","quick" 중 해당하는 것],"point":"한 줄 포인트(30자 이내)","steps":["조리 순서 한 단계씩"],"tip":"팁(있으면, 70자 이내)"}
규칙: 재료 이름에는 분량을 빼고 분량은 조리 순서 문장 안에 넣어. 소금·설탕·간장·식용유·후추·물은 재료 목록에서 빼. 둘 중 하나면 되는 재료는 "돼지고기|스팸"처럼 | 로 묶어. 조리 순서는 3~10단계, 한두 문장씩 담백하게(말투·이모지·광고 문구 빼고).`;
async function ai(u, cap) {
  const page = await pageText(u), img = await shot(u);
  const text = [cap, page].filter(Boolean).join('\n\n---\n\n').slice(0, 6000) || u;
  const content = [{ type: 'text', text: PROMPT(text, u) }]; if (img) content.push({ type: 'image_url', image_url: { url: img } });
  const call = c => fetch('https://models.github.ai/inference/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${GH}` },
    body: JSON.stringify({ model: MODEL, messages: [{ role: 'user', content: c }], temperature: 0.2, max_tokens: 1800, response_format: { type: 'json_object' } }) });
  const rd = async r => { const t = await r.text(); if (TEST) console.log('[원문]', r.status, r.headers.get('content-type'), t.slice(0, 400)); try { return JSON.parse(t); } catch (e) { return {}; } };
  let r = await call(content), j = await rd(r);
  const empty = x => !(x.choices && x.choices[0] && x.choices[0].message && x.choices[0].message.content);
  if (TEST) console.log('[AI 원답]', r.status, JSON.stringify(j).slice(0, 500));
  if ((!r.ok || empty(j)) && img) { r = await call(content.slice(0, 1)); j = await rd(r); if (TEST) console.log('[그림 없이]', r.status, JSON.stringify(j).slice(0, 500)); } if (!r.ok) throw new Error('AI 오류 ' + r.status + ' ' + JSON.stringify(j).slice(0, 160));
  const out = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
  if (TEST) console.log('[페이지 글', page.length, '자 · 캡처', img ? (img.startsWith('data:') ? '그림 받음' : img) : '없음', ']\n[AI 답]', out.slice(0, 600));
  const m = out.match(/\{[\s\S]*\}/); if (!m) throw new Error('답 형식 오류: ' + out.slice(0, 120)); const o = JSON.parse(m[0]);
  if (o.error) throw new Error(o.error); if (!o.name || !Array.isArray(o.req) || !o.req.length || !Array.isArray(o.steps) || !o.steps.length) throw new Error('재료나 순서를 못 찾음');
  return o;
}
if (TEST) { const o = await ai(TEST, ''); console.log(JSON.stringify(o, null, 1)); process.exit(0); }
const { tok, uid } = await signIn(); const H = { authorization: `Bearer ${tok}`, 'content-type': 'application/json' };
const lr = await fetch(`${FS}/asks?pageSize=30`, { headers: H }); const lj = await lr.json();
if (!lr.ok) { console.log('부탁 목록을 못 읽었어요(규칙 게시 전일 수 있어요):', JSON.stringify(lj).slice(0, 200)); process.exit(0); }
const asks = (lj.documents || []).map(d => ({ id: d.name.split('/').pop(), ...unfv(d.fields) })).sort((a, b) => (a.ts || 0) - (b.ts || 0));
console.log('부탁', asks.length, '개'); let n = 0;
for (const a of asks) {
  if (n >= MAX) break; if (!/^https?:\/\//.test(a.url || '') || ((a.tries || 0) >= 2 && a.fail)) continue; n++;
  const ex = await fetch(`${FS}/links/${a.id}`, { headers: H }).then(r => r.ok ? r.json() : null).catch(() => null);
  if (ex && ex.fields && ex.fields.rx) { await fetch(`${FS}/asks/${a.id}`, { method: 'DELETE', headers: H }); console.log('이미 정리됨', a.url); continue; }
  try {
    const o = await ai(a.url, a.cap || '');
    const doc = { fields: { k: fv(String(a.k || '').slice(0, 200)), url: fv(String(a.url).slice(0, 600)), rx: fv(JSON.stringify(o).slice(0, 8000)), name: fv(String(o.name).slice(0, 40)), src: fv('bot'), uid: fv(uid), ts: fv(Date.now()) } };
    const w = await fetch(`${FS}/links/${a.id}`, { method: 'PATCH', headers: H, body: JSON.stringify(doc) });
    if (!w.ok) throw new Error('보관함 쓰기 실패 ' + w.status + ' ' + (await w.text()).slice(0, 160));
    await fetch(`${FS}/asks/${a.id}`, { method: 'DELETE', headers: H }); console.log('✓', o.name, '←', a.url);
  } catch (e) {
    console.log('✗', a.url, String(e.message || e).slice(0, 160));
    const f = { fields: { k: fv(a.k || ''), url: fv(a.url), cap: fv(String(a.cap || '').slice(0, 3000)), img: fv(String(a.img || '').slice(0, 1500)), uid: fv(a.uid || uid), ts: fv(a.ts || Date.now()), tries: fv((a.tries || 0) + 1), fail: fv(1), err: fv(String(e.message || e).slice(0, 80)) } };
    await fetch(`${FS}/asks/${a.id}`, { method: 'PATCH', headers: H, body: JSON.stringify(f) }).catch(() => {});
  }
  await sleep(4000);
}
