/* ── v178 알아서 채우기 (키 · 요금 · 사람 손 없이) ──
   링크를 붙여 넣었는데 글에 레시피가 적혀 있지 않으면(영상 말 · 화면으로만 나오는 레시피 등)
   영상 제목 · 글에서 메뉴 이름과 재료를 짐작하고, 앱에 있는 같은(비슷한) 메뉴의 조리 순서로 레시피를 자동으로 채워요.
   나중에 진짜 레시피(Claude · 정리 로봇 · 공용 보관함)가 오면 그걸로 바꿔요. 자동으로 채운 레시피는 팁에 「영상과 다를 수 있어요」라고 적어 둬요. */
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
/* 앱에 없는 부위 · 종류 이름은 큰 재료로 바꿔 읽어요(차돌박이 → 소고기) */
const LF_FAM=[[/차돌|우삼겹|채끝|등심|안심|부채살|살치살|갈비살|토시살|양지|사태|불고기감|홍두깨|우둔|큐브스테이크|한우|와규/,'소고기'],[/삼겹|목살|항정|가브리살|앞다리|뒷다리|돼지갈비|대패/,'돼지고기'],[/닭다리|닭가슴|닭봉|닭날개|윙|북채|닭안심|닭껍질/,'닭고기'],
  [/새우|칵테일새우|대하/,'새우'],[/오징어|한치|갑오징어/,'오징어'],[/쭈꾸미|주꾸미|낙지/,'낙지'],[/연어/,'연어'],[/고등어|삼치|갈치|꽁치/,'생선'],[/스파게티|링귀니|펜네|푸실리|파스타/,'파스타면'],[/소면|중면|국수/,'소면'],[/우동/,'우동면'],[/떡국떡|떡볶이떡|가래떡/,'떡']];
function lfIngs(t){const s=String(t||'');if(!s)return [];const out=[];
  {const known=new Set(allIngs());for(const [re,to] of LF_FAM)if(re.test(s)&&known.has(to)&&!out.includes(to))out.push(to)}
  for(const x of allIngs()){if(out.length>=14)break;if(x.length<2||BASIC.includes(x))continue;if(s.includes(x)&&!out.some(o=>o.includes(x)||x.includes(o)))out.push(x)}
  return out}
/* 비슷한 앱 레시피(조리 순서가 있는 것) */
function lfSimilar(name){const n=String(name||'').replace(/\s+/g,'');if(n.length<2)return null;let best=null,sc=0;
  for(const r of ALL()){if(!r||!r.steps||!r.steps.length||IGR.includes(r))continue;const rn=String(r.name||'').replace(/\s+/g,'');if(rn.length<2)continue;
    let s=0;if(rn===n)s=100;else if(n.includes(rn))s=50+rn.length;else if(rn.includes(n))s=40+n.length;else{const tail=n.slice(-3);if(tail.length>=2&&rn.endsWith(tail))s=10+tail.length}
    if(s>sc){sc=s;best=r}}
  return sc>=12?best:null}
const LF_MTH=/(볶음밥|볶음|찌개|국|탕|조림|구이|찜|무침|전|덮밥|비빔|파스타|카레|국수|샐러드|토스트|샌드위치|스테이크|죽|말이)/g;
let LF_TXT='';
const lfMethod=(rn,t)=>{const a=String(rn).match(LF_MTH)||[];return a.some(m=>LF_TXT.includes(m))};
/* 메뉴 이름을 모르면: 제목 · 글에 나온 재료가 가장 많이 겹치는 앱 레시피 */
function lfByIngs(ti){if(!ti||!ti.length)return null;let best=null,sc=0;
  for(const r of ALL()){if(!r||!r.steps||r.steps.length<2||IGR.includes(r))continue;const R2=[...r.req,...(r.opt||[])].flatMap(g=>g.split('|'));
    const hit=ti.filter(x=>R2.some(y=>y===x||y.includes(x)||x.includes(y))).length,main=ti.filter(x=>r.req.some(g=>g.split('|').some(y=>y===x||y.includes(x)||x.includes(y)))).length;if(!main||hit<Math.min(2,ti.length)||hit<2&&!lfMethod(r.name,ti.join(' ')))continue;
    const s=hit*10+main*5-r.req.length*0.1;if(s>sc){sc=s;best=r}}
  return best}
async function lfTitle(u){const v=(String(u).match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/)([\w-]{11})/)||[])[1];if(!v)return '';
  try{const r=await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v='+v)}&format=json`);if(r.ok){const j=await r.json();return String(j.title||'')}}catch(e){}return ''}
const lfJosa=w=>{const c=String(w).charCodeAt(String(w).length-1);return c>=0xAC00&&c<=0xD7A3?((c-0xAC00)%28?'을':'를'):'을(를)'};
const LF_AK='fridge-chef-lf-auto';
const lfAutoIds=()=>igJ(LF_AK,[])||[];
const lfIsAuto=p=>!!p&&lfAutoIds().includes(p.id);
function lfMark(id,on){let L=lfAutoIds().filter(x=>x!==id);if(on)L.push(id);try{localStorage.setItem(LF_AK,JSON.stringify(L.slice(-200)))}catch(e){}}
/* 자동 레시피 만들기: 성공하면 레시피 이름, 못 하면 '' */
async function lfAuto(u){const p0=clFind(u);if(p0&&p0.rx&&!lfIsAuto(p0))return '';if(p0&&!p0.rx&&igRecipe(p0).r)return '';/* v180: 글에서 읽은 레시피(챕터 목차 포함)가 있으면 그걸 둬요 */
  const cap=p0&&p0.cap&&p0.cap!==u&&p0.cap!=='x'?p0.cap:'';const title=await lfTitle(u);const txt=[title,cap].filter(Boolean).join('\n');
  LF_TXT=txt;const name=lfName(title||cap);const ti=lfIngs(txt);let sim=lfSimilar(name),byIng=false;if(!sim){sim=lfByIngs(ti);byIng=true}if(!sim)return '';
  const base=sim.req.slice();for(const x of ti)if(!base.some(g=>g.split('|').some(y=>y===x||y.includes(x)||x.includes(y))))base.push(x);
  const nm=!byIng&&name&&name.length<=24&&name.replace(/\s+/g,'').includes(String(sim.name).replace(/\s+/g,'').slice(-2))?name:sim.name;
  let rx;try{rx=socRx({name:nm,time:sim.time||20,diff:sim.diff||'하',tools:sim.tools||[],req:base.slice(0,14),opt:(sim.opt||[]).slice(0,8),tags:sim.tags||[],point:sim.point||'',steps:sim.steps,tip:'영상 · 글에 레시피가 적혀 있지 않아서 '+(byIng?'나온 재료('+ti.slice(0,3).join(' · ')+')를 보고 ':'')+'앱의 「'+sim.name+'」 레시피로 자동으로 채웠어요. 영상과 다를 수 있어요.'})}catch(e){return ''}
  const p=clEnsure(u);if(!p)return '';socApplyRx(p.id,rx);lfMark(p.id,true);return rx.name}
/* 진짜 레시피가 오면 자동 표시를 지워요 */
{const _ap=socApplyRx;socApplyRx=function(id,rx){const r=_ap.apply(this,arguments);try{lfMark(id,false)}catch(e){}return r}}
/* 못 읽음 안내 → 바로 자동으로 채우기 */
{const _ofF=clOffer;clOffer=function(u,p,why){_ofF.apply(this,arguments);
  lfAuto(u).then(nm=>{const m=$('#igQMsg');if(!m)return;
    if(nm){m.querySelectorAll('.cl-box,.ls-ask,.cl-ask').forEach(x=>x.remove());igMsg(`✓ 글에 레시피가 안 적혀 있어서, 제목을 보고 앱 레시피로 <b>${esc(nm)}</b>${lfJosa(nm)} 자동으로 채웠어요. (영상과 다를 수 있어요)`,1);playSfx('success');igRender()}
    else m.insertAdjacentHTML('beforeend','<span class="lf-none"><br>제목만으로는 어떤 메뉴인지 알 수 없어서 자동으로 채우지 못했어요.</span>')}).catch(()=>{})}}
/* 공용 정리 부탁 안내 문구는 숨겨요(사람이 채우지 않아요) */
{const st=document.createElement('style');st.textContent='#igQMsg .ls-ask{display:none}';document.head.appendChild(st)}
/* 앱을 열 때: 전에 못 읽은 내 링크도 자동으로 채워 두기 */
setTimeout(async()=>{for(const x of (lsMine()||[]).slice(-15)){try{const p=clFind(x.u);if(p&&p.rx)continue;const nm=await lfAuto(x.u);if(nm)igRender()}catch(e){}}},5000);
