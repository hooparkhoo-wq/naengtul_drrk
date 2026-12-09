/* ── v177 다같이 채우기 (키 · 요금 없이 앱 안에서) ──
   링크를 붙여 넣었는데 글에 레시피가 적혀 있지 않으면(영상 말 · 화면으로만 나오는 레시피 등):
   ① 「✍️ 직접 채우기」: 제목 · 재료를 미리 짐작해 채운 쉬운 입력칸이 열려요. 비슷한 앱 레시피가 있으면 초안으로 불러올 수도 있어요.
   ② 한 사람이 채우면 공용 보관함(links, src 'user')에 올라가서, 같은 링크를 넣는 모든 사용자가 바로 받아요.
   ③ 「🙋 다같이 채우기」 목록: 레시피를 기다리는 링크가 모두에게 보여요. 아무나 영상을 보고 채워 주면 부탁한 사람 앱에 자동으로 들어가요. */
const LF_STOP=new Set(['레시피','요리','만들기','만드는','방법','초간단','간단','자취','자취요리','집밥','꿀팁','브이로그','vlog','shorts','쇼츠','먹방','황금레시피','백종원','편스토랑','반찬','밥도둑','다이어트','완성','초스피드','존맛','jmt','강추','인생']);
/* 메뉴 이름 짐작: 해시태그 · 괄호 · 이모지 · 채널 꼬리표를 걷어 내고 음식 이름 같은 조각을 골라요 */
function lfName(t){const s=String(t||'').split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!/^https?:/.test(x))[0]||'';
  let c=s.replace(/#[^\s#]+/g,' ').replace(/[\[(【<「『][^\])】>」』]*[\])】>」』]/g,' ').replace(/[^\p{L}\p{N}\s&·,|/~!-]/gu,' ');
  const parts=c.split(/[|/~!·,]| - /).map(x=>x.replace(/\s+/g,' ').trim()).filter(x=>/[가-힣]/.test(x));
  const food=/(찌개|국|탕|전골|볶음|조림|구이|찜|무침|전|덮밥|볶음밥|비빔|김밥|파스타|카레|라면|면|국수|우동|샐러드|샌드위치|토스트|스테이크|떡볶이|덮|죽|리조또|그라탕|수프|빵|케이크|쿠키|오믈렛|오므라이스|말이|장|절임|튀김|까스|커틀릿|피자|버거|롤|볼|밥)$/;
  const clean=x=>(/[가-힣]/.test(x)?x.replace(/[A-Za-z]+/g,' ').replace(/\s+/g,' '):x).split(' ').filter(w=>w&&!/^\d+(분|초|개|인분|가지|만원|원)$/.test(w)&&!LF_STOP.has(w.toLowerCase())&&!/(레시피|만들기|만드는법)$/.test(w)).join(' ').trim();
  const C=parts.map(clean).filter(x=>x.length>=2);
  let best=C.find(x=>x.split(' ').some(w=>food.test(w)))||C.filter(x=>x.length<=20).sort((a,b)=>b.length-a.length)[0]||C[0]||'';
  {const w=best.split(' '),k=w.findIndex(x=>food.test(x));if(k>=0)best=w.slice(Math.max(0,k-2),k+1).join(' ')}
  return best.slice(0,30)}
/* 재료 짐작: 앱이 아는 재료 이름이 글 · 제목에 나오면 */
function lfIngs(t){const s=String(t||'');if(!s)return [];const out=[];
  for(const x of allIngs()){if(out.length>=14)break;if(x.length<2||BASIC.includes(x))continue;if(s.includes(x)&&!out.some(o=>o.includes(x)||x.includes(o)))out.push(x)}
  return out}
/* 비슷한 앱 레시피(조리 순서가 있는 것) */
function lfSimilar(name){const n=String(name||'').replace(/\s+/g,'');if(n.length<2)return null;let best=null,sc=0;
  for(const r of ALL()){if(!r||!r.steps||!r.steps.length||IGR.includes(r))continue;const rn=String(r.name||'').replace(/\s+/g,'');if(rn.length<2)continue;
    let s=0;if(rn===n)s=100;else if(n.includes(rn))s=50+rn.length;else if(rn.includes(n))s=40+n.length;else{const tail=n.slice(-3);if(tail.length>=2&&rn.endsWith(tail))s=10+tail.length}
    if(s>sc){sc=s;best=r}}
  return sc>=12?best:null}
async function lfTitle(u){const v=(String(u).match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/)([\w-]{11})/)||[])[1];if(!v)return '';
  try{const r=await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v='+v)}&format=json`);if(r.ok){const j=await r.json();return String(j.title||'')}}catch(e){}return ''}
const LF_SIM=new Map();
async function lfForm(u,host){if(!host)return;const p=clFind(u);const cap=p&&p.cap&&p.cap!==u&&p.cap!=='x'?p.cap:'';const title=await lfTitle(u);
  const txt=[title,cap].filter(Boolean).join('\n');const name=lfName(title||cap),ings=lfIngs(txt),sim=lfSimilar(name);if(sim)LF_SIM.set(u,sim);
  host.innerHTML=`<div class="lf-form" data-lfu="${esc(u)}">
    <p class="t-caption">글 · 영상에 나온 대로 적어 주세요. 한 번 채우면 같은 링크를 넣는 <b>모든 사용자</b>가 바로 받아요.</p>
    <a class="chip" href="${esc(u)}" target="_blank" rel="noopener">▶ 원래 글 · 영상 열어 보기 ↗</a>
    ${sim?`<button type="button" class="chip" data-lfsim="${esc(u)}">📖 비슷한 앱 레시피 「${esc(sim.name)}」로 초안 채우기</button>`:''}
    <label>메뉴 이름<input type="text" data-lf="name" maxlength="40" value="${esc(name)}" placeholder="예) 순두부찌개"></label>
    <label>필수 재료 <span class="t-caption">(쉼표로 구분 · 소금 · 간장 같은 기본양념은 빼도 돼요)</span><input type="text" data-lf="req" maxlength="300" value="${esc(ings.join(', '))}" placeholder="예) 순두부, 돼지고기, 대파, 계란"></label>
    <label>조리 순서 <span class="t-caption">(한 줄에 한 단계)</span><textarea data-lf="steps" rows="5" maxlength="1500" placeholder="예)&#10;냄비에 기름을 두르고 고기를 볶아요.&#10;고춧가루를 넣고 물을 부어 끓여요.&#10;순두부와 대파를 넣고 5분 더 끓여요."></textarea></label>
    <label class="lf-time">걸리는 시간<input type="number" data-lf="time" min="1" max="240" value="20"> 분</label>
    <button type="button" class="chat-send" data-lfsave="${esc(u)}">레시피로 저장하고 모두와 나누기</button>
    <p class="t-caption" data-lfmsg></p></div>`}
async function lfSave(u,form){const g=k=>(form.querySelector(`[data-lf="${k}"]`)||{}).value||'';const msg=form.querySelector('[data-lfmsg]');
  const req=g('req').split(/[,，、\n]/).map(x=>x.trim()).filter(Boolean),steps=g('steps').split(/\n/).map(x=>x.replace(/^\s*(\d+[.)]|[-*•·]|step\s*\d+[:.]?)\s*/i,'').trim()).filter(x=>x.length>=2);
  const time=Math.min(240,Math.max(1,parseInt(g('time'))||20)),name=g('name').trim();
  const bad=!name?'메뉴 이름을 적어 주세요.':!req.length?'재료를 하나 이상 적어 주세요.':!steps.length?'조리 순서를 한 줄 이상 적어 주세요.':'';
  if(bad){msg.textContent=bad;msg.dataset.ok='0';return}
  let rx;try{rx=socRx({name,time,diff:steps.length>6?'중':'하',tools:[],req,opt:[],tags:time<=15?['quick']:[],point:'',steps,tip:''})}catch(e){msg.textContent=errText(e)||'저장할 수 없어요.';msg.dataset.ok='0';return}
  const p=clEnsure(u);if(!p){msg.textContent='글을 만들 수 없어요.';return}const nr=socApplyRx(p.id,rx);playSfx('success');
  let shared=false;try{const be=await backend();if(be&&be.linkSet){await be.linkSet(lsLid(u),{k:clKey(u),url:u,rx:JSON.stringify(rx),name:rx.name,src:'user'});shared=true;be.askDel&&be.askDel(lsLid(u)).catch(()=>{})}}catch(e){}
  lsMineSave(lsMine().filter(x=>x.u!==u));
  document.querySelectorAll('#igQMsg .ls-ask,#igQMsg .cl-box').forEach(x=>x.remove());form.outerHTML=`<p class="lf-done">✓ <b>${esc(nr?nr.name:rx.name)}</b> 레시피로 저장했어요${shared?' · 같은 링크를 넣는 모든 사용자도 이제 바로 받아요':''}. 고마워요!</p>`;igRender();lfPaint()}
document.addEventListener('click',e=>{
  const o=e.target.closest('[data-lfopen]');if(o){const u=o.dataset.lfopen,h=o.parentElement.querySelector('[data-lfhost]')||o.nextElementSibling;o.hidden=true;playSfx('tap');lfForm(u,h);return}
  const s=e.target.closest('[data-lfsim]');if(s){const r=LF_SIM.get(s.dataset.lfsim),f=s.closest('.lf-form');if(!r||!f)return;
    const q=k=>f.querySelector(`[data-lf="${k}"]`);if(!q('name').value.trim())q('name').value=r.name;q('req').value=[...new Set([...q('req').value.split(/[,，]/).map(x=>x.trim()).filter(Boolean),...r.req.map(x=>x.split('|')[0])])].join(', ');
    q('steps').value=r.steps.join('\n');q('time').value=r.time||20;s.textContent='📖 초안을 채웠어요 — 영상과 다른 부분만 고쳐 주세요';s.disabled=true;playSfx('tap');return}
  const v=e.target.closest('[data-lfsave]');if(v){lfSave(v.dataset.lfsave,v.closest('.lf-form'));return}});
/* 못 읽음 안내에 「직접 채우기」 */
{const _ofF=clOffer;clOffer=function(u,p,why){_ofF.apply(this,arguments);const m=$('#igQMsg');if(!m)return;
  m.insertAdjacentHTML('beforeend',`<span class="lf-box"><br><button type="button" class="chip lf-go" data-lfopen="${esc(u)}">✍️ 영상 · 글 보고 직접 채우기 (1분)</button><span data-lfhost></span></span>`)}}
/* ── 🙋 다같이 채우기 목록 ── */
let LF_ASKS=[],LF_UN=null;
function lfLabel(a){const c=String(a.cap||'').split(/\r?\n/).map(x=>x.trim()).find(x=>x&&!/^https?:/.test(x));if(c)return c.replace(/#[^\s#]+/g,'').trim().slice(0,40)||c.slice(0,40);
  const u=String(a.url||'');return /youtu/.test(u)?'유튜브 영상':/instagram/.test(u)?'인스타 게시물':u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0]}
function lfPaint(){const box=$('#lfHelp');if(!box)return;const L=LF_ASKS.filter(a=>/^https?:\/\//.test(a.url||'')&&!(clFind(a.url)||{}).rx);
  box.hidden=!L.length;const s=box.querySelector('summary');if(s)s.innerHTML=`🙋 다같이 채우기 <span class="t-caption">레시피를 기다리는 글 ${L.length}개</span>`;
  const list=box.querySelector('.lf-list');if(!list||list.contains(document.activeElement)||list.querySelector('.lf-form'))return;
  list.innerHTML=L.slice(0,15).map(a=>`<li><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(lfLabel(a))} ↗</a> <button type="button" class="chip" data-lfopen="${esc(a.url)}">✍️ 채우기</button><div data-lfhost></div></li>`).join('')}
async function lfWatch(){if(LF_UN)return;let be=null;try{be=await backend()}catch(e){return}if(!be||!be.askWatch)return;
  try{LF_UN=be.askWatch(L=>{LF_ASKS=L||[];lfPaint()},()=>{LF_UN=null})}catch(e){}}
{const q=$('#igQuick');if(q&&!$('#lfHelp'))q.insertAdjacentHTML('beforeend',`<details class="lf-help" id="lfHelp" hidden><summary>🙋 다같이 채우기</summary>
  <p class="t-caption">글에 레시피가 안 적혀 있어서 자동으로 못 읽은 링크예요. 영상을 보고 채워 주면 부탁한 사람과 모든 사용자에게 레시피가 들어가요.</p><ul class="lf-list"></ul></details>`);
  setTimeout(lfWatch,3000);setInterval(lfWatch,20000)}
