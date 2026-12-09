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
const imfPhoton=u=>/^https:\/\//.test(u)&&!/[?&](oe|_nc_|stp|efg)=/.test(u)?'https://i0.wp.com/'+u.replace(/^https:\/\//,'').replace(/\?.*$/,''):'';
/* ② 불러오기 순서 */
{const _is=igImgSrcs;igImgSrcs=function(u){const L=_is.apply(this,arguments);if(!L.length)return L;const out=[...L];
  if(!out.some(x=>/wsrv\.nl/.test(x)))out.push(igProxy(u));const ph=imfPhoton(u);if(ph)out.push(ph);return [...new Set(out)]}}
{const _rs=rpSrc;rpSrc=function(r){const s=_rs.apply(this,arguments);try{if(r&&r.src&&/^https:/.test(r.src)&&(s.by==='insta'||s.by==='basic')){const m=IMF_MEM.get(imfPK(r.src));
      if(m&&m.d)return {src:m.d,alt:[s.by==='insta'?s.src:'',...(s.alt?String(s.alt).split('|'):[])].filter(Boolean).join('|'),by:'insta'};
      if(s.by==='basic'&&isSocR(r))imfWantSrc(r.src)}}catch(e){}return s}}
/* 기본 그림까지 떨어지면 그 글의 사진을 고쳐요 */
{const _re=rpImgErr;rpImgErr=function(im){const last=!(im.dataset.alt||'').split('|').filter(Boolean).length;_re.apply(this,arguments);if(!last)return;
  try{const f=im.closest('[data-rid]'),rid=f&&f.dataset.rid;const r=rid&&ALL().find(x=>x.id===rid);if(r&&r.src&&isSocR(r)){IMF_MEM.delete(imfPK(r.src));imfWantSrc(r.src,true)}}catch(e){}}}
/* ① 사진 보관 (이미지 중계가 300px로 줄여 주고, 안 되면 원래 주소에서 직접) */
async function imfFetchData(u){for(const src of [`https://wsrv.nl/?url=${encodeURIComponent(u)}&w=300&h=300&fit=cover&output=jpg&q=70`,u]){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
    try{const r=await fetch(src,{mode:'cors',signal:c.signal,referrerPolicy:'no-referrer'});if(!r.ok)continue;const b=await r.blob();if(!/^image\//.test(b.type||'')||b.size<800)continue;
      if(src===u&&b.size>140000&&typeof igThumbMake==='function'){const d=await igThumbMake(u).catch(()=>'');if(d)return d;continue}
      const d=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result));fr.onerror=()=>ok('');fr.readAsDataURL(b)});if(d.startsWith('data:image/'))return d}catch(e){}finally{clearTimeout(t)}}return ''}
const IMF_FAIL=new Map();let IMF_RUN=false;
const imfExpired=u=>{const m=String(u||'').match(/[?&]oe=([0-9A-Fa-f]{8})/);return !!m&&parseInt(m[1],16)*1000<Date.now()};
async function imfRun(){if(IMF_RUN||navigator.onLine===false)return;IMF_RUN=true;let n=0;
  try{const P=igPosts().filter(p=>p.url&&igIsImg(p.img));const rec=P.filter(p=>{try{return !!igCardR(p)}catch(e){return false}});const L=[...rec,...P.filter(p=>!rec.includes(p))].slice(0,160);
    for(const p of L){if(n>=40)break;const k=imfPK(p.url),m=IMF_MEM.get(k);if(m&&m.u===p.img)continue;if(Date.now()-(IMF_FAIL.get(p.img)||0)<6*3600e3)continue;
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
      let r='';try{r=await imfFind(p)}catch(e){}const ni=typeof r==='string'?r:(r&&r.img)||'';
      if(ni&&ni!==p.img){const P=igPosts(),q=P.find(x=>x.id===id);if(q){const old=q.img;q.img=ni;if(r&&r.imgs)q.imgs=r.imgs;igW(IGK.p,P);
          let m=0;for(let i=0;i<MY.length;i++){const y=MY[i];if(y&&y.src&&clKey(y.src)===clKey(q.url)&&(!y.img||y.img===old)){MY[i]={...y,img:ni};m++}}if(m){saveMy();ALLING=null}
          const d=await imfFetchData(ni);if(d)await imfPut(imfPK(q.url),{d,u:ni,t:Date.now()});imfRepaint()}}
      await new Promise(r=>setTimeout(r,1500))}}finally{IMF_RQRUN=false}}
/* 시작: 보관함 읽기 → 한가할 때 보관 · 고치기 · 사진이 없거나 만료된 레시피 글 찾기 */
imfLoad().then(()=>setTimeout(()=>pgIdle(()=>{try{for(const p of igPosts()){if(!p.url)continue;let rec=false;try{rec=!!igCardR(p)}catch(e){}if(rec&&(!igIsImg(p.img)||(imfExpired(p.img)&&!IMF_MEM.get(imfPK(p.url)))))imfWant(p)}}catch(e){}imfRun()}),6000));
setInterval(()=>{if(!document.hidden)imfRun()},30*60*1000);
{const _ck5=igCheck;igCheck=async function(){const r=await _ck5.apply(this,arguments);setTimeout(imfRun,1500);return r}}
