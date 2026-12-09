/* ── v188 사진 시스템: 소셜 레시피(인스타 · 유튜브 · 블로그) 사진이 기본 그림으로 떨어지지 않게 ──
   ① 사진 보관함(이 폰의 IndexedDB): 한 번 불러온 사진은 작게(300px) 줄여 글마다 보관해요. 인스타 사진 주소가 시간이 지나 막혀도 보관한 사진으로 보여요.
      (예전엔 localStorage에 최근 40장만 → 이제 수백 장)
   ② 불러오기 순서: 보관한 사진 → 원래 주소(referrer 없이) → 이미지 중계 2곳(wsrv · photon) → 그래도 안 되면 그때만 기본 그림.
   ③ 사진 고치기: 기본 그림으로 떨어진 글 · 사진 주소가 없는 글 · 만료된 인스타 사진(oe=)은 한 글씩 다시 찾아요.
      유튜브는 영상 썸네일, 인스타는 게시물 임베드의 대표 사진, 블로그는 본문을 다시 읽어 음식 사진, 그 밖은 og:image. */
const IMF_DB='ntc-img',IMF_ST='th',IMF_MEM=new Map(),IMF_MAX=500;let IMF_DBP=null;
function imfDb(){return IMF_DBP||(IMF_DBP=new Promise((ok,no)=>{try{const r=indexedDB.open(IMF_DB,1);r.onupgradeneeded=()=>{try{r.result.createObjectStore(IMF_ST)}catch(e){}};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}))}
async function imfLoad(){try{const db=await imfDb();await new Promise(ok=>{const c=db.transaction(IMF_ST,'readonly').objectStore(IMF_ST).openCursor();c.onsuccess=()=>{const cur=c.result;if(cur){IMF_MEM.set(cur.key,cur.value);cur.continue()}else ok()};c.onerror=()=>ok()})}catch(e){}
  if(IMF_MEM.size)imfRepaint()}
async function imfPut(k,v){IMF_MEM.set(k,v);try{const db=await imfDb();db.transaction(IMF_ST,'readwrite').objectStore(IMF_ST).put(v,k)}catch(e){}
  if(IMF_MEM.size>IMF_MAX){const old=[...IMF_MEM.entries()].sort((a,b)=>(a[1].t||0)-(b[1].t||0)).slice(0,IMF_MEM.size-IMF_MAX);for(const [kk] of old){IMF_MEM.delete(kk);try{const db=await imfDb();db.transaction(IMF_ST,'readwrite').objectStore(IMF_ST).delete(kk)}catch(e){}}}}
let IMF_RP=0;function imfRepaint(){clearTimeout(IMF_RP);IMF_RP=setTimeout(()=>{try{IG_POOLSIG='';igPool()}catch(e){}try{if(TAB==='insta')igRender()}catch(e){}try{if(TAB==='recipe'||TAB==='fridge')render()}catch(e){}},400)}
const imfPK=u=>'p:'+(typeof clKey==='function'?clKey(u):String(u||''));
/* v195: 레시피가 여러 개 든 게시물(#0 · #1 …)은 같은 주소라도 레시피마다 사진이 달라요 → 사진 보관 열쇠에 레시피 번호를 붙여요 */
let IMF_IX=null,IMF_IXT=0;/* 글 색인(2초마다 새로): 카드마다 글 전체를 훑지 않게 */
function imfIx(){const now=Date.now();if(IMF_IX&&now-IMF_IXT<2000)return IMF_IX;const P=igPosts(),id=new Map(),sv=new Map(),uk=new Map(),sib=new Map();
  for(const p of P){id.set(p.id,p);if(p.saved)sv.set(p.saved,p);if(p.url){const k=clKey(p.url);const L=uk.get(k)||[];L.push(p);uk.set(k,L);if(/\n만드는 법\n/.test(p.cap||'')){const S=sib.get(p.url)||[];S.push(p);sib.set(p.url,S)}}}
  for(const S of sib.values())S.sort((a,b)=>(b.ts||0)-(a.ts||0));IMF_IX={P,id,sv,uk,sib};IMF_IXT=now;return IMF_IX}
const imfSib=p=>{if(!p||!p.url||!/\n만드는 법\n/.test(p.cap||''))return [];return imfIx().sib.get(p.url)||[]};
const imfIsSplit=p=>imfSib(p).length>=2||/#\d+$/.test(String(p&&p.id||''));
const imfKey=p=>{const k=(String(p&&p.id||'').match(/#(\d+)$/)||[])[1];return imfPK(p.url)+(k!==undefined?'#'+k:imfIsSplit(p)?'#'+String(p.id||'').slice(-12):'')};
const imfImgId=u=>{u=String(u||'');try{let x=new URL(u);if(/wsrv\.nl$/.test(x.hostname)&&x.searchParams.get('url'))x=new URL(x.searchParams.get('url'));if(/^i\d\.wp\.com$/.test(x.hostname))return x.pathname.split('/').pop();return x.pathname.split('/').pop()||u}catch(e){return u.replace(/[?#].*$/,'').split('/').pop()}};
/* 레시피 → 그 레시피를 만든 글 하나 (나눠진 게시물이면 이름 · 사진으로 정확히 골라요) */
function imfPostOf(r){try{const X=imfIx();if(r.igp){const p=X.id.get(r.igp);if(p)return p}
    const sv=X.sv.get(r.id);if(sv)return sv;if(!r.src)return null;const L=X.uk.get(clKey(r.src))||[];if(L.length<=1)return L[0]||null;
    const nm=String(r.name||'').replace(/\s+/g,'');const byN=L.filter(x=>{try{const y=igRecipe(x).r;return y&&String(y.name||'').replace(/\s+/g,'')===nm}catch(e){return false}});if(byN.length===1)return byN[0];
    const id=r.img?imfImgId(r.img):'';const byI=id?L.filter(x=>imfImgId(x.img)===id):[];if(byI.length===1)return byI[0];return null}catch(e){return null}}
const imfPhoton=u=>/^https:\/\//.test(u)&&!/[?&](oe|_nc_|stp|efg)=/.test(u)?'https://i0.wp.com/'+u.replace(/^https:\/\//,'').replace(/\?.*$/,''):'';
/* ② 불러오기 순서 */
{const _is=igImgSrcs;igImgSrcs=function(u){const L=_is.apply(this,arguments);if(!L.length)return L;const out=[...L];
  if(!out.some(x=>/wsrv\.nl/.test(x)))out.push(igProxy(u));const ph=imfPhoton(u);if(ph)out.push(ph);return [...new Set(out)]}}
{const _rs=rpSrc;rpSrc=function(r){const s=_rs.apply(this,arguments);try{if(r&&r.src&&/^https:/.test(r.src)&&(s.by==='insta'||s.by==='basic')){const p=imfPostOf(r),sp=p&&imfIsSplit(p);
      let m=p?IMF_MEM.get(imfKey(p)):null;if(!m&&!sp&&!p)m=IMF_MEM.get(imfPK(r.src));
      /* 보관한 사진이 이 레시피 사진과 다른 사진이면 쓰지 않아요(다른 레시피 사진이 붙는 것 방지) */
      const ref=sp&&igIsImg(p.img)?p.img:r.img;if(m&&m.u&&ref&&/^https:/.test(ref)&&imfImgId(m.u)!==imfImgId(ref)&&(sp||!p))m=null;
      /* 나눠진 게시물: 저장한 레시피 사진이 예전 대표 사진이면 그 글의 자기 사진을 써요 */
      if(!m&&sp&&igIsImg(p.img)&&imfImgId(p.img)!==imfImgId(r.img)){const L=igImgSrcs(p.img);if(L.length)return {src:L[0],alt:L.slice(1).join('|'),by:'insta'}}
      if(m&&m.d)return {src:m.d,alt:[s.by==='insta'?s.src:'',...(s.alt?String(s.alt).split('|'):[])].filter(Boolean).join('|'),by:'insta'};
      if(s.by==='basic'&&isSocR(r)){if(p)imfWant(p);else imfWantSrc(r.src)}}}catch(e){}return s}}
/* 기본 그림까지 떨어지면 그 글의 사진을 고쳐요 */
{const _re=rpImgErr;rpImgErr=function(im){const last=!(im.dataset.alt||'').split('|').filter(Boolean).length;_re.apply(this,arguments);if(!last)return;
  try{const f=im.closest('[data-rid]'),rid=f&&f.dataset.rid;const r=rid&&ALL().find(x=>x.id===rid);if(r&&r.src&&isSocR(r)){const p=imfPostOf(r);if(p){IMF_MEM.delete(imfKey(p));const T=igJ(IMF_RK,{})||{};delete T[p.id];try{localStorage.setItem(IMF_RK,JSON.stringify(T))}catch(e){}imfWant(p)}else{IMF_MEM.delete(imfPK(r.src));imfWantSrc(r.src,true)}}}catch(e){}}}
/* ① 사진 보관 (이미지 중계가 300px로 줄여 주고, 안 되면 원래 주소에서 직접) */
async function imfFetchData(u){for(const src of [`https://wsrv.nl/?url=${encodeURIComponent(u)}&w=300&h=300&fit=cover&output=jpg&q=70`,u]){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
    try{const r=await fetch(src,{mode:'cors',signal:c.signal,referrerPolicy:'no-referrer'});if(!r.ok)continue;const b=await r.blob();if(!/^image\//.test(b.type||'')||b.size<800)continue;
      if(src===u&&b.size>140000&&typeof igThumbMake==='function'){const d=await igThumbMake(u).catch(()=>'');if(d)return d;continue}
      const d=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result));fr.onerror=()=>ok('');fr.readAsDataURL(b)});if(d.startsWith('data:image/'))return d}catch(e){}finally{clearTimeout(t)}}return ''}
const IMF_FAIL=new Map();let IMF_RUN=false;
const imfExpired=u=>{const m=String(u||'').match(/[?&]oe=([0-9A-Fa-f]{8})/);return !!m&&parseInt(m[1],16)*1000<Date.now()};
async function imfRun(){if(IMF_RUN||navigator.onLine===false)return;IMF_RUN=true;let n=0;
  try{const P=igPosts().filter(p=>p.url&&igIsImg(p.img));const rec=P.filter(p=>{try{return !!igCardR(p)}catch(e){return false}});const L=[...rec,...P.filter(p=>!rec.includes(p))].slice(0,160);
    for(const p of L){if(n>=40)break;const k=imfKey(p),m=IMF_MEM.get(k);if(m&&m.u===p.img)continue;if(Date.now()-(IMF_FAIL.get(p.img)||0)<6*3600e3)continue;
      if(imfExpired(p.img)){imfWant(p);continue}
      const d=await imfFetchData(p.img);n++;if(d){await imfPut(k,{d,u:p.img,t:Date.now()});imfRepaint()}else{IMF_FAIL.set(p.img,Date.now());imfWant(p)}
      await new Promise(r=>setTimeout(r,250))}}finally{IMF_RUN=false}
  imfRepairRun()}
/* ③ 사진 고치기 (한 글씩) */
const IMF_RQ=[],IMF_RK='fridge-chef-imgfix-try';let IMF_RQRUN=false,IMF_RN=0;
function imfWant(p){if(p&&p.id&&!IMF_RQ.includes(p.id))IMF_RQ.push(p.id);setTimeout(imfRepairRun,300)}
const IMF_ASKED=new Set();
function imfWantSrc(src,force){try{const k=imfPK(src);if(!force&&IMF_ASKED.has(k))return;IMF_ASKED.add(k);const p=clFind(src);if(p){if(force){const T=igJ(IMF_RK,{})||{};delete T[p.id];try{localStorage.setItem(IMF_RK,JSON.stringify(T))}catch(e){}}imfWant(p)}}catch(e){}}
async function imfFind(p){const u=String(p.url||'');
  const v=(u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/)([\w-]{11})/)||[])[1];if(v)return `https://i.ytimg.com/vi/${v}/hqdefault.jpg`;
  const sc=typeof igPostCode==='function'&&/instagram\.com|instagr\.am/.test(u)?igPostCode(u):'';if(sc&&typeof igPostFetch==='function'){try{const o=await igPostFetch(sc);if(o&&o.img)return o.img}catch(e){}}
  if(typeof pgIsBlog==='function'&&pgIsBlog(p.a,u)&&typeof socBlogRead==='function'){try{const B=await socBlogRead(socBlogUrl(u));if(B&&B.imgs&&B.imgs.length)return {img:B.img||'',imgs:B.imgs}}catch(e){}return ''}
  try{const h=String(await igFetch(u.split('#')[0]));const m=h.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)/i)||h.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image/i);if(m)return m[1].replace(/&amp;/g,'&')}catch(e){}
  return ''}
async function imfRepairRun(){if(IMF_RQRUN||navigator.onLine===false||!IMF_RQ.length)return;IMF_RQRUN=true;const T=igJ(IMF_RK,{})||{};
  try{while(IMF_RQ.length&&IMF_RN<12){const id=IMF_RQ.shift();const p=igPosts().find(x=>x.id===id);if(!p||!p.url)continue;if(Date.now()-(T[id]||0)<12*3600e3)continue;
      T[id]=Date.now();IMF_RN++;try{localStorage.setItem(IMF_RK,JSON.stringify(T))}catch(e){}
      let r='';const S=imfSib(p);
      if(S.length>=2){/* 나눠진 게시물: 대표 사진(1장)으로 덮지 않고 슬라이드에서 내 번째 사진을 받아요 */const sc=igPostCode(p.url);let car=null;
        if(sc){try{const U=await igCarFetch(sc);if(U&&U.length){const C=igCarAll();C[sc]={u:U.slice(0,20),t:Date.now()};igW(IGC_K,C)}}catch(e){}car=igCarGet(sc,S.length)}
        r=car&&car[S.indexOf(p)]||''}
      else{try{r=await imfFind(p)}catch(e){}}const ni=typeof r==='string'?r:(r&&r.img)||'';
      if(ni&&ni!==p.img){const P=igPosts(),q=P.find(x=>x.id===id);if(q){const old=q.img;q.img=ni;if(r&&r.imgs)q.imgs=r.imgs;igW(IGK.p,P);
          let m=0;const spl=S.length>=2;for(let i=0;i<MY.length;i++){const y=MY[i];if(!y)continue;const mine=q.saved&&y.id===q.saved;if(mine||(!spl&&y.src&&clKey(y.src)===clKey(q.url)&&(!y.img||y.img===old))){MY[i]={...y,img:ni};m++}}if(m){saveMy();ALLING=null}
          const d=await imfFetchData(ni);if(d)await imfPut(imfKey(q),{d,u:ni,t:Date.now()});imfRepaint()}}
      await new Promise(r=>setTimeout(r,1500))}}finally{IMF_RQRUN=false}}
/* 시작: 보관함 읽기 → 한가할 때 보관 · 고치기 · 사진이 없거나 만료된 레시피 글 찾기 */
imfLoad().then(()=>setTimeout(()=>pgIdle(()=>{try{for(const p of igPosts()){if(!p.url)continue;let rec=false;try{rec=!!igCardR(p)}catch(e){}if(rec&&(!igIsImg(p.img)||(imfExpired(p.img)&&!IMF_MEM.get(imfKey(p)))))imfWant(p)}}catch(e){}imfHealSplit();imfRun()}),6000));
setInterval(()=>{if(!document.hidden)imfRun()},30*60*1000);
{const _ck5=igCheck;igCheck=async function(){const r=await _ck5.apply(this,arguments);setTimeout(imfRun,1500);return r}}

/* v195 시작할 때 한 번: 나눠진 게시물인데 레시피들이 같은 사진(대표 사진)을 같이 쓰고 있으면 슬라이드 사진으로 다시 나눠 붙여요.
   저장한 레시피(내 레시피)도 그 글과 연결된 것만 고쳐요. 슬라이드를 아직 못 받았으면 받아 오도록 줄을 세워요. */
function imfHealSplit(){try{const P=igPosts(),G=new Map();for(const p of P){if(!p.url||!/\n만드는 법\n/.test(p.cap||''))continue;const L=G.get(p.url)||[];L.push(p);G.set(p.url,L)}
  let ch=0,my=0;for(const [url,L0] of G){if(L0.length<2)continue;const L=L0.sort((a,b)=>(b.ts||0)-(a.ts||0));const ids=L.map(p=>imfImgId(p.img));const dup=ids.some((x,i)=>x&&ids.indexOf(x)!==i);
    const sc=igPostCode(url);const car=sc?(dup?igCarGet(sc,L.length):(igCarAll()[sc]&&igCarGet(sc,L.length))):null;
    if(car&&car.filter(Boolean).length===L.length&&new Set(car.map(imfImgId)).size===L.length){L.forEach((p,k)=>{if(car[k]&&imfImgId(p.img)!==imfImgId(car[k])){p.img=car[k];ch++}})}
    else if(dup&&sc){IGC_Q.add(sc)}
    /* 내 레시피 사진도 그 글 사진과 맞춰요 */
    for(const p of L){if(!p.saved||!igIsImg(p.img))continue;const i=MY.findIndex(x=>x.id===p.saved);if(i>=0&&imfImgId(MY[i].img)!==imfImgId(p.img)){MY[i]={...MY[i],img:p.img};my++}}}
  if(ch)igW(IGK.p,P);if(my){saveMy();ALLING=null}if(ch||my)imfRepaint();if(IGC_Q.size&&typeof igCarRun==='function')igCarRun()}catch(e){}}
