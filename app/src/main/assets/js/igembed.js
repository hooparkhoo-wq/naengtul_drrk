/* ── v127 인스타 계정을 주소만 붙여 넣어도 바로 연결 ──
   https://www.instagram.com/계정?hvrq=… · ?igsh=… 같은 공유 주소나 @계정만 붙여 넣으면,
   인스타의 공개 「프로필 퍼가기(embed)」 화면을 읽기 도우미(r.jina.ai)로 읽어 최근 게시물(사진 · 캡션)을 가져와요.
   RSS.app 피드를 따로 만들 필요가 없어요. 이 계정은 자동 확인 때마다 같은 방법으로 새 글을 받아요.
   (비공개 계정은 읽을 수 없어요. 이미 RSS 피드로 연결된 계정은 그대로 둬요.) */
const IGE=h=>`https://www.instagram.com/${h}/embed/`;
const igIsEmbed=u=>/^https:\/\/www\.instagram\.com\/[\w.]{1,30}\/embed\/?$/i.test(String(u||''));
const IGE_AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function igShortcode(id){try{let n=BigInt(id),s='';while(n>0n){s=IGE_AB[Number(n%64n)]+s;n/=64n}return s}catch(e){return ''}}
function igMediaTs(id){try{return Number(BigInt(id)>>23n)+1314220021721}catch(e){return 0}}
/* 캡션은 한 줄로 붙어 와서, 1. 2. · • 앞에서 줄을 다시 나눠요 */
const igEmbCap=c=>String(c||'').replace(/\\([\[\]()*_#])/g,'$1').replace(/\s+(?=(?:\d{1,2}[.)]|[•▪·]\s*)\s*[가-힣A-Za-z(]|\d{1,2}\.\s\d)/g,'\n').replace(/\s+(?=(재료|양념|소스|만드는\s*법|레시피|순서)\s*[:：])/g,'\n').trim();
/* v130: 한 게시물에 레시피가 여러 개면(1. 2. … 가 다시 1.부터, 또는 • 목록이 「완성/끝」 뒤에 새로 시작) 레시피마다 따로 나눠요.
   레시피 이름은 순서 바로 앞의 짧은 구절(이모지 앞)에서 찾아요: 「…짱 좋을 듯! 명란 감자 베이글 🥔🥯 1.」 → 명란 감자 베이글 */
const IGE_EMO=/^[^\p{L}\p{N}]+$/u,IGE_END=/[.!?~…]$|(다|요|당|용|음|함|죠|듯|ㅋ|ㅎ|ㅠ|하고|하니|해서|는데|지만|니까|라서)[!.~…]*$/;
const IGE_VKI=/(먹기|하기|넣기|주기|두기|놓기|보기|치기|섞기|굽기|볶기|썰기|담기|얹기|뿌리기|바르기|만들기)$/;
const igTitleClean=t=>String(t||'').replace(/[\u{1D400}-\u{1D7FF}]+/gu,' ').replace(/[<>\[\]【】〈〉《》「」『』()]/g,' ').replace(/\b[A-Za-z][A-Za-z'’]*\b/g,' ')
  .replace(/[^\p{L}\p{N}\s&+·-]/gu,' ').replace(/\s+(만드는\s*(방법|법)|레시피|만들기|황금\s*레시피|추천(\s*\d+\s*가지)?|기록|모음)\s*$/,'').replace(/^(만드는\s*법|레시피)\s+/,'').replace(/(\s*의)?\s*조합\s*$/,'').replace(/\s+/g,' ').trim();
/* v142: 레시피 이름 후보는 음식 낱말이 들어 있어야 해요 (「꼭 해라 나자신아」·「장에」 같은 말이 이름이 되지 않게) */
const IGE_DISHW=/(샌디치|샌드위치|토스트|샐러드|파스타|덮밥|볶음밥|볶음|조림|구이|무침|찌개|국|탕|전골|김밥|카레|베이글|버거|피자|수프|스프|그라탕|리조또|오믈렛|라면|국수|면|밥|죽|찜|튀김|까스|커틀릿|스테이크|롤|쌈|떡볶이|부침개|전|빵|케이크|쿠키|스콘|타르트|소스|드레싱|다대기|장아찌|피클|김치|생채|나물|무스|푸딩|라떼|에이드|스무디|치아바타|포카치아|크로와상|브리오슈|바게트|오픈\s*토스트|부리또|타코|또띠아|만두|볼|플레이트|도시락|주먹밥|유부초밥|초밥|솥밥|비빔밥|잠봉뵈르)$/;
function igTitleFood(t){const W=String(t||'').split(/\s+/).filter(Boolean);if(!W.length||W.length>7)return false;if(W.some(w=>/(를|을|이랑|에게|하면|리면|으면|면서|완성|끝|주기|주세요)$/.test(w)))return false;const last=W[W.length-1];
  return W.length<=6&&(IGE_DISHW.test(last)||W.some(w=>/^[가-힣]{2,10}$/.test(w)&&IG_KNOWN_EXACT(w)))}
function igEmbWalk(chunk){const W=String(chunk||'').split(/\s+/);let i=W.length-1;const T=[];
  for(;i>=0&&T.length<5;i--){const w=W[i];if(!/[가-힣]/.test(w)&&T.length)break;if(IGE_END.test(w)||IGE_VKI.test(w)||(T.length&&/(본|해서|어서|넣고|만든|사온|에서|으로)$/.test(w)))break;T.unshift(w)}return igTitleClean(T.join(' '))}
function igEmbTitle(pre){pre=String(pre||'');const C0=pre.split(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u2B50\u2728\u25AB\u25AA\u25FD\u25FE\uFE0F\u200D…]+/u).map(x=>x.trim()).filter(x=>/[가-힣]/.test(x));
  const cand=[];const b0=pre.match(/[\[<【〈《「]\s*([^\]>】〉》」]{2,50})[\]>】〉》」][^\p{L}\p{N}]*$/u);if(b0)cand.push(igTitleClean(b0[1]));
  if(C0.length)cand.push(igEmbWalk(C0[C0.length-1]));
  {const last=C0.length?C0[C0.length-1]:'';const m=[...last.matchAll(/([가-힣]+(?:\s[가-힣]+){0,4})(?:은|는)\s/g)].map(x=>x[1].split(/\s+/));
    for(const W of m.reverse()){let k=W.length;while(k>0&&!/(에서|온|운|은|는|한|든|본|던)$/.test(W[k-1]))k--;const t=igTitleClean(W.slice(k).join(' '));if(t)cand.push(t)}}
  {/* '후다닥 무생채 해 먹었습니다' → 무생채 */const last=C0.length?C0[C0.length-1]:'';const W=last.split(/\s+/).map(w=>w.replace(/[^가-힣]/g,''));for(let i=W.length-1;i>=Math.max(0,W.length-4);i--)if(W[i]&&IGE_DISHW.test(W[i])&&W[i].length>=2){cand.push(W[i]);break}}
  {const f=igTitleClean(igEmbFirst(pre));if(f)cand.push(f)}
  for(let j=C0.length-2;j>=Math.max(0,C0.length-3);j--)cand.push(igEmbWalk(C0[j]));
  const ok=cand.find(t=>t&&t.length>=2&&t.length<=30&&igTitleFood(t));if(ok)return ok;
  {const f=igTitleClean(igEmbFirst(pre));if(f&&igTitleFood(f))return f}
  const t0=igEmbTitle0(pre);return t0&&igTitleFood(t0)?t0:''}
function igEmbTitle0(pre){pre=String(pre||'');
  /* ① 「< 닭곰탕 만드는 방법 >」 · 「[돼지고기 간장구이 덮밥 Recipe]」처럼 괄호로 묶은 제목 */
  const b=pre.match(/[\[<【〈《「]\s*([^\]>】〉》」]{2,50})[\]>】〉》」][^\p{L}\p{N}]*$/u);if(b){const t=igTitleClean(b[1]);if(t.length>=2&&t.length<=30)return t}
  /* ② 이모지로 끊어진 마지막 조각: 「…얹어먹기 🧄마늘다대기🧄」 → 마늘다대기 */
  const C=pre.split(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u2B50\u2728\u25AB\u25AA\u25FD\u25FE\uFE0F\u200D]+/u).map(x=>x.trim()).filter(x=>/[가-힣]/.test(x));const last=C.length?C[C.length-1]:'';
  const W=last.split(/\s+/);let i=W.length-1;const T=[];
  for(;i>=0&&T.length<5;i--){const w=W[i];if(!/[가-힣]/.test(w)&&T.length)break;if(IGE_END.test(w)||IGE_VKI.test(w))break;T.unshift(w)}
  const t=igTitleClean(T.join(' '));return t.length>=2&&t.length<=30?t:''}
/* v141: 「3. …넣어주기 4.1시간 이상 끓여주면」처럼 번호 뒤 띄어쓰기 없이 숫자가 붙으면 4번 단계가 3번에 붙어 버려요.
   바로 앞 번호가 3이고, 그 뒤(다음 레시피의 1. 전까지)에 「4. 한글」이 따로 없을 때만 「4. 1시간」으로 떼요(「2.5큰술」 같은 양은 그대로). */
function igEmbSeqFix(s){s=String(s||'');return s.replace(/(^|\s)(\d{1,2})\.(?=\d)/g,(m,sp,n,off)=>{n=+n;if(n<2)return m;
  const L=[...s.slice(0,off).matchAll(/(^|\s)(\d{1,2})[.)]\s?(?=[가-힣])/g)].pop();if(!L||+L[2]!==n-1)return m;
  const after=s.slice(off+m.length),nx=after.search(/(^|\s)1[.)]\s?[가-힣]/),seg=nx>=0?after.slice(0,nx):after;
  if(new RegExp('(^|\\s)'+n+'[.)]\\s?[가-힣]').test(seg))return m;return sp+n+'. '})}
function igEmbTrimTail(b){b=String(b||'');const M=[...b.matchAll(/(^|\s)\d{1,2}[.)]\s?(?=[가-힣])|•/g)];if(!M.length)return b;const at=M[M.length-1].index,tail=b.slice(at);
  const re=/([!?~]+|\.(?!\d)|(?:요|다|기|끝|완성)(?=\s))\s+/g;let m;while((m=re.exec(tail))){if(m.index<8)continue;const rest=tail.slice(m.index+m[0].length);if(rest.length>=40)return b.slice(0,at)+tail.slice(0,m.index+m[1].length);break}return b}
/* 번호 모양 맞추기: ⑴ ① ❶ (1) STEP1 → 1. · ▫️ ▪️ ◾ → • */
function igEmbNorm(c){return igEmbSeqFix(igEmbNorm0(String(c||'').replace(/(\s*[•·]\s*){2,}/g,'… ')))}/* v142: '다음 장에•••'처럼 점 여러 개는 말줄임표예요(목록 시작 아님) */
function igEmbNorm0(c){const n=(ch,base)=>' '+(ch.codePointAt(0)-base+1)+'. ';return String(c||'')
  .replace(/[\u2474-\u2487]/g,ch=>n(ch,0x2474)).replace(/[\u2460-\u2473]/g,ch=>n(ch,0x2460)).replace(/[\u2776-\u277F]/g,ch=>n(ch,0x2776)).replace(/[\u278A-\u2793]/g,ch=>n(ch,0x278A)).replace(/[\u2780-\u2789]/g,ch=>n(ch,0x2780))
  .replace(/(^|\s)\((\d{1,2})\)\s*(?=[가-힣])/g,'$1$2. ').replace(/(^|\s)(?:step|STEP|Step)\s*(\d{1,2})\s*[:.)]?\s*/g,'$1$2. ')
  .replace(/[\u25AB\u25AA\u25FD\u25FE\u25E6\u2023\u2043]\uFE0F?/g,' • ')}
function igEmbSplit(raw){const s=String(raw||'').replace(/\s+/g,' ');const st=[];let m;
  const re1=/(^|\s)1[.)]\s?(?=[가-힣A-Za-z(])/g;while((m=re1.exec(s)))st.push(m.index+m[1].length);
  const B=[...s.matchAll(/•/g)].map(x=>x.index);B.forEach((b,k)=>{if(k===0){if(!st.some(x=>Math.abs(x-b)<3))st.push(b);return}const gap=s.slice(B[k-1],b);
    const e=gap.search(/(완성|끝)[!.~ ]/);if(e>=0&&gap.length-e>14)st.push(b)});
  const S=[...new Set(st)].sort((a,b)=>a-b);if(S.length<2)return null;
  const out=[];S.forEach((a,k)=>{const pre=s.slice(k?S[k-1]:0,a),t=igEmbTitle(pre);const nx=S[k+1];let end=s.length;
    if(nx!==undefined){const nt=igEmbTitle(s.slice(a,nx));if(nt){const j=s.lastIndexOf(nt.split(' ')[0],nx);if(j>a)end=j}else end=nx}
    let body=s.slice(a,end).trim();{const lastN=Math.max(body.search(/\s\d{1,2}[.)]\s?[가-힣]/)>=0?[...body.matchAll(/(^|\s)\d{1,2}[.)]\s?(?=[가-힣])|•/g)].pop().index:0,0);const tail=body.slice(lastN),m=tail.match(/(완성|끝)[!.~]*/);if(m)body=body.slice(0,lastN+m.index+m[0].length)}
    let head=t;if(!head){const d=typeof socDishPhr==='function'?socDishPhr(pre).pop():'';head=d||pre.replace(/[^\p{L}\p{N}\s]/gu,' ').trim().split(/\s+/).slice(-8).join(' ')}out.push({t:head,body})});
  return out.filter(x=>x.body.length>=15)}
/* • 목록은 1. 2. … 번호로 바꿔요 */
function igEmbNum(b){if(!/^\s*•/.test(b))return b;let n=0;return b.replace(/\s*•\s*/g,()=>`\n${++n}. `).trim()}
function igEmbFirst(raw){const c=String(raw||'').split(/\p{Extended_Pictographic}/u)[0].trim();return c.length>=4&&c.length<=30?c:''}
/* v134: 여러 레시피가 든 게시물은 슬라이드(캐러셀) 사진을 받아 레시피마다 다른 사진을 붙여요. 게시물마다 한 번 받아 2일 동안 기억해요. */
const IGC_K='fridge-chef-ig-car';let IGC_Q=new Set();
function igCarAll(){return igJ(IGC_K,{})||{}}
function igCarGet(sc,n){const c=igCarAll()[sc];if(!c||!Array.isArray(c.u)||!c.u.length){IGC_Q.add(sc);return null}if(Date.now()-(c.t||0)>2*864e5)IGC_Q.add(sc);
  const L=c.u,out=[];for(let k=0;k<n;k++){const i=n<=1?0:Math.min(L.length-1,Math.round(k*(L.length-1)/(n-1)));out.push(L[i])}
  /* 사진이 레시피보다 적으면 겹치지 않게 앞에서부터 하나씩 */if(L.length<n)for(let k=0;k<n;k++)out[k]=L[k]||'';return out}
async function igCarFetch(sc){const r=await fetch('https://r.jina.ai/https://www.instagram.com/p/'+sc+'/',{headers:{'X-Return-Format':'html'}});if(!r.ok)throw new Error('HTTP '+r.status);
  let t=await r.text();const i=t.search(/carousel_media\\*":\s*\[/);if(i<0)return [];t=t.slice(i,i+400000).replace(/\\u0025/g,'%').replace(/\\u0026/g,'&').replace(/\\\//g,'/').replace(/\\"/g,'"');
  const j=t.indexOf('"code":"');if(j>=0&&t.slice(j+8,j+8+sc.length)!==sc)return [];/* 다른 글의 슬라이드면 안 써요 */
  const end=(()=>{const a=t.indexOf('[');let d=0,q=false;for(let k=a;k<t.length;k++){const ch=t[k];if(q){if(ch==='\\'){k++;continue}if(ch==='"')q=false;continue}if(ch==='"')q=true;else if(ch==='[')d++;else if(ch===']'){d--;if(!d)return k}}return Math.min(t.length,200000)})();
  const seg=t.slice(0,end),U=[],seen=new Set();for(const m of seg.matchAll(/"display_uri":"(https:[^"]+)"/g)){const u=m[1].replace(/\\\\/g,'');const k=u.split('?')[0];if(seen.has(k))continue;seen.add(k);U.push(u)}return U}
let IGC_RUN=false;async function igCarRun(){if(IGC_RUN||!IGC_Q.size)return;IGC_RUN=true;let ch=0;
  try{for(const sc of [...IGC_Q].slice(0,4)){IGC_Q.delete(sc);let U=[];try{U=await igCarFetch(sc)}catch(e){}const C=igCarAll();C[sc]={u:U.slice(0,20),t:Date.now()};
      const ks=Object.keys(C);if(ks.length>60)ks.sort((a,b)=>C[a].t-C[b].t).slice(0,ks.length-60).forEach(k=>delete C[k]);igW(IGC_K,C);if(!U.length)continue;
      const url='https://www.instagram.com/p/'+sc+'/',P=igPosts();
      const S=P.filter(p=>p.url===url&&/\n만드는 법\n/.test(p.cap||'')).sort((a,b)=>(b.ts||0)-(a.ts||0));const car=igCarGet(sc,S.length)||[];
      S.forEach((p,k)=>{const u=car[k];if(u&&p.img!==u){p.img=u;ch++;if(p.saved){const m=MY.findIndex(x=>x.id===p.saved);if(m>=0){MY[m]={...MY[m],img:u};ALLING=null}}}});
      if(ch){igW(IGK.p,P);saveMy()}}}finally{IGC_RUN=false}
  if(ch){IG_POOLSIG='';igPool();igRender();typeof render==='function'&&render();setTimeout(()=>{try{igThumbRun()}catch(e){}},800)}if(IGC_Q.size)setTimeout(igCarRun,3000)}
/* v160: 「🧑‍🍳 요리 이름 🛒 재료 준비 * 김 3봉지 * 물 800ml 양념) * 고춧가루 1.5T …」처럼 한 줄로 이어진 재료 목록을
   줄마다 나눠요. 이름은 '재료' 머리말 바로 앞 구절(요리사 이모지 뒤)을 써요. 이 모양을 쓰는 계정은 모두 같이 고쳐져요. */
const IGE_ING_H=/🛒|재료\s*준비|[\[<【]\s*재료\s*[\]>】]|재료\s*[:：)）]|(?:^|\s)재료(?=\s*[*•▪-]\s)/u;
function igEmbHeadTitle(pre){const s=String(pre||'');const k=s.search(IGE_ING_H);if(k<=0)return '';
  let h=s.slice(0,k);const c=h.split(/🧑🏻‍🍳|👩🏻‍🍳|👨🏻‍🍳|🧑‍🍳|👩‍🍳|👨‍🍳|🧑🏼‍🍳|👩🏼‍🍳|📌|✔️|✅|[.!?]\s/u);h=c[c.length-1];
  h=(h.split(/\p{Extended_Pictographic}/u).map(x=>x.trim()).filter(Boolean).pop()||'');h=igTitleClean(h).replace(/(^|\s)(초간단|간단|초스피드|꿀맛|존맛|황금)(?=\s)/g,' ').replace(/\s{2,}/g,' ').trim().replace(/[:：]$/,'');
  if(h.length<2||h.length>30||IGE_END.test(h)||h.split(/\s+/).length>6)return '';return h}
function igEmbIngLines(pre){const s=String(pre||'');const k=s.search(IGE_ING_H);if(k<0||!/[*•▪]\s|\s-\s/.test(s.slice(k)))return s;
  let b=s.slice(k).replace(/^\s*(🛒\s*)?(재료\s*준비|[\[<【]\s*재료\s*[\]>】]|재료\s*[:：)）]?)\s*/u,'');
  b=b.replace(/(🧑🏻‍🍳|👩🏻‍🍳|👨🏻‍🍳|🧑‍🍳|👩‍🍳|👨‍🍳)\s*(만드는\s*법|조리\s*(순서|방법)|레시피)?\s*$/u,'');
  b=b.replace(/\s*(양념장|양념|소스|드레싱|토핑|반죽|육수|고명|기타|선택|밑간)\s*[)）:：]\s*(?=[*•▪-]\s)/g,'\n$1\n').replace(/\s*[*•▪]\s+|\s+-\s+/g,'\n').replace(/\p{Extended_Pictographic}/gu,' ');
  return s.slice(0,k)+'\n재료\n'+b.split('\n').map(x=>x.trim()).filter(Boolean).join('\n')}
function igEmbedParse(t){const out=[],seen=new Set();const re=/\[!\[Image \d+:\s?([\s\S]*?)\]\((https:\/\/[^)\s]*(?:cdninstagram\.com|fbcdn\.net)[^)\s]*)\)\]\(/g;let m;
  while((m=re.exec(t))){const cap=m[1].trim(),img=m[2];if(/profile picture/i.test(cap))continue;
    let id='';const k=(img.match(/ig_cache_key=([^&]+)/)||[])[1];if(k){try{id=atob(decodeURIComponent(k).split('.')[0])}catch(e){}}
    const sc=/^\d{10,25}$/.test(id)?igShortcode(id):'',url=sc?`https://www.instagram.com/p/${sc}/`:'';const key=url||img.split('?')[0];if(seen.has(key))continue;seen.add(key);
    const capN=igEmbNorm(cap);if(/#(광고|제품제공|협찬|ad)\b/i.test(cap)&&!/\d\.\s?[가-힣]/.test(capN))continue;/* 광고·협찬 글은 건너뛰어요 */
    const ts=sc?igMediaTs(id):0,parts=igEmbSplit(capN);
    if(parts&&parts.length>=2){const car=sc?igCarGet(sc,parts.length):null;parts.forEach((x,k)=>out.push({id:key+'#'+k,url,cap:igEmbCap(x.t+'\n만드는 법\n'+igEmbNum(x.body)),img:(car&&car[k])||img,ts:ts?ts-k:0}));continue}
    /* v142: 마지막 단계 뒤에 이어지는 다른 이야기(다른 메뉴 소개·협찬 글)는 잘라요 */
    const one=capN.replace(/\s+/g,' '),k1=one.search(/(^|\s)1[.)]\s?(?=[가-힣A-Za-z(])|•/),tt=(k1>0?(igEmbHeadTitle(one.slice(0,k1))||igEmbTitle(one.slice(0,k1))):'')||igTitleClean(igEmbFirst(cap));
    out.push({id:key,url,cap:igEmbCap((tt?tt+'\n':'')+(k1>0?igEmbIngLines(one.slice(0,k1))+'\n조리 순서\n'+igEmbNum(igEmbTrimTail(one.slice(k1).trim())):capN)),img,ts})}
  return out}
{const _igF2=igFetch;igFetch=async function(url,log){const u=String(url||'');if(!igIsEmbed(u))return _igF2.apply(this,arguments);const L=log||[];
  for(const h of [{'X-No-Cache':'true'},{}]){try{const r=await fetch('https://r.jina.ai/'+u,{headers:h,cache:'no-store'});if(r.ok){const t=await r.text();if(/Markdown Content/i.test(t)&&/cdninstagram|fbcdn/i.test(t)){L.push(['읽기 도우미',true]);return t}
        if(/utm_campaign=invalid|profile may have been removed|link to this profile may be broken/i.test(t))throw new Error('이 계정은 인스타에서 외부 표시를 꺼 둬서 자동으로 읽을 수 없어요');if(/Login|로그인/i.test(t)&&!/cdninstagram/i.test(t))throw new Error('비공개 계정이거나 인스타가 막았어요');if(/Markdown Content:\s*Instagram\s*$/i.test(t.trim())||(/Markdown Content/i.test(t)&&!/\[!\[Image/.test(t)))throw new Error('인스타가 이 계정 게시물을 바깥에 보여 주지 않아요')}}catch(e){L.push(['읽기 도우미',false,igErr(e)])}}
  const err=new Error(L.map(x=>x[2]).filter(Boolean).pop()||'인스타 계정을 읽지 못했어요');err.log=L;throw err}}
{const _igP=igParse;igParse=function(txt){const t=String(txt||'');if(/Markdown Content/i.test(t)&&/\[!\[Image \d+:/.test(t)&&/instagram\.com\/[\w.]+\/embed/i.test(t))return igEmbedParse(t);return _igP.apply(this,arguments)}}

async function igEmbedFollow(h){const go=$('#igGo');igMsg(`<span class="spin"></span> <b>@${esc(h)}</b> 계정의 최근 글을 읽는 중…`,1);go&&(go.disabled=true);
  try{let A=igAccts();const o=A.find(a=>a.h===h);if(!o&&A.length>=IG_MAXA)throw new Error(`계정은 ${IG_MAXA}개까지 팔로우할 수 있어요`);
    const f=IGE(h),items=igParse(await igFetch(f));if(!items.length)throw new Error('공개 게시물이 없어요');
    A=igAccts();const o2=A.find(a=>a.h===h);if(o2){if(!o2.feed||igIsEmbed(o2.feed))o2.feed=f;o2.err=''}else A.push({h,feed:f,ok:0,err:''});igW(IGK.a,A);
    const add=igMerge(h,items,!(o2&&o2.ok),'feed');igW(IGK.a,igAccts().map(a=>a.h===h?{...a,ok:Date.now(),err:''}:a));IG_PEND='';
    const rc=igPosts().filter(p=>p.a===h&&igRecipe(p).r).length;$('#igPaste').value='';
    igMsg(o?`✓ <b>@${esc(h)}</b>은(는) 이미 팔로우 중이에요. 방금 다시 확인했어요 · 새 글 ${add.length}개 · 레시피 모두 <b>${rc}개</b>`:rc?`✓ <b>@${esc(h)}</b> 연결 완료! 최근 글 ${items.length}개에서 레시피 <b>${rc}개</b>를 가져왔어요. 앞으로 새 글은 자동으로 확인해요.`:`✓ <b>@${esc(h)}</b> 연결 완료! 인스타가 보여 주는 최근 글 ${items.length}개를 가져왔는데, 모두 광고·일상 글이라 재료·만드는 법이 있는 레시피가 없어요. 글은 아래 「레시피가 아닌 글」에서 볼 수 있고, 새 레시피 글이 올라오면 자동으로 들어와요. 예전 레시피 글은 인스타가 보여 주지 않아서, 원하는 글의 캡션을 복사해 붙여 넣으면 바로 가져와요.`,1);
    if(add.length)igAfter(add,'test');else{playSfx('success');igRender()}return true}
  catch(e){if(/바깥에 보여 주지/.test(String(e&&e.message||''))){igMsg(`✗ <b>@${esc(h)}</b> 계정은 인스타가 바깥에 게시물을 보여 주지 않아서 자동으로 가져올 수 없어요. 비공개 계정이거나, 계정 주인이 「게시물 퍼가기 허용」을 꺼 둔 경우예요 (인스타 공식 퍼가기 화면이 비어 있어요). 마음에 드는 게시물의 캡션을 복사해 붙여 넣으면 그 글은 바로 가져올 수 있어요.`);playSfx('error');return false}igMsg(`✗ <b>@${esc(h)}</b> 계정을 읽지 못했어요 (${esc(igErr(e))}). 비공개 계정이 아닌지 확인하고 잠시 뒤 다시 해 주세요. 마음에 드는 게시물 캡션을 복사해 붙여 넣으면 그 글은 바로 가져올 수 있어요.`);playSfx('error');return false}
  finally{go&&(go.disabled=false)}}
{const _smE=igSmart;igSmart=async function(raw){const t=String(raw||'').trim(),urls=t.match(/https?:\/\/[^\s<>"']+/g)||[],rest=t.replace(/https?:\/\/[^\s<>"']+/g,'').trim();
  const igu=urls.find(u=>/instagram\.com|instagr\.am/i.test(u)),other=urls.find(u=>!/instagram\.com|instagr\.am/i.test(u));
  /* 네이버 블로그: 블로그 첫 화면 주소 → 블로그 팔로우(새 글 자동) · 글 주소 + 공유 문구 → 그 글 읽기 */
  const nb=urls.map(u=>igNaverBlog(u)).find(Boolean);const recipeish=/(재료|\d+\s*[.)]\s*[가-힣]|만드는\s*법|넣고|끓|볶|큰술|컵\b)/.test(rest);
  if(nb&&!nb.no&&!igu){await igBlogFollow(nb.id,(rest.split(/\n/).map(l=>l.split('|').pop().trim()).filter(l=>l&&!/네이버 블로그|블로그를 소개/.test(l))[0]||'').slice(0,20));return}
  if(nb&&nb.no&&!recipeish&&typeof socBlog==='function'){await socBlog(`https://m.blog.naver.com/${nb.id}/${nb.no}`);return}
  const post=igu&&/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/[\w-]{5,}/i.test(igu);
  const st=igu&&igu.match(/instagram\.com\/stories\/([\w.]{1,30})/i);
  let h='';if(igu&&!post&&!other&&(rest.length<20||!recipeish))h=st?st[1].toLowerCase():igHandle(igu);else if(!urls.length&&/^@?[\w.]{2,30}$/.test(t)&&/[a-z_]/i.test(t))h=igHandle(t);
  if(h&&!IG_NOT_HANDLE.test(h)){await igEmbedFollow(h);return}
  return _smE.apply(this,arguments)}}
/* 피드 없이 팔로우만 해 둔 인스타 계정은 이 방법으로 연결해요 */
(function(){const A=igAccts();let ch=false;for(const a of A)if(!a.feed&&/^[\w.]{1,30}$/.test(a.h)&&!/^(yt_|blog|me$|feed)/i.test(a.h)&&!IG_NOT_HANDLE.test(a.h)){a.feed=IGE(a.h);a.err='';ch=true}
  if(ch){igW(IGK.a,A);setTimeout(()=>{try{igCheck('auto')}catch(e){}},2500)}})();

/* v130: 예전에 통째로 가져온 「여러 레시피 묶음」 글은 지우고 다시 받아서 레시피마다 나눠요(내 레시피로 저장한 글은 그대로) */
(function(){try{if(localStorage.getItem('fridge-chef-ige-split'))return;const A=igAccts().filter(a=>igIsEmbed(a.feed)).map(a=>a.h);if(!A.length){localStorage.setItem('fridge-chef-ige-split','1');return}
  const P=igPosts(),keep=P.filter(p=>!(A.includes(p.a)&&!p.saved&&!p.rx&&!/#\d+$/.test(p.id)&&igEmbSplit(p.cap)));
  if(keep.length!==P.length){igW(IGK.p,keep);IG_POOLSIG='';igPool()}localStorage.setItem('fridge-chef-ige-split','1');setTimeout(()=>{try{igCheck('auto')}catch(e){}},1800)}catch(e){}})();
/* v130: 인스타 사진이 안 뜨면(주소 만료) 원문 게시물에서 새 사진을 다시 찾아요 */
let IGE_FIX=0;{const _re=rpImgErr;rpImgErr=function(im){const left=(im.dataset.alt||'').split('|').filter(Boolean).length;_re.apply(this,arguments);if(left)return;
  const f=im.closest('[data-rid]'),rid=f&&f.dataset.rid;if(!rid)return;const P=igPosts();const p=P.find(x=>x.saved===rid||(typeof igCardR==='function'&&(igCardR(x)||{}).id===rid));
  if(!p||!/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\//i.test(p.url||''))return;const A=igAccts().find(a=>a.h===p.a);
  if(A&&igIsEmbed(A.feed)){const k='fridge-chef-ige-imgfix',last=+(localStorage.getItem(k)||0);if(Date.now()-last<15*60e3)return;try{localStorage.setItem(k,String(Date.now()))}catch(e){}clearTimeout(IGE_FIX);IGE_FIX=setTimeout(()=>{try{igCheck('auto')}catch(e){}},1500);return}/* 15분에 한 번만 */
  const o=P.find(x=>x.id===p.id);if(!o||!o.img)return;{const F=igJ('fridge-chef-ig-imgfix2',{})||{};if(Date.now()-(F[o.id]||0)<6*3600e3)return;F[o.id]=Date.now();igW('fridge-chef-ig-imgfix2',F)}o.img='';igW(IGK.p,P);try{const t=igJ(IG_CV2,{})||{};delete t[o.id];igW(IG_CV2,t)}catch(e){}
  clearTimeout(IGE_FIX);IGE_FIX=setTimeout(()=>{try{igCoverFind()}catch(e){}},1500)}}

/* v130: 퍼가기로 가져온 글은 번호 줄을 모두 조리 순서로 읽어요(말투가 자유로워 「꾸워놓기」처럼 낯선 말도 순서로) */
/* 「리코타 + 피스타치오 크림 + 꿀 넣고」처럼 +로 이은 말은 재료예요 */
function igEmbPlus(steps){const out=[];for(const st of steps){if(!st.includes('+'))continue;const P=st.split('+').map(x=>x.trim());
  P.forEach((x,i)=>{const W=x.replace(/\([^)]*\)/g,'').split(/\s+/).filter(Boolean);const ok=v=>/^[가-힣]{2,8}$/.test(v)&&!/(한|른|진|운|은|에|서|고|며|면|게|히|던|아|어|기|다|요)$/.test(v);let w;
    if(i===0){const v=W[W.length-1];w=v&&ok(v)?[v]:[]}else if(i===P.length-1){const v=W[0];w=v&&ok(v)?[v]:[]}else w=W.filter(ok).slice(0,1);if(!w.length)return;
    let n=w.join('');if(!igKnown(n))n=n.replace(/(을|를|이랑|랑|과|와|에|도|만|은|는|이|가)$/,'');/* v141: 무화과의 '과'를 조사로 떼지 않게 */n=ingClean(n)||'';if(n.length>=2&&n.length<=10&&!BASIC.includes(n)&&!out.includes(n)&&!/(약간|쬐끔|조금|듬뿍|살짝|조곰|쪼끔)/.test(n))out.push(n)})}return out}
const IG_EXTRA_NOT=/(덮밥|볶음|구이|조림|찌개|국|탕|무침|샐러드|샌디치|샌드위치|토스트|파스타|카레|김밥|레시피)$/;
const IG_KNOWN_EXACT=w=>{try{igKnown('');return (typeof IG_KNOWN!=='undefined'&&IG_KNOWN&&IG_KNOWN.has(w))||(typeof IG_EXTRA!=='undefined'&&IG_EXTRA.has(w))}catch(e){return false}};
const igEmbAcct=h=>igAccts().some(a=>a.h===h&&igIsEmbed(a.feed));
{const _spE=socParse;socParse=function(p){const o=_spE.apply(this,arguments);try{if(!o||!p||!igEmbAcct(p.a))return o;
  const NT=[];const N=String(p.cap||'').split(/\r?\n/).map(l=>l.trim()).map(l=>(l.match(/^\d{1,2}\s*[.)]\s*(.+)$/)||[])[1]).filter(Boolean).map(x=>{/* v153: ⭐·💡·※ 뒤 덧붙임 말은 단계에서 떼어 팁으로 */const m=x.split(/\s*(?:⭐\uFE0F?|🌟|💡|※|❗\uFE0F?|✔\uFE0F?)\s*/u);if(m.length>1)NT.push(...m.slice(1).map(t=>t.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]+/gu,' ').replace(/\s+/g,' ').trim()).filter(t=>t.length>=4));return m[0]}).map(x=>x.replace(/\s*[→>]\s*나중에.*$/,'').replace(/\s*[◆◇❖♦]\uFE0F?\s*/g,' · ').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]+/gu,' ').replace(/^\s*·\s*/,'').replace(/\s+/g,' ').trim()).filter(x=>x.length>=4).slice(0,15);
  if(N.length<2)return o;const PL=igEmbPlus(N);
  for(const x of [o.draft,o.r])if(x){if(NT.length)x.tip=[x.tip,...NT].filter(Boolean).join(' · ').slice(0,300);if(!Array.isArray(x.steps)||x.steps.length<=N.length||NT.length){x.steps=N.map(typeof socStepFix==='function'?socStepFix:(y=>y));typeof socAddStepIngs==='function'&&socAddStepIngs(x)}
    const have=new Set([...(x.req||[]),...(x.opt||[])].flatMap(g=>String(g).split('|')));x.req=[...(x.req||[]),...PL.filter(n=>!have.has(n)&&![...have].some(h=>h.length>=2&&(h.endsWith(n)||n.endsWith(h))))].slice(0,30);
    typeof socAddStepIngs==='function'&&socAddStepIngs(x);
    {/* v141: 제목에 들어 있는 주재료(돼지고기 간장구이 덮밥 → 돼지고기)도 재료로 */const hv=new Set((x.req||[]).flatMap(g=>String(g).split('|')));const TW=String(x.name||'').split(/\s+/);const T=TW.filter((w,i)=>!/^(없는|없이|빼고|대신|노)/.test(TW[i+1]||'')&&/^[가-힣]{2,6}$/.test(w)&&!IG_EXTRA_NOT.test(w)&&IG_KNOWN_EXACT(w)&&!hv.has(w)&&![...hv].some(h=>h.endsWith(w)||w.endsWith(h))).slice(0,2);if(T.length)x.req=[...T,...(x.req||[])].slice(0,30)}
    {const L=(x.req||[]).map(g=>String(g));x.req=L.filter(g=>!L.some(a=>a!==g&&g.startsWith(a)&&L.includes(g.slice(a.length))))}/* v141: '만들어둔 명란감자'처럼 재료 두 개를 붙인 중간 결과물은 빼요 */
    {/* v151 스스로 정리: 철자 맞추기 · 뭉뚱그린 낱말(치즈 · 스프레드) 빼기 · '생략 가능/나중에/취향껏' 문장에만 나오는 재료는 '있으면 좋음'으로 */
     const AL={'모쩌렐라':'모짜렐라','모쩌렐라치즈':'모짜렐라','모짜렐라치즈':'모짜렐라','샤워도우':'사워도우','크로와상':'크루아상','또띠야':'또띠아','피넛버터':'땅콩버터'};
     const CH=/(모짜렐라|부라타|브리|그라나파다노|마스카포네|리코타|크림치즈|체다|파마산|고르곤졸라|페타|에멘탈|고다)/;
     let L=(x.req||[]).map(g=>AL[g]||g).filter((g,i,a)=>a.indexOf(g)===i);
     {const occ=[...(x.steps||[]).join(' ').matchAll(/([가-힣]{2,6})?\s?치즈/g)];if(occ.length&&occ.every(m=>m[1]&&CH.test(m[1]))){L=L.filter(g=>g!=='치즈');for(const m of occ){const k=m[1].match(CH)[1];if(!L.some(g=>g.includes(k)))L.push(k==='체다'||k==='브리'?k+'치즈':k)}}}L=L.filter(g=>!/^(스프레드|소스|토핑|재료|크림)$/.test(g));
     const OPTW=/(생략|없으면|넣어도|취향|나중에|대신|선택)/,S=(x.steps||[]).map(String),mv=[];
     L=L.filter(g=>{const hit=S.filter(t=>t.includes(g));if(hit.length&&hit.every(t=>OPTW.test(t)&&t.indexOf(g)>t.search(OPTW)-25)){mv.push(g);return false}return true});
     x.req=L;if(mv.length)x.opt=[...(x.opt||[]),...mv.filter(g=>!(x.opt||[]).includes(g))]}}
  if(!o.r&&o.draft&&o.draft.req&&o.draft.req.length){try{o.r=norm({...o.draft,id:'my-ig-'+igHash(p.id)},0)}catch(e){}}
  /* 요리 글이 맞는지 확인: 「1. 2.」로 쓴 일기 · 소품 소개는 레시피로 안 넣어요 */
  if(o.r&&!igLooksRecipe(o.r))o.r=null}catch(e){}return o}}
const IGE_COOK=/(꾸워|꾸어|적셔|적시|볶|끓|굽|구워|구운|삶|섞|썰|넣|버무|재우|재워|데치|데쳐|튀기|튀겨|졸이|졸여|부치|부쳐|익히|익혀|익을|올리|올려|뿌리|뿌려|바르|발라|담그|담가|절이|절여|무치|무쳐|다지|다져|찌고|쪄|헹구|헹궈|불리|불려|풀어|녹이|녹여|갈아|채썰|손질|간을|양념|반죽|저어|비비|비벼|찧|으깨|부어|붓고|우려|데우|데워|식혀|오븐|에어프라이어|전자레인지|팬에|냄비|약불|중불|센불|물기|소스|드레싱)/;
const IGE_DO=/(기|요|다|함|음|세요|줘|끝|완성|여|어|아|고|서|면)[.!~)\s]*$/,IGE_AMT=/\d+(\.\d+)?\s*(g|kg|ml|l|T|t|큰술|작은술|컵|개|알|쪽|분|시간|장|줌|대|모|스푼|숟가락|cc)(?![a-z])/i;
function igLooksRecipe(r){if((r.steps||[]).filter(x=>/\s:\s|：/.test(x)).length>=2)return false;/* v142: '1.소세지 : 오뗄…' 같은 추천 목록은 레시피가 아니에요 */
  const S=r.steps||[],st=S.filter(x=>IGE_COOK.test(x)).length,dn=S.filter(x=>IGE_DO.test(x)&&!/\s:\s/.test(x)).length,
  known=(r.req||[]).filter(g=>String(g).split('|').some(x=>typeof igKnown==='function'&&igKnown(x))).length,amt=S.some(x=>IGE_AMT.test(x));
  let plus=0;try{plus=igEmbPlus(S).length}catch(e){}/* v140: '버터 + 초콜릿 + 체리'처럼 재료를 +로 이어 쓴 글도 레시피로 */
  return st>=2&&dn>=2&&(amt||known>=2||st>=3||plus>=2)}
/* v132: 사진 주소가 길어서 빠졌던 글은 한 번 다시 받아 사진을 채워요 · 소셜 탭을 열 때 1분 넘게 확인 안 했으면 바로 새 글 확인 */
(function(){try{if(localStorage.getItem('fridge-chef-ige-img2'))return;localStorage.setItem('fridge-chef-ige-img2','1');
  try{const t=igJ(IG_CV2,{})||{};for(const p of igPosts())if(!p.img)delete t[p.id];igW(IG_CV2,t)}catch(e){}
  setTimeout(()=>{try{igCheck('auto')}catch(e){}try{igCoverFind()}catch(e){}},2200)}catch(e){}})();
{const _goS=go;go=function(t){const r=_goS.apply(this,arguments);try{if(t==='insta'&&igAccts().some(a=>igHttps(a.feed))&&Date.now()-(igSet().last||0)>60e3)setTimeout(()=>igCheck('auto'),300)}catch(e){}return r}}
document.addEventListener('visibilitychange',()=>{try{if(!document.hidden&&typeof TAB!=='undefined'&&TAB==='insta'&&Date.now()-(igSet().last||0)>60e3)igCheck('auto')}catch(e){}});

{const _igCk=igCheck;igCheck=async function(){const r=await _igCk.apply(this,arguments);setTimeout(()=>{try{igCarRun()}catch(e){}},500);return r}}
setTimeout(()=>{try{for(const p of igPosts())if(/\n만드는 법\n/.test(p.cap||'')){const m=String(p.url||'').match(/\/p\/([\w-]+)\//);if(m&&!igCarAll()[m[1]])IGC_Q.add(m[1])}igCarRun()}catch(e){}},3000);

/* v134: 내 레시피에 같은 레시피가 여러 개 생긴 것 정리 + 다시 생기지 않게 */
const igSig=r=>String((r&&r.steps||[]).join('')).replace(/[^가-힣a-z0-9]/gi,'').slice(0,160);
function igMyDedupe(){const P=igPosts(),linked=new Set(P.map(p=>p.saved).filter(Boolean)),splitSrc=new Set(P.filter(p=>/\n만드는 법\n/.test(p.cap||'')).map(p=>p.url));
  const seen=new Map(),drop=new Set(),to=new Map();
  for(const m of MY){if(!m||!m.src||!/instagram\.com|instagr\.am|youtu|blog\.naver|tistory/i.test(m.src))continue;
    /* 여러 레시피 묶음 글을 예전에 통째로 저장한 것(지금은 레시피마다 나뉨) */if(splitSrc.has(m.src)&&!linked.has(m.id)&&/^my-ig-/.test(m.id)){drop.add(m.id);continue}
    const k1=m.src+'|'+String(m.name||'').replace(/\s+/g,''),k2=m.src+'|'+igSig(m);const keep=seen.get(k1)||(igSig(m).length>=20?seen.get(k2):null);
    if(keep&&keep!==m.id){drop.add(m.id);to.set(m.id,keep);for(const p of P)if(p.saved===m.id)p.saved=keep;continue}seen.set(k1,m.id);if(igSig(m).length>=20)seen.set(k2,m.id)}
  if(!drop.size)return 0;MY=MY.filter(m=>!drop.has(m.id));saveMy();ALLING=null;igW(IGK.p,P);try{let f=false;for(const id of drop)if(FAV.has(id)){FAV.delete(id);if(to.get(id))FAV.add(to.get(id));f=true}if(f)saveFav()}catch(e){}return drop.size}/* v140: 지운 중복의 즐겨찾기는 남긴 쪽으로 옮겨요 */
{const _sv=igSave;igSave=function(p,quiet){try{const o=igRecipe(p),r=o&&o.r;if(r&&p&&p.url){const ex=MY.find(m=>m.src===p.url&&(String(m.name||'').replace(/\s+/g,'')===String(r.name||'').replace(/\s+/g,'')||(igSig(m).length>=20&&igSig(m)===igSig(r))));
    if(ex&&ex.id!==r.id){igPatch(p.id,{saved:ex.id,seen:true});if(!quiet)toast(`'${ex.name}'은(는) 이미 내 레시피에 있어요`);return true}}}catch(e){}return _sv.apply(this,arguments)}}
try{if(igMyDedupe()){IG_POOLSIG='';igPool();setTimeout(()=>{try{igRender();render()}catch(e){}},50)}}catch(e){}

/* ── v136 네이버 블로그 팔로우: 블로그 RSS(rss.blog.naver.com/아이디.xml)로 새 글을 확인하고, 새 글은 본문을 끝까지 읽어서 레시피로 만들어요 ── */
function igNaverBlog(u){u=String(u||'');let m=u.match(/^https?:\/\/(?:m\.)?blog\.naver\.com\/([A-Za-z0-9_-]{3,40})\/?(\d{6,})?(?:[/?#]|$)/i);
  if(m&&!/^(PostView|PostList|prologue|BlogHome|section|SympathyHistoryList)/i.test(m[1]))return {id:m[1],no:m[2]||''};
  m=u.match(/blog\.naver\.com\/(?:PostList|PostView|BlogHome)\.n[a-z]*\?[^#]*blogId=([\w-]+)/i);if(m){const n=(u.match(/logNo=(\d+)/)||[])[1]||'';return {id:m[1],no:n}}
  m=u.match(/rss\.blog\.naver\.com\/([\w-]+)\.xml/i);return m?{id:m[1],no:''}:null}
const igBlogH=id=>'blog_'+igHash('naver/'+id).slice(0,10);
async function igBlogFollow(id,name){const go=$('#igGo');const h=igBlogH(id),f=`https://rss.blog.naver.com/${id}.xml`;igMsg(`<span class="spin"></span> 블로그 <b>${esc(name||id)}</b>의 글을 확인하는 중… (본문을 읽느라 30초쯤 걸려요)`,1);go&&(go.disabled=true);
  try{let A=igAccts();const o=A.find(a=>a.h===h);if(!o&&A.length>=IG_MAXA)throw new Error(`계정은 ${IG_MAXA}개까지 팔로우할 수 있어요`);
    const M=igJ(SOC_BLOGS,{})||{};if(name||!M[h]){M[h]=name||M[h]||id;igW(SOC_BLOGS,M)}
    const items=igParse(await igFetch(f));if(!items.length)throw new Error('공개된 글이 없어요');
    A=igAccts();const o2=A.find(a=>a.h===h);if(o2){o2.feed=f;o2.err=''}else A.push({h,feed:f,ok:0,err:'',home:`https://m.blog.naver.com/${id}`});igW(IGK.a,A);
    const add=igMerge(h,items,!(o2&&o2.ok),'feed');igW(IGK.a,igAccts().map(a=>a.h===h?{...a,ok:Date.now(),err:''}:a));
    const rc=igPosts().filter(p=>p.a===h&&igRecipe(p).r).length;$('#igPaste').value='';
    igMsg(`✓ 블로그 <b>${esc(M[h]||id)}</b> ${o?'다시 확인했어요':'팔로우 완료'}! 최근 글 ${items.length}개에서 레시피 <b>${rc}개</b>를 가져왔어요. 새 글은 자동으로 확인해요.${rc?'':' (요리 글이 아니면 넣지 않아요)'}`,1);
    if(add.length)igAfter(add,'test');else{playSfx('success');igRender()}}
  catch(e){igMsg(`✗ 블로그를 읽지 못했어요 (${esc(igErr(e))}). 비공개 블로그가 아닌지 확인해 주세요. 글 하나만 가져오려면 그 글 주소를 붙여 넣어도 돼요.`);playSfx('error')}finally{go&&(go.disabled=false)}}
const IGB_FULL='fridge-chef-blog-full';
{const _igF3=igFetch;igFetch=async function(url,log){const u=String(url||''),m=u.match(/^https:\/\/rss\.blog\.naver\.com\/([\w-]+)\.xml$/i);if(!m)return _igF3.apply(this,arguments);
  let xml='';for(const h of [{'X-Return-Format':'text'},{'X-Return-Format':'text','X-No-Cache':'true'}]){try{const r=await fetch('https://r.jina.ai/'+u,{headers:h});if(r.ok){const t=await r.text();if(/<item[\s>]/i.test(t)){xml=t.slice(t.search(/<\?xml|<rss/i));break}}}catch(e){}}
  if(!xml)xml=await _igF3.apply(this,arguments);
  const x=new DOMParser().parseFromString(xml,'text/xml'),its=[...x.getElementsByTagName('item')].slice(0,15);if(!its.length)throw new Error('블로그 글 목록을 읽지 못했어요');
  const h=igBlogH(m[1]),have=new Set(igPosts().filter(p=>p.a===h).map(p=>p.url)),F=igJ(IGB_FULL,{})||{},out=[];let reads=0;
  for(const n of its){const g=t=>{const e=n.getElementsByTagName(t)[0];return e?e.textContent.trim():''};const link=g('link'),nb=igNaverBlog(link);if(!nb||!nb.no)continue;
    const url=`https://m.blog.naver.com/${nb.id}/${nb.no}`,title=g('title'),ts=Date.parse(g('pubDate'))||0;let cap=title+'\n'+igText(g('description')),img=igPickImg(igHtmlImgs(g('description')));
    if(F[url]){cap=F[url].c;img=F[url].i||img}else if(!have.has(url)&&reads<4&&typeof socBlogRead==='function'){reads++;try{const B=await socBlogRead(url);if(B&&B.text&&B.text.length>=40){cap=((B.title||title)+'\n'+B.text).slice(0,8000);img=B.img||img;F[url]={c:cap,i:img,t:Date.now()}}}catch(e){}}
    out.push({id:'blog:'+url,url,content_text:cap,image:img,date_published:ts?new Date(ts).toISOString():''})}
  const ks=Object.keys(F);if(ks.length>80)ks.sort((a,b)=>F[a].t-F[b].t).slice(0,ks.length-80).forEach(k=>delete F[k]);igW(IGB_FULL,F);
  if(log&&log.push)log.push(['블로그 글 목록',true]);return JSON.stringify({version:'https://jsonfeed.org/version/1',items:out})}}
/* 블로그 팔로우 글은 본문 전체(최대 8000자)로 저장 · 팔로우 목록에서 블로그로 표시 */
{const _mg=igMerge;igMerge=function(h,items){const add=_mg.apply(this,arguments);try{if(typeof socIsBlog==='function'&&socIsBlog(h)){const F=igJ(IGB_FULL,{})||{},P=igPosts();let ch=0;
  for(const p of P)if(p.a===h&&F[p.url]&&!p.full){p.cap=F[p.url].c;p.full=1;if(!p.img&&F[p.url].i)p.img=F[p.url].i;ch++}if(ch){igW(IGK.p,P);IG_POOLSIG=''}}}catch(e){}return add}}
if(typeof waveList==='function'){const _wl=waveList;waveList=function(){const A=igAccts();return _wl.apply(this,arguments).map(x=>{if(typeof socIsBlog==='function'&&socIsBlog(x.h)){const a=A.find(y=>y.h===x.h);return {...x,kind:'블로그',home:(a&&a.home)||x.home||''}}return x})}}
{const _igrB=igRender;igRender=function(){const r=_igrB.apply(this,arguments);try{const A=igAccts();document.querySelectorAll('#igAccts li>a[href*="instagram.com/blog_"]').forEach(a=>{const h=(a.getAttribute('href').match(/instagram\.com\/(blog_[\w]+)/)||[])[1];const o=A.find(x=>x.h===h);a.href=(o&&o.home)||'https://m.blog.naver.com/'})}catch(e){}return r}}
/* v136: 읽는 방법이 좋아졌으니(⑴ ① 번호 · 괄호 제목 · 일기/광고 거르기) 예전에 받은 인스타 글은 한 번 다시 받아요(내 레시피로 저장한 글은 그대로) */
(function(){try{const K='fridge-chef-ige-ver';if(+(localStorage.getItem(K)||0)>=136)return;localStorage.setItem(K,'136');
  const A=igAccts().filter(a=>igIsEmbed(a.feed)).map(a=>a.h);if(!A.length)return;const P=igPosts(),keep=P.filter(p=>!(A.includes(p.a)&&!p.saved&&!p.rx));
  if(keep.length!==P.length){igW(IGK.p,keep);IG_POOLSIG='';igPool()}setTimeout(()=>{try{igCheck('auto')}catch(e){}},2000)}catch(e){}})();
