/* ── 팔로우 인스타 요리계정: 새글 자동 확인 → 레시피로 읽기 → 내 레시피 ──
   인스타는 앱이 글을 직접 읽는 걸 막아서, 계정마다 '피드 주소'(RSS/Atom · JSON Feed · Graph API 형식 JSON · 직접 만든 프록시)를 읽어요.
   언제: 앱 시작 · 화면 복귀(visibilitychange/focus) · 주기(1/3/5/15분, 설정) · [지금 업데이트]
   웹에서 브라우저가 막는(CORS) 피드는 앱(APK)에서는 안드로이드가 대신 받아요(FridgeBridge.fetchText).
   「새글 등록」으로 붙여 넣은 글도 같은 저장소(localStorage)에 들어가고, 다른 탭은 storage 이벤트로 바로 갱신돼요.
   저장: fridge-chef-ig-accts [{h,feed,ok,err}] · fridge-chef-ig-posts [{id,a,url,cap,img,ts,seen,saved}] · fridge-chef-ig-set {iv,auto,last} */
// 내용이 같으면 다시 그리지 않아요(누르는 중에 버튼이 바뀌어 터치가 사라지지 않게)
const igHTML=(el,h)=>{if(el&&el.__h!==h){el.__h=h;el.innerHTML=String(h).replace(/<img(?![^>]*\bloading=)/g,'<img loading="lazy" decoding="async"')}};
const IG_DIAG={};let IG_POOLSIG='';
const IGK={a:'fridge-chef-ig-accts',p:'fridge-chef-ig-posts',s:'fridge-chef-ig-set'},IG_MAXP=500,IG_MAXA=50;
const igJ=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
const igW=(k,v)=>{if(k===IGK.p&&typeof lsDefer==='function')return lsDefer(k,v);/* v182: 소셜 글은 0.4초 모아서 저장 */try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){playSfx('error');toast('폰 저장 공간이 부족해요');return false}};
const igAccts=()=>{const L=typeof lsCached==='function'?lsCached(IGK.a):igJ(IGK.a,[]);return Array.isArray(L)?L.filter(a=>a&&/^[\w.]{1,30}$/.test(a.h)).map(a=>({...a})):[]};
/* ── 인스타 게시물 사진 ──
   인스타 사진 서버(cdninstagram·fbcdn)는 다른 사이트에서 사진을 바로 띄우지 못하게 막고, 사진 주소도 며칠 뒤 만료돼요.
   그래서 ① 처음 받을 때 작은 사진(320px)으로 이 폰에 저장해 두고 'fridge-chef-ig-thumb' (최근 40장)
   ② 아직 없으면 이미지 중계(wsrv.nl)를 거쳐 띄우고 ③ 그래도 안 되면 원본 주소 → 그래도 안 되면 기본 그림이에요 */
const IG_TH='fridge-chef-ig-thumb',IG_TH_MAX=40;   /* v427 다시 40장(20장으로 줄였더니 예전 글 사진이 안 떠서) */
const igIsCdn=u=>/(cdninstagram\.com|fbcdn\.net)/i.test(u||'');
const igProxy=u=>`https://wsrv.nl/?url=${encodeURIComponent(u)}&w=640&h=640&fit=cover&output=jpg&q=80`;
const igThKey=u=>String(u||'').split('?')[0];
function igThumbs(){try{const m=JSON.parse(localStorage.getItem(IG_TH)||'{}');return m&&typeof m==='object'?m:{}}catch(e){return {}}}
function igImgSrcs(u){if(!igIsImg(u))return [];const t=igThumbs()[igThKey(u)],L=[];if(t&&t.d)L.push(t.d);if(igIsCdn(u))L.push(igProxy(u));L.push(u);if(!igIsCdn(u)&&/pstatic\.net|daumcdn|kakaocdn|tistory/i.test(u))L.push(igProxy(u));/* v186: 블로그 사진이 막히면 중계로 한 번 더 */return [...new Set(L)]}
function igImgTag(u,fb,extra){const L=igImgSrcs(u);if(!L.length)return '';return `<img src="${esc(L[0])}" data-alt="${esc(L.slice(1).join('|'))}" data-fb="${esc(fb||'')}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="window.rpImgErr&&rpImgErr(this)"${extra||''}>`}
let IG_TH_RUN=false;
// 피드에 사진이 안 온 글(릴스 등): 인스타 게시물 페이지의 대표 이미지(og:image)를 찾아 넣어요. 글마다 하루 한 번만 시도
const IG_CV='fridge-chef-ig-cover';
async function igCoverFind(){if(typeof igFetch!=='function')return;const tried=(()=>{try{return JSON.parse(localStorage.getItem(IG_CV)||'{}')}catch(e){return {}}})();let n=0,ch=0;
  for(const p of igPosts().sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,IG_TH_MAX)){if(igIsImg(p.img)||!/instagram\.com\/(p|reel|tv)\//i.test(p.url||''))continue;if(Date.now()-(tried[p.id]||0)<864e5)continue;if(++n>8)break;
    tried[p.id]=Date.now();let u='';try{const h=String(await igFetch(p.url.split('?')[0]));const m=h.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)/i)||h.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image/i);if(m)u=m[1].replace(/&amp;/g,'&')}catch(e){}
    if(igIsImg(u)){const P=igPosts(),o=P.find(x=>x.id===p.id);if(o){o.img=u;igW(IGK.p,P);ch++}}}
  try{localStorage.setItem(IG_CV,JSON.stringify(tried))}catch(e){}return ch}
async function igThumbRun(){if(IG_TH_RUN)return;IG_TH_RUN=true;let got=0;
  try{await igCoverFind();const L=igPosts().filter(p=>igIsImg(p.img)).sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,IG_TH_MAX);
    for(const p of L){const k=igThKey(p.img),M=igThumbs();if(M[k]&&(M[k].d||Date.now()-(M[k].f||0)<6*3600e3))continue;
      let d='';for(const u of [...(igIsCdn(p.img)?[igProxy(p.img)]:[]),p.img]){try{d=await igThumbMake(u);if(d)break}catch(e){}}
      const N=igThumbs();N[k]=d?{d,t:Date.now()}:{f:Date.now()};
      const keys=Object.keys(N).filter(x=>N[x].d).sort((a,b)=>N[b].t-N[a].t);keys.slice(IG_TH_MAX).forEach(x=>delete N[x]);
      try{localStorage.setItem(IG_TH,JSON.stringify(N))}catch(e){break}if(d)got++;await new Promise(ok=>setTimeout(ok,150))}}
  finally{IG_TH_RUN=false}
  if(got){typeof igRender==='function'&&TAB==='insta'&&igRender();typeof render==='function'&&render()}}
async function igThumbMake(u){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),12000);
  try{const res=await fetch(u,{mode:'cors',signal:ctl.signal,referrerPolicy:'no-referrer'});if(!res.ok)throw 0;const b=await res.blob();if(!/^image\//.test(b.type||'image/'))throw 0;
    const url=URL.createObjectURL(b);try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});
      const S=320,c=document.createElement('canvas');c.width=c.height=S;const k=Math.max(S/im.width,S/im.height),w=im.width*k,h=im.height*k;
      c.getContext('2d').drawImage(im,(S-w)/2,(S-h)/2,w,h);const d=c.toDataURL('image/jpeg',.74);return d.length<90000?d:''}finally{URL.revokeObjectURL(url)}}
  finally{clearTimeout(tm)}}
// 사진 후보 중 '이미지'만 골라요 (릴스·동영상 mp4는 빼고 표지 사진으로)
const igIsVid=u=>/\.(mp4|mov|m3u8|webm|m4v)(\?|#|$)/i.test(String(u||''))||/[?&](?:bytestart|efg=[^&]*video)/i.test(String(u||''));
const igIsImg=u=>/^https:\/\//i.test(String(u||''))&&!igIsVid(u);
function igPickImg(L){for(const u of L){const v=typeof u==='string'?u.trim().replace(/&amp;/g,'&'):'';if(igIsImg(v))return v}return ''}
function igHtmlImgs(h){h=String(h||'');const o=[];for(const m of h.matchAll(/<(?:img[^>]+src|video[^>]+poster)=["']([^"']+)/gi))o.push(m[1]);return o}
// 유튜브 채널은 계정 이름이 'yt_…'이고, 화면에는 ▶ 채널 이름으로 보여요
const igIsYt=h=>/^yt_/.test(String(h||''));
function igWho(h){if(h==='me')return '직접 등록';if(igIsYt(h)){const a=igAccts().find(x=>x.h===h);return '▶ '+((a&&a.name)||'유튜브')}return '@'+h}
const igPosts=()=>{const L=typeof lsCached==='function'?lsCached(IGK.p):igJ(IGK.p,[]);return Array.isArray(L)?L.filter(p=>p&&p.id&&p.a&&typeof p.cap==='string').map(p=>({...p})):[]};/* v182: 메모리에 둔 값을 복사해서(매번 JSON 다시 읽지 않아요) */
const igSet=()=>{const s=igJ(IGK.s,{});const o={iv:1440,auto:false,last:0,relay:true,...(s&&typeof s==='object'?s:{})};if(![0,180,360,1440].includes(+o.iv))o.iv=360;/* v226: 1440(예전 기본값)은 한 번만 6시간으로 */if(o.iv===1440&&!(s&&s.iv6))o.iv=360;return o};/* v164: 자동 확인은 하루 한 번(끄기도 가능) */
const igSetPut=o=>igW(IGK.s,{...igSet(),...o});
const igHandle=v=>{let s=String(v||'').trim();const m=s.match(/instagram\.com\/([\w.]{1,30})/i);if(m)s=m[1];s=s.replace(/^@/,'').replace(/\/.*$/,'');return /^[\w.]{1,30}$/.test(s)?s.toLowerCase():''};
const igHttps=u=>{u=String(u||'').trim();return /^https:\/\/[^\s"'<>]{4,2500}$/.test(u)?u:''};/* v132: 인스타 사진 주소는 600자를 넘어서 길이 제한을 늘려요 */
const igHash=s=>{let h=5381;for(const c of String(s))h=((h*33)^c.charCodeAt(0))>>>0;return h.toString(36)};
const igAgo=ts=>{const m=Math.max(0,Math.round((Date.now()-ts)/60000));return m<1?'방금':m<60?`${m}분 전`:m<1440?`${Math.round(m/60)}시간 전`:`${Math.round(m/1440)}일 전`};

/* 상태 구독: 같은 탭은 igEmit, 다른 탭은 storage 이벤트 */
const IG_SUBS=new Set();const igSub=f=>IG_SUBS.add(f);const igEmit=why=>IG_SUBS.forEach(f=>{try{f(why)}catch(e){}});
window.addEventListener('storage',e=>{if(e.key&&e.key.startsWith('fridge-chef-ig-'))igEmit('storage:'+e.key)});

/* ── 피드 읽기 ── */
let IG_FID=0;const IG_WAIT={};
window.__bridgeFetch=(id,ok,text)=>{const w=IG_WAIT[id];if(!w)return;delete IG_WAIT[id];ok?w.ok(String(text||'')):w.no(new Error(text||'앱에서 읽지 못했어요'))};
function igNative(url){return new Promise((ok,no)=>{const id='f'+(++IG_FID);IG_WAIT[id]={ok,no};
  try{window.FridgeBridge.fetchText(id,url)}catch(e){delete IG_WAIT[id];no(e);return}
  setTimeout(()=>{if(IG_WAIT[id]){delete IG_WAIT[id];no(new Error('시간 초과'))}},25000)})}
// 읽는 순서: ① 직접(피드가 CORS 허용) ② 앱(APK)이 대신 ③ 공개 중계 서버(웹에서 CORS로 막힐 때, 설정에서 끌 수 있어요)
const IG_RELAYS=[u=>'https://api.allorigins.win/raw?url='+encodeURIComponent(u),u=>'https://corsproxy.io/?url='+encodeURIComponent(u)];
async function igGet(url,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||12000);
  try{const r=await fetch(url,{signal:c.signal,cache:'no-store',credentials:'omit'});if(!r.ok)throw new Error('HTTP '+r.status);return await r.text()}finally{clearTimeout(t)}}
async function igFetch(url,log){const L=log||[];if(typeof window.__IG_FETCH==='function'){const t=await window.__IG_FETCH(url);L.push(['직접 읽기',true]);return t}
  try{const t=await igGet(url);L.push(['직접 읽기',true]);return t}catch(e){L.push(['직접 읽기',false,igErr(e)])}
  if(window.FridgeBridge&&typeof window.FridgeBridge.fetchText==='function'){try{const t=await igNative(url);L.push(['앱이 대신 읽기',true]);return t}catch(e){L.push(['앱이 대신 읽기',false,igErr(e)])}}
  if(igSet().relay){for(const [i,f] of IG_RELAYS.entries()){try{const t=await igGet(f(url),15000);if(!t.trim())throw new Error('빈 응답');L.push([`중계 서버 ${i+1}`,true]);return t}catch(e){L.push([`중계 서버 ${i+1}`,false,igErr(e)])}}}
  const err=new Error(L.map(x=>x[2]).filter(Boolean).pop()||'못 읽었어요');err.log=L;throw err}
const igText=html=>{const s=String(html||'');if(!/[<&]/.test(s))return s;const d=new DOMParser().parseFromString(s.replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li)>/gi,'\n'),'text/html');return (d.body&&d.body.textContent)||''};
function igParse(txt){txt=String(txt||'').replace(/^\uFEFF/,'').trim();if(/^<!doctype html|^<html/i.test(txt))throw new Error('웹페이지예요(피드 형식 아님)');
  if(/^[\[{]/.test(txt)){const j=JSON.parse(txt);
    const arr=Array.isArray(j)?j:(j.items||j.posts||j.data||j.media||j.entries||[]);if(!Array.isArray(arr))throw new Error('형식');
    return arr.map(o=>{if(!o||typeof o!=='object')return null;const cap=o.caption&&typeof o.caption==='object'?o.caption.text:(o.caption||o.content_text||igText(o.content_html)||o.summary||o.description||o.title||'');
      const vid=/video|reel|clip/i.test(String(o.media_type||o.mediaType||o.type||o.product_type||''));
      const att=Array.isArray(o.attachments)?o.attachments.filter(a=>a&&!/video/i.test(a.mime_type||a.type||'')).map(a=>a.url):[];
      const kids=Array.isArray(o.children&&o.children.data||o.children)?(o.children.data||o.children).map(c=>c&&(c.thumbnail_url||c.media_url)):[];
      const im=igPickImg([o.thumbnail_url,o.thumbnailUrl,o.display_url,o.cover_url,o.cover,o.image,o.banner_image,vid?'':o.media_url,vid?'':o.mediaUrl,
        o.sizes&&o.sizes.medium&&o.sizes.medium.mediaUrl,...att,...kids,...igHtmlImgs(o.content_html||o.description||'')]);
      return {id:String(o.id||o.guid||o.permalink||o.url||''),url:o.permalink||o.url||o.link||o.external_url||'',cap:String(cap),img:typeof im==='string'?im:'',ts:Date.parse(o.timestamp||o.date_published||o.date_modified||o.pubDate||o.date||o.created_time||'')||0}}).filter(Boolean)}
  const x=new DOMParser().parseFromString(txt,'text/xml');if(x.getElementsByTagName('parsererror').length)throw new Error('피드 형식이 아니에요');
  const nodes=[...x.getElementsByTagName('item'),...x.getElementsByTagName('entry')];
  return nodes.map(n=>{const g=t=>{const e=n.getElementsByTagName(t)[0];return e?e.textContent.trim():''};const ln=n.getElementsByTagName('link')[0];
    const link=(ln&&(ln.getAttribute('href')||ln.textContent.trim()))||'';const desc=g('content:encoded')||g('description')||g('content')||g('summary')||g('media:description');const yt=/youtube\.com|youtu\.be/i.test(link)||!!g('yt:videoId');
    const c=[];for(const t of ['media:thumbnail','media:content','enclosure','itunes:image','image'])for(const e of n.getElementsByTagName(t)){const u=e.getAttribute('url')||e.getAttribute('href')||(t==='image'?e.textContent.trim():'');
      if(u&&!/video/i.test((e.getAttribute('type')||'')+(e.getAttribute('medium')||'')))c.push(u)}
    const img=igPickImg([...c,...igHtmlImgs(desc)]);
    if(yt){const vid=g('yt:videoId');return {id:g('id')||link,url:link,cap:(g('title')+'\n'+igText(desc)).trim(),img:img||(vid?`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`:''),ts:Date.parse(g('published')||g('updated'))||0}}
    return {id:g('guid')||g('id')||link,url:link,cap:igText(desc)||g('title'),img,ts:Date.parse(g('pubDate')||g('published')||g('updated')||g('dc:date'))||0}})}
// 새 글만 골라 저장소에 넣어요. 처음 연결한 계정은 최근 3개만 '새글'로 표시
function igMerge(h,items,first,via){const P=igPosts(),have=new Set(P.map(p=>p.id)),add=[];let fixed=0;
  const L=items.map(it=>({...it,cap:String(it.cap||'').slice(0,2200)})).filter(it=>it.cap.trim()||it.url).sort((a,b)=>(b.ts||0)-(a.ts||0));
  L.forEach((it,i)=>{const id=h+':'+igHash(it.id||it.url||it.cap.slice(0,120));
    if(have.has(id)){const o=P.find(x=>x.id===id),ni=igHttps(it.img);if(o&&ni&&ni!==o.img&&(!igIsImg(o.img)||igIsCdn(o.img))){o.img=ni;fixed++}
      /* v172: 직접 다시 붙여 넣은 글이 예전보다 내용이 많으면(예전에 설명란을 못 읽었던 영상) 새 내용으로 바꿔요 */if(via==='manual'&&o&&it.cap&&!o.rx&&String(it.cap).length>String(o.cap||'').length+20){o.cap=it.cap;o.seen=false;fixed++;add.push(o)}return}have.add(id);
    const p={id,a:h,url:igHttps(it.url),cap:it.cap,img:igHttps(it.img),ts:it.ts||Date.now(),got:Date.now(),seen:!!(first&&i>=3),saved:'',via:via||'feed'};P.push(p);if(!p.seen)add.push(p)});
  if(add.length||L.length||fixed){P.sort((a,b)=>(b.ts||0)-(a.ts||0));igW(IGK.p,P.slice(0,IG_MAXP))}return add}

/* ── 캡션 → 레시피 ── */
const IG_EMO=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}️‍]/gu;
const IG_HING=/^[^\w가-힣]*(재료|준비물|준비\s*재료|주\s*재료|ingredients?)\s*(\([^)]*\))?\s*[:：]?\s*(.*)$/i;
const IG_HSTEP=/^[^\w가-힣]*(만드는\s*(법|방법)|조리\s*(법|방법|순서)|레시피|만들기|how\s*to|steps?|directions?|method|recipe)\s*[:：]?\s*$/i;
const IG_AMT=/(\d|½|¼|¾|⅓|⅔|약간|적당량|적당히|조금|한\s*(줌|꼬집|컵|큰술|스푼)|반\s*(개|컵|모|봉))/;
// '준비', '양념', '소스' 같은 묶음 이름(머리말)은 재료가 아니에요
const IG_SECT=/^(준비|준비물|양념|양념장|양념재료|소스|소스재료|재료|주재료|부재료|기본재료|필수|필수재료|선택|선택재료|기본|육수|토핑|고명|드레싱|반죽|밑간|기타|옵션|베이스|인분|계량|재료준비)$/;
const IG_SECT_LEAD=/^[\[【(<]?\s*(준비|양념장?|소스|재료|주재료|부재료|육수|토핑|고명|드레싱|밑간|반죽)\s*[\]】)>]?\s+(?=[가-힣A-Za-z])/;
function igIngName(t){let s=t.replace(/\([^)]*\)/g,' ').replace(IG_EMO,'');const k=s.search(ING_AMT);if(k>0)s=s.slice(0,k);
  s=s.replace(/^(다진|채\s*썬|송송\s*썬|깐|삶은|데친|냉동|생|잘게\s*썬)\s*/,'');return ingClean(s)}
// 양이 안 적힌 낱말은, 앱이 아는 재료일 때만 재료로 봐요 ('도딱'처럼 재료가 아닌 말이 끼지 않게)
let IG_KNOWN=null;function igKnown(n){if(!IG_KNOWN){IG_KNOWN=new Set([...BASIC,...KNOWN,...Object.values(ALIAS)]);for(const r of [...R,...HALL])for(const g of [...(r.req||[]),...(r.opt||[])])for(const x of String(g).split('|'))IG_KNOWN.add(x)}
  return IG_KNOWN.has(n)||[...IG_KNOWN].some(k=>k.length>=2&&n.length<=k.length+3&&(n.endsWith(k)))}
/* v141: 앱 재료 목록에 없던 흔한 재료(빵·과일·허브·치즈·견과·소스)도 재료로 알아봐요 — 인스타 브런치·샌드위치 레시피의 재료가 빠지던 문제 */
const IG_EXTRA=new Set('사과 딸기 블루베리 체리 무화과 레몬 라임 오렌지 귤 자몽 키위 망고 복숭아 포도 파인애플 아보카도 방울토마토 바나나 배 감 홍시 샤인머스캣 바게트 베이글 식빵 치아바타 사워도우 크루아상 또띠아 토르티야 모닝빵 통밀빵 호밀빵 깜빠뉴 타르틴빵 잉글리시머핀 핫도그빵 버거번 모닝롤 루꼴라 바질 딜 파슬리 로즈마리 타임 고수 민트 버터헤드 로메인 양상추 케일 시금치 적양파 샬롯 리코타 브리치즈 부라타 마스카포네 그라나파다노 파마산 고르곤졸라 페타치즈 크림치즈 체다치즈 모짜렐라 피스타치오 아몬드 호두 캐슈넛 땅콩 피칸 꿀 메이플시럽 아가베시럽 알룰로스 연어 훈제연어 참치 새우 치킨텐더 닭가슴살 할라피뇨 올리브 피클 케이퍼 홀그레인머스타드 머스타드 치폴레소스 스리라차 치킨스톡 초콜릿 카카오닙스 시나몬가루 콘옥수수 옥수수 블루베리잼 딸기잼 땅콩버터 오트밀 그래놀라 요거트 그릭요거트 생크림 휘핑크림 베이컨 햄 소시지 살라미 프로슈토 명란 연어알 날치알 포카치아 바질페스토 페스토 모르타델라 잠봉 썬드라이토마토 사과잼 라즈베리잼 크로와상 샤워도우 피넛버터 또띠야 에어룸토마토 그릭리코타'.split(' '));
{const _k=igKnown;igKnown=function(n){return _k(n)||IG_EXTRA.has(n)||[...IG_EXTRA].some(k=>k.length>=2&&n.length<=k.length+3&&n.endsWith(k))}}
/* v182: 같은 낱말은 한 번만 확인(재료 목록 전체를 매번 펼쳐 훑던 것이 가장 큰 계산이었어요) */{const _k2=igKnown,M=new Map();igKnown=function(n){n=String(n);let v=M.get(n);if(v===undefined){v=!!_k2(n);if(M.size>8000)M.clear();M.set(n,v)}return v}}
function igRecipe(p){if(p.__r!==undefined)return p.__r;const lines=String(p.cap||'').split(/\r?\n/).map(l=>l.replace(/[​]/g,'').trim());
  let mode='';const ingT=[],steps=[],other=[],tips=[];
  for(const l0 of lines){const l=l0.replace(/^[-•·▪*✔✅👉]+\s*/u,'');if(!l)continue;
    if(/^(#[^\s#]+\s*)+$/.test(l))continue;
    if(/^(tip|팁|꿀팁)\b\s*[:：.]?/i.test(l)){tips.push(l.replace(/^(tip|팁|꿀팁)\s*[:：.]?\s*/i,''));continue}
    let m=l.match(IG_HING);if(m&&(m[3]===''||m[3].length<200)){mode='ing';if(m[3])ingT.push(m[3]);continue}
    if(IG_HSTEP.test(l)){mode='step';continue}
    const num=l.match(/^(?:\d{1,2}\s*[.)]|[①-⑳]|step\s*\d+\s*[:.]?)\s*(.+)$/i);
    if(num){mode='step';steps.push(num[1]);continue}
    if(mode==='ing'){ingT.push(l);continue}if(mode==='step'){steps.push(l);continue}other.push(l)}
  // 재료: 쉼표·가운뎃점 등으로 나누고, '양념:' 같은 머리말은 떼요
  const toks=[];for(const t of ingT)for(let x of t.split(/[,，、·•|]|\s{2,}|(?<!\d)\/|\/(?!\d)/)){x=x.trim();if(!x)continue;const c=x.indexOf(':')>=0?x.indexOf(':'):x.indexOf('：');if(c>=0&&c<10)x=x.slice(c+1).trim();x=x.replace(IG_SECT_LEAD,'').trim();
    if(!x)continue;const pairs=[...x.matchAll(/([가-힣A-Za-z][가-힣A-Za-z ]{0,10}?)\s*(\d[\d.\/~]*\s*[A-Za-z가-힣]{0,4}|약간|적당량|조금)(?=\s|$)/g)];
    if(pairs.length>=2)pairs.forEach(q=>toks.push(q[0].trim()));else toks.push(x)}
  const req=[],opt=[],seen=new Set();
  for(const t of toks){const ns=[...new Set(ingAlts(t).map(y=>igIngName(y)).filter(n=>n&&!IG_SECT.test(n)&&(ING_AMT.test(t)||igKnown(n))&&!ING_FREE.test(n)))];if(!ns.length||ns.some(n=>seen.has(n)))continue;ns.forEach(n=>seen.add(n));if(ns.length===1&&BASIC.includes(ns[0]))continue;if(ns.some(n=>BASIC.includes(n)))continue;(/선택|옵션|생략|기호|취향/.test(t)?opt:req).push(ns.join('|'))}
  let st=steps.map(s=>s.replace(IG_EMO,'').trim()).filter(s=>s.length>1);
  if(!st.length&&req.length>=2)st=other.slice(1).filter(l=>!IG_HING.test(l)&&/[가-힣]{2}/.test(l)&&!/^@|팔로우|좋아요|저장|댓글/.test(l)).map(s=>s.replace(IG_EMO,'').trim()).slice(0,8);
  const title=(other[0]||lines.find(Boolean)||'').replace(IG_EMO,'').replace(/#[^\s#]+/g,'').replace(/\[[^\]]*\]|【[^】]*】/g,'').replace(/(초간단|간단|자취|황금)?\s*레시피\s*$/,'').replace(/[!~.\s]+$/,'').trim().slice(0,40);
  const all=[...st,...tips].join(' ');let mins=0;for(const q of all.matchAll(/(\d{1,3})\s*분/g))mins+=+q[1];
  const tools=[];if(/에어\s*프라이어/.test(p.cap))tools.push('air');if(/전자\s*레인지/.test(p.cap))tools.push('micro');if(/끓|냄비|삶/.test(all))tools.push('pot');if(/팬|볶|굽|부치/.test(all))tools.push('pan');
  const time=Math.min(120,Math.max(5,mins||20));
  const amounts=toks.join(', ');if(amounts&&st.length)st.unshift(('재료 준비: '+amounts).slice(0,200));
  const draft={name:title||(p.a==='me'?'인스타 레시피':`${igWho(p.a)} 레시피`),time,diff:st.length>6?'중':'하',tools,tags:time<=15?['quick']:[],req:req.slice(0,30),opt:opt.slice(0,30),
    point:p.a==='me'?'인스타에서 가져온 레시피':igIsYt(p.a)?`${igWho(p.a)} 유튜브 레시피`:`@${p.a} 인스타 레시피`,steps:st.slice(0,15),tip:tips.join(' ').slice(0,140),src:p.url,img:igIsImg(p.img)?p.img:'',from:p.a==='me'?'':igIsYt(p.a)?igWho(p.a):p.a};
  const real=st.length-(amounts&&st.length?1:0);const r=req.length>=1&&real>=1?norm({...draft,id:'my-ig-'+igHash(p.id)},0):null;
  Object.defineProperty(p,'__r',{value:{r,draft},enumerable:false,configurable:true});return p.__r}
const igPct=r=>{try{const e=ev(r),t=r.req.length;return t?Math.round((t-e.reqMiss.length)/t*100):100}catch(e){return 0}};
const igIsSaved=p=>p.saved&&MY.some(x=>x.id===p.saved);
function igPatch(id,o){const P=igPosts();const p=P.find(x=>x.id===id);if(!p)return null;Object.assign(p,o);igW(IGK.p,P);return p}
function igSave(p,quiet){const {r,draft}=igRecipe(p);
  if(!r){if(quiet)return false;openForm();formSrc={src:p.url,from:p.a};$('#f-name').value=draft.name;$('#f-time').value=draft.time;
    $('#f-req').value=draft.req.join(', ');$('#f-opt').value=draft.opt.join(', ');$('#f-steps').value=(draft.steps.length?draft.steps:String(p.cap).split('\n').filter(l=>l.trim()&&!/^#/.test(l.trim())).slice(0,10)).join('\n');
    $('#f-tip').value=draft.tip;$('#f-point').value=draft.point;if(p.url&&$('#i-url'))$('#i-url').value=p.url;
    toast('자동으로 다 못 읽었어요. 확인하고 저장해 주세요');return false}
  const i=MY.findIndex(x=>x.id===r.id);if(i<0)MY.unshift(r);saveMy();ALLING=null;igPatch(p.id,{saved:r.id,seen:true});
  if(!quiet){renderCats();render();playSfx('success');toast(`'${r.name}'을(를) 내 레시피에 저장했어요`)}return true}
function igCardR(p){if(igIsSaved(p)){const m=findR(p.saved);if(m)return m}if(!igRecipe(p).r)return null;return IGR.find(x=>x.igp===p.id)||{...igRecipe(p).r,id:'ig-'+igHash(p.id),mine:false,ig:true,igp:p.id}}
function igOpenRecipe(id){go('recipe');st.sel=id;render();setTimeout(()=>{const d=$('#detail');d&&d.scrollIntoView({block:'start'})},60)}

/* ── 확인 파이프라인 ── */
let IG_BUSY=false,IG_FRESH=new Set();
const igErr=e=>{const m=String(e&&e.message||e);return /HTTP 40[13]/.test(m)?'접근이 막혔어요('+m+')':/HTTP 404/.test(m)?'없는 주소예요(HTTP 404)':/HTTP/.test(m)?m:/웹페이지/.test(m)?m:/형식|parsererror|JSON/.test(m)?'피드 형식이 아니에요':/Failed to fetch|NetworkError|Load failed|TypeError/.test(m)?'브라우저가 막았어요(CORS)':/abort|시간/.test(m)?'시간 초과':m.slice(0,40)};
async function igCheck(why){if(IG_BUSY)return 0;const A=igAccts().filter(a=>igHttps(a.feed));igSetPut({last:Date.now()});igRender();if(!A.length)return 0;
  IG_BUSY=true;igSpin(true);const added=[],state={};
  /* v180: 계정을 한꺼번에 부르지 않고 한 계정씩 차례로(1.2초 간격) · 실패하면 3초 뒤 한 번만 다시 · 같은 피드 주소는 한 번만 */
  const seenF=new Set(),Q=A.filter(a=>{const k=String(a.feed).replace(/[?#].*$/,'').toLowerCase();if(seenF.has(k))return false;seenF.add(k);return true});
  for(let i=0;i<Q.length;i++){const a=Q[i];if(i)await new Promise(r=>setTimeout(r,Q.length>20?2500:1200));
    for(let t=0;t<2;t++){try{const items=igParse(await igFetch(a.feed));added.push(...igMerge(a.h,items,!a.ok,'feed'));state[a.h]={ok:Date.now(),err:''};break}
      catch(e){state[a.h]={err:igErr(e)};if(t||/HTTP 40[134]/.test(String(e&&e.message||e)))break;await new Promise(r=>setTimeout(r,3000))}}}
  igW(IGK.a,igAccts().map(a=>state[a.h]?{...a,...state[a.h]}:a));IG_BUSY=false;igSpin(false);igAfter(added,why);return added.length}
function igAfter(added,why){if(!added.length){if(why==='manual'){playSfx('tap');toast('새 글이 없어요')}igRender();return}
  let k=0;if(igSet().auto)for(const p of added)if(igSave(p,true))k++;
  if(k){renderCats();render()}playSfx('success');toast(`새글 ${added.length}개${k?` · 레시피 ${k}개를 내 레시피에 저장했어요`:''}`);igEmit('new');const b=$('#igNew');b&&fxPop(b)}
function igSpin(on){const b=$('#igNow');if(!b)return;b.disabled=on;b.textContent=on?'확인 중…':'지금 업데이트'}

/* ── 화면 ── */
const IG_SEC=document.createElement('section');IG_SEC.className='card ig-sec';IG_SEC.id='igSec';IG_SEC.setAttribute('aria-labelledby','igT');
IG_SEC.innerHTML=`<div class="ig-head"><h3 class="t-title" id="igT">팔로우 요리계정</h3><em class="newb" id="igNew" hidden></em>
    <button type="button" class="chip" id="igNow">지금 업데이트</button><button type="button" class="chip" id="igCfgBtn" aria-expanded="false" aria-controls="igCfg">계정·설정</button></div>
  <p class="t-caption" id="igStat"></p><div class="ig-feed" id="igFeed"></div>
  <div class="ig-cfg" id="igCfg" hidden>
    <form class="ig-add" id="igAddA"><input type="text" id="igH" maxlength="80" placeholder="@계정 이름" aria-label="인스타 계정"><input type="url" id="igF" placeholder="피드 주소 https://… (RSS·JSON)" aria-label="피드 주소"><button type="submit" class="chat-send">팔로우</button></form>
    <div class="ig-guide" id="igGuide"><p><b>피드 주소 만드는 법</b> (인스타는 다른 사람 글을 앱이 직접 읽지 못하게 막아서, 인스타 글을 RSS로 바꿔 주는 서비스 주소가 필요해요)</p>
      <ol><li>위에 @계정을 적고 아래 버튼을 누르면 <b>프로필 주소가 복사</b>되고 RSS.app 인스타 피드 만들기 화면이 열려요.</li>
        <li>그 화면 칸에 붙여 넣고 <b>Generate</b>를 눌러요 (무료 플랜은 피드 개수·새로고침 횟수 제한이 있어요).</li>
        <li>나온 피드 주소(<b>https://rss.app/feeds/….xml</b>)를 복사해서 「피드 주소」 칸에 붙여 넣고 팔로우를 눌러요.</li></ol>
      <div class="row"><button type="button" class="chip" id="igMake">프로필 주소 복사 + RSS.app 열기 ↗</button></div>
      <p class="t-caption">인스타 프로필 주소(instagram.com/…)는 피드가 아니라서 그대로는 읽을 수 없어요. 피드가 없으면 아래 「새글 등록」에 캡션을 붙여 넣어도 돼요.</p></div>
    <ul class="ig-accts" id="igAccts"></ul>
    <div class="ig-opts"><label>자동 확인 <select id="igIv"><option value="180">3시간마다</option><option value="360">6시간마다</option><option value="1440">하루 한 번</option><option value="0">끄기</option></select></label>
      <label class="ig-ck"><input type="checkbox" id="igAuto"> 새 레시피는 자동으로 '내 레시피'에 저장</label>
      <label class="ig-ck ig-relay"><input type="checkbox" id="igRelay"> 웹에서 막히면 공개 중계 서버(allorigins·corsproxy)를 거쳐 읽기</label></div>
    <details class="ig-man"><summary>새글 등록 · 가져오기</summary>
      <form id="igManual"><select id="igMA" aria-label="계정"></select><input type="url" id="igMU" placeholder="게시물 주소 (선택)" aria-label="게시물 주소">
        <textarea id="igMC" rows="5" maxlength="2200" placeholder="캡션을 붙여 넣으세요. 재료·만드는 법이 있으면 레시피로 읽어요." aria-label="캡션"></textarea><button type="submit" class="chat-send">등록</button></form></details>
  </div>`;
$('#pgInsta').appendChild(IG_SEC);// 하단 '인스타' 탭 화면
let IG_MORE=false,IG_LASTN=-1;
// 있는 재료 · 없는 재료를 나눠서 보여 줘요 (메뉴추천 카드와 같은 모양)
function igIngs(r){try{const e=ev(r);return `<div class="ig-ings">${ingRow('있는 재료',e.used,'own')}${e.reqMiss.length?ingRow('추가 필요',e.reqMiss.map(nm),'opt'):'<div class="ing"><span class="lab">추가 필요</span><span class="i opt ig-ok">없음 · 바로 만들 수 있어요</span></div>'}${ingRow('있으면 더 좋음',e.optMiss.map(nm).slice(0,4),'opt')}</div>`}catch(x){return ''}}
function igRender(){const P=igPosts(),A=igAccts(),S=igSet();const un=P.filter(p=>!p.seen).length;
  for(const [sel,txt] of [['#igNew',`새글 ${un}`],['#igTabNew',String(un>99?'99+':un)]]){const e=$(sel);if(!e)continue;e.hidden=!un;e.textContent=txt}
  if(IG_LASTN>=0&&un>IG_LASTN){const t=$('#igTabNew');t&&fxPop(t)}IG_LASTN=un;
  $('#igStat').textContent=!A.length?'좋아하는 요리 계정을 팔로우하면 새 레시피가 올라올 때마다 여기로 모여요.'
    :`${A.length}개 계정 팔로우 중 · ${S.last?`마지막 확인 ${igAgo(S.last)}`:'아직 확인 전'}${S.iv?` · ${S.iv>=1440?'하루 한 번':(S.iv/60)+'시간마다'} 자동 확인`:' · 자동 확인 꺼짐'}`;
  /* v169: 「레시피가 아닌 글」이 앞 5칸을 차지해 레시피 카드가 안 보이던 문제 → 레시피 글 중에서 5개(더 보기면 100개) */
  const RP=P.filter(p=>igCardR(p)),NR0=P.filter(p=>!igRecipe(p).r).slice(0,30),L=[...RP.slice(0,IG_MORE?300:10),...NR0];
  // 레시피 글은 메뉴추천과 똑같은 카드로 (사진 · 칩 · 메뉴명 · 한 줄 설명 · 보유 재료/추가 필요). 원문·공유·저장·숨기기는 상세 화면 안에서
  const RC=L.map(p=>({p,r:igCardR(p)})).filter(x=>x.r).filter((x,i,a)=>a.findIndex(y=>y.r.id===x.r.id)===i)/* v140: 같은 레시피 카드는 한 번만 */,NR=NR0;
  igHTML($('#igFeed'),L.length?`<div class="grid ig-grid">${RC.map(({p,r})=>{const e=ev(r),nw=!p.seen||IG_FRESH.has(p.id);let h=card(e,e.reqMiss.length?'up':'ready',false);
      if(nw)h=h.replace('<div class="meta">','<div class="meta"><span class="pill newp">NEW</span>');return h.replace('class="card','class="card ig-card')}).join('')}</div>`
    +(NR.length?`<details class="ig-other"><summary class="t-caption">레시피가 아닌 글 ${NR.length}개</summary><ul>${NR.map(p=>`<li><b>${esc(igWho(p.a))}</b> <span class="t-caption">${igAgo(p.ts)}</span><p>${esc(p.cap.replace(/\s*\n\s*/g,' ').slice(0,90))}${p.cap.length>90?'…':''}</p><span class="ig-oa">${p.url?`<a class="btn--text" href="${esc(p.url)}" target="_blank" rel="noopener">원문 ↗</a>`:''}<button type="button" class="btn--text" data-ighide="${esc(p.id)}">숨기기</button></span></li>`).join('')}</ul></details>`:'')
    +(RP.length>10?`<button type="button" class="btn--text ig-more" id="igMore">${IG_MORE?'접기':`이전 글 더 보기 (${Math.min(300,RP.length)-10})`}</button>`:'')
    :`<p class="t-caption ig-empty">${A.length?'아직 가져온 글이 없어요. 「지금 업데이트」를 눌러 보세요.':'「계정·설정」에서 요리 계정을 팔로우해 보세요.'}</p>`);
  pxPaint(IG_SEC);
  igHTML($('#igAccts'),A.map(a=>`<li><a href="${igIsYt(a.h)?esc(a.home||'https://www.youtube.com/'):`https://www.instagram.com/${esc(a.h)}/`}" target="_blank" rel="noopener">${esc(igWho(a.h))}</a>
    <span class="t-caption">${!a.feed?'⚠ 피드 주소 없음 · 위 안내대로 만들어 넣어 주세요':a.err?'⚠ '+esc(a.err):a.ok?'✓ 연결됨 · '+igAgo(a.ok):'확인 전'}${a.feed?`<span class="ig-feedurl">${esc(a.feed)}</span>`:''}</span>
    <span class="ig-ab">${a.feed?`<button type="button" class="btn--text" data-igtest="${esc(a.h)}">연결 테스트</button>`:''}<button type="button" class="btn--text" data-igedit="${esc(a.h)}">${a.feed?'주소 바꾸기':'피드 주소 넣기'}</button><button type="button" class="btn--text" data-igunf="${esc(a.h)}">언팔로우</button></span>
    ${IG_DIAG[a.h]?`<ul class="ig-diag">${IG_DIAG[a.h]}</ul>`:''}</li>`).join('')||'<li class="t-caption">팔로우한 계정이 없어요.</li>');
  $('#igIv').value=String(S.iv);$('#igAuto').checked=!!S.auto;$('#igRelay').checked=S.relay!==false;igPool();
  const keep=$('#igMA').value;$('#igMA').innerHTML=A.map(a=>`<option value="${esc(a.h)}">${esc(igWho(a.h))}</option>`).join('')+'<option value="">직접 입력한 글</option>';if(keep!==undefined)$('#igMA').value=keep||(A[0]?A[0].h:'')}
igSub(why=>{igRender();if(/new|storage:fridge-chef-ig-posts/.test(why)&&TAB==='insta')igWatch()});

/* 보고 있으면 '읽음': 인스타 화면에서 카드가 2초 보이면 새글 뱃지를 지워요(이번에 본 글은 NEW 표시 유지) */
let IG_SEEN_T=0;const IG_IO='IntersectionObserver' in window?new IntersectionObserver(es=>{const on=es.some(e=>e.isIntersecting);clearTimeout(IG_SEEN_T);
  if(on&&TAB==='insta'&&!document.hidden)IG_SEEN_T=setTimeout(igSeenAll,2000)},{threshold:.35}):null;
function igWatch(){if(IG_IO){IG_IO.unobserve(IG_SEC);IG_IO.observe(IG_SEC)}}
function igSeenAll(){const P=igPosts();let n=0;for(const p of P)if(!p.seen){p.seen=true;IG_FRESH.add(p.id);n++}if(n){igW(IGK.p,P);igRender()}}
igWatch();
const _goIg=go;go=function(t){const was=TAB;_goIg.apply(this,arguments);if(was==='insta'&&t!=='insta'){IG_FRESH=new Set();igRender()}if(t==='insta'){igRender();igWatch()}};

/* 조작 */
$('#igNow').addEventListener('click',e=>{playSfx('tap');fxPop(e.currentTarget);if(!igAccts().some(a=>igHttps(a.feed))){toast('피드 주소가 있는 계정이 없어요. 「계정·설정」에서 넣어 주세요');return}igCheck('manual')});
$('#igCfgBtn').addEventListener('click',e=>{const c=$('#igCfg');c.hidden=!c.hidden;e.currentTarget.setAttribute('aria-expanded',String(!c.hidden));e.currentTarget.setAttribute('aria-pressed',String(!c.hidden));playSfx('select');if(!c.hidden)fxPop(c)});
$('#igAddA').addEventListener('submit',e=>{e.preventDefault();let fRaw=$('#igF').value.trim();
  if(/instagram\.com\//i.test(fRaw)){if(!$('#igH').value.trim())$('#igH').value=igHandle(fRaw);fRaw='';$('#igF').value='';playSfx('error');toast('인스타 프로필 주소는 피드가 아니에요. 아래 안내대로 피드 주소를 만들어 주세요');const g=$('#igGuide');g&&fxShake(g)}
  const h=igHandle($('#igH').value),f=igHttps(fRaw);
  if(!h){fxShake($('#igH'));playSfx('error');toast('계정 이름을 확인해 주세요 (예: @drrk_chair)');return}
  if(fRaw&&!f){fxShake($('#igF'));playSfx('error');toast('피드 주소는 https:// 로 시작해야 해요');return}
  const A=igAccts();const o=A.find(a=>a.h===h);if(!o&&A.length>=IG_MAXA){toast(`계정은 ${IG_MAXA}개까지 팔로우할 수 있어요`);return}
  if(o){o.feed=f||o.feed;o.err='';if(f)o.ok=0}else A.push({h,feed:f,ok:0,err:''});delete IG_DIAG[h];igW(IGK.a,A);$('#igH').value='';$('#igF').value='';playSfx('success');toast(`@${h} 팔로우했어요`);igRender();if(f)igCheck('follow')});
$('#igIv').addEventListener('change',e=>{igSetPut({iv:+e.target.value,iv6:1});playSfx('select');igRender()});
$('#igRelay').addEventListener('change',e=>{igSetPut({relay:e.target.checked});playSfx('select')});
$('#igMake').addEventListener('click',async()=>{const h=igHandle($('#igH').value)||(igAccts().find(a=>!a.feed)||{}).h;const u=h?`https://www.instagram.com/${h}/`:'';
  if(u){try{await copyText(u)}catch(e){}toast(`${u} 를 복사했어요. 열린 화면에 붙여 넣어 주세요`)}else toast('먼저 위에 @계정을 적어 주세요');playSfx('copy');window.open('https://rss.app/rss-feed/create-instagram-rss-feed','_blank','noopener')});
$('#igAuto').addEventListener('change',e=>{igSetPut({auto:e.target.checked});playSfx('select');toast(e.target.checked?'새 레시피를 자동으로 저장할게요':'자동 저장을 껐어요')});
$('#igManual').addEventListener('submit',e=>{e.preventDefault();const cap=$('#igMC').value.trim(),url=$('#igMU').value.trim();
  if(!cap){fxShake($('#igMC'));playSfx('error');return}if(url&&!igHttps(url)){fxShake($('#igMU'));toast('게시물 주소는 https:// 로 시작해야 해요');return}
  const h=$('#igMA').value||igHandle((url.match(/instagram\.com\/([\w.]+)/)||[])[1])||'me';const add=igMerge(h,[{id:url||cap.slice(0,200),url,cap,ts:Date.now()}],false,'manual');
  if(!add.length){toast('이미 등록된 글이에요');return}$('#igMC').value='';$('#igMU').value='';igAfter(add,'manual')});
IG_SEC.addEventListener('click',e=>{const P=()=>igPosts();
  const s=e.target.closest('[data-igsave]');if(s){const p=P().find(x=>x.id===s.dataset.igsave);if(p&&igSave(p,false)){igRender();const b=IG_SEC.querySelector(`[data-igp="${CSS.escape(p.id)}"] [data-igopen]`);b&&fxPop(b)}return}
  const o=e.target.closest('[data-igopen]');if(o){playSfx('select');igOpenRecipe(o.dataset.igopen);return}
  const v=e.target.closest('[data-igview]');if(v){const p=P().find(x=>x.id===v.dataset.igview);if(!p)return;if(igIsSaved(p)){igOpenRecipe(p.saved);return}playSfx('select');
    const {r}=igRecipe(p);const e2=ev(r);toast(e2.reqMiss.length?`없는 재료: ${e2.reqMiss.map(nm).join(', ')}`:'지금 냉장고 재료로 다 만들 수 있어요!');fxPop(v);return}
  const hd=e.target.closest('[data-ighide]');if(hd){igW(IGK.p,P().filter(x=>x.id!==hd.dataset.ighide));playSfx('reject');igRender();return}
  const te=e.target.closest('[data-igtest]');if(te){igTest(te.dataset.igtest);return}
  const ed=e.target.closest('[data-igedit]');if(ed){const a=igAccts().find(x=>x.h===ed.dataset.igedit);$('#igH').value=a?a.h:'';$('#igF').value=a&&a.feed||'';$('#igF').focus();$('#igAddA').scrollIntoView({block:'center'});playSfx('select');return}
  const u=e.target.closest('[data-igunf]');if(u){const h=u.dataset.igunf;igW(IGK.a,igAccts().filter(a=>a.h!==h));igW(IGK.p,P().filter(p=>p.a!==h||igIsSaved(p)));playSfx('reject');toast(`@${h} 언팔로우했어요`);igRender();return}
  if(e.target.closest('#igMore')){IG_MORE=!IG_MORE;playSfx('select');igRender()}});

/* 자동 확인: 시작 · 화면 복귀 · 주기 (여러 탭이 같이 열려 있어도 '마지막 확인 시각'을 같이 봐서 한 번만) */
function igMaybe(why,gap){const s=igSet();if(!s.iv)return;if(Date.now()-(s.lastAuto||0)>=(s.iv||1440)*60000){igSetPut({lastAuto:Date.now()});igCheck(why)}}/* v164: 앱 시작 · 화면 복귀 때 마지막 자동 확인이 하루 지났으면 한 번. 「지금 업데이트」는 언제든 바로 */
document.addEventListener('visibilitychange',()=>{if(!document.hidden){igMaybe('focus');igRender()}});
window.addEventListener('focus',()=>igMaybe('focus'));
setInterval(()=>{const s=igSet();if(s.iv&&!document.hidden)igMaybe('poll',s.iv*60000)},20000);
setTimeout(()=>igMaybe('start',30000),1500);
igRender();

/* 레시피 상세: 조리 순서의 'N분'을 누르면 멀티 타이머에 바로 추가 */
const _rdIg=renderDetail;renderDetail=function(e){_rdIg.apply(this,arguments);const ol=document.querySelector('#detail .steps');if(!e||!ol)return;const nm0=String(e.r.name||'').slice(0,7).trim();
  const w=document.createTreeWalker(ol,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())ns.push(w.currentNode);
  for(const n of ns){if(n.parentElement.closest('button,a,.eye'))continue;const t=n.nodeValue;if(!/\d\s*분/.test(t))continue;
    const sp=document.createElement('span');sp.innerHTML=esc(t).replace(/(\d{1,3})\s*분(?:\s*(\d{1,2})\s*초)?/g,(m,a,b)=>`<button type="button" class="tlink" data-tsec="${(+a)*60+(+b||0)}" data-tname="${esc(nm0+' '+a+'분')}" aria-label="${esc(m)} 타이머 시작">⏱ ${esc(m)}</button>`);n.replaceWith(sp)}};
document.addEventListener('click',e=>{const b=e.target.closest('.tlink[data-tsec]');if(!b)return;const s=+b.dataset.tsec;if(!(s>0&&s<=180*60))return;tAdd(b.dataset.tname,s);timerOpen(true);fxPop(b);toast(`${b.dataset.tname} 타이머를 시작했어요`)});

/* ── 연결 테스트: 어느 단계에서 막히는지 보여 줘요 ── */
async function igTest(h){const a=igAccts().find(x=>x.h===h);if(!a||!a.feed)return;playSfx('tap');IG_DIAG[h]='<li>확인 중…</li>';igRender();
  const log=[],row=(t,ok,m)=>`<li>${ok?'✓':'✗'} ${esc(t)}${m?' — '+esc(m):''}</li>`;let out='',n=0,k=0,okAll=false;
  out+=row('주소 형식',!!igHttps(a.feed),igHttps(a.feed)?'':'https:// 로 시작해야 해요');
  let shown=false;try{const txt=await igFetch(a.feed,log);out+=log.map(x=>row(x[0],x[1],x[2])).join('');shown=true;
    const items=igParse(txt);n=items.length;k=items.filter(it=>igRecipe({id:'t'+Math.random(),a:h,cap:String(it.cap||''),url:''}).r).length;
    out+=row('피드 읽기',n>0,n?`글 ${n}개 · 그중 레시피 ${k}개`:'글이 없어요');okAll=n>0;
    if(n){const add=igMerge(h,items,!a.ok,'feed');igW(IGK.a,igAccts().map(x=>x.h===h?{...x,ok:Date.now(),err:''}:x));if(add.length)igAfter(add,'test')}}
  catch(e){out+=(shown?'':(e.log||log).map(x=>row(x[0],x[1],x[2])).join(''))+row('피드 읽기',false,igErr(e));
    if(!window.FridgeBridge&&!igSet().relay)out+='<li>→ 「공개 중계 서버」를 켜거나 앱(APK)에서 열어 보세요</li>';
    igW(IGK.a,igAccts().map(x=>x.h===h?{...x,err:igErr(e)}:x))}
  IG_DIAG[h]=out;playSfx(okAll?'success':'error');toast(okAll?`@${h} 연결됐어요`:`@${h} 연결 실패 · 단계별 결과를 확인해 주세요`);igRender()}

/* ── 인스타 레시피를 메뉴추천에도: 읽어 온 레시피 글을 추천 목록(ALL)에 같이 넣어요 ── */
function igPool(){const L=[];for(const p of igPosts()){if(igIsSaved(p))continue;const {r}=igRecipe(p);if(!r)continue;
    L.push({...r,id:'ig-'+igHash(p.id),mine:false,ig:true,igp:p.id})}
  const sig=L.map(r=>r.id).join(',');if(sig===IG_POOLSIG)return;IG_POOLSIG=sig;IGR=L;ALLING=null;
  if(st.sel&&String(st.sel).startsWith('ig-')&&!L.some(r=>r.id===st.sel))st.sel=null;
  if(TAB==='recipe'||TAB==='fridge'){renderCats();render()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-igkeep]');if(!b)return;const p=igPosts().find(x=>x.id===b.dataset.igkeep);if(!p)return;
  if(igSave(p,false)){const {r}=igRecipe(p);igPool();st.sel=r.id;render();const d=$('#detail');d&&d.scrollIntoView({block:'start'})}});
igPool();

/* ════ 쉬운 연결: 붙여넣기 한 칸 ════
   무엇을 붙여 넣든 알아서 판단해요.
   · RSS/JSON 피드 주소 → 피드를 읽어 계정 이름을 찾아 바로 팔로우 + 글 가져오기
   · 인스타 프로필 주소나 @계정 → 팔로우 목록에 넣고, 피드 만들기 안내(프로필 주소 자동 복사)
   · 게시물 캡션(+게시물 주소) → 그 글을 바로 가져와 레시피로 읽기
   갤럭시에서 홈 화면에 설치한 웹앱은 인스타·브라우저의 [공유] → 냉털셰프로 바로 보낼 수 있어요(manifest share_target). */
let IG_PEND='';
IG_SEC.querySelector('.ig-head').insertAdjacentHTML('afterend',`<div class="ig-quick" id="igQuick">
  <p class="ig-qt"><b>붙여넣기 한 번으로 연결</b><span class="t-caption">인스타 프로필 주소 · 게시물 캡션 · 피드 주소 아무거나</span></p>
  <textarea id="igPaste" rows="3" maxlength="2400" placeholder="예) https://www.instagram.com/요리계정/&#10;https://www.youtube.com/@요리채널  (유튜브 채널·영상 주소도 돼요)&#10;또는 인스타 캡션을 그대로 붙여 넣기 · https://rss.app/feeds/….xml" aria-label="붙여 넣을 내용"></textarea>
  <div class="ig-qrow"><button type="button" class="chip" id="igClip">클립보드에서 붙여넣기</button><button type="button" class="chat-send" id="igGo">연결하기</button></div>
  <div class="ig-qmsg" id="igQMsg" role="status" aria-live="polite"></div></div>`);
const igMsg=(h,ok)=>{const e=$('#igQMsg');e.innerHTML=h;e.dataset.ok=ok?'1':'0';h&&fxPop(e)};
const IG_NOT_HANDLE=/^(p|reel|reels|explore|stories|tv|accounts|direct)$/i;
function igFeedHandle(txt){const s=String(txt||'').slice(0,5000);let m=s.match(/instagram\.com\/([\w.]{1,30})(?=[\/"'<\s?])/i);
  if(m&&!IG_NOT_HANDLE.test(m[1]))return m[1].toLowerCase();m=s.match(/@([\w.]{2,30})/);return m?m[1].toLowerCase():''}
async function igSmart(raw){const t=String(raw||'').trim();
  if(!t){fxShake($('#igPaste'));playSfx('error');igMsg('붙여 넣은 내용이 없어요.');return}
  const urls=t.match(/https?:\/\/[^\s<>"']+/g)||[],igu=urls.find(u=>/instagram\.com|instagr\.am/i.test(u)),feed=urls.find(u=>!/instagram\.com|instagr\.am/i.test(u));
  const rest=t.replace(/https?:\/\/[^\s<>"']+/g,'').trim();
  // ⓪ 유튜브: 채널 주소면 팔로우, 영상 주소면 그 영상 레시피를 바로 가져와요
  const ytu=urls.find(u=>/(?:youtube\.com|youtu\.be)\//i.test(u));
  if(ytu){$('#igGo').disabled=true;try{await ytSmart(ytu)}finally{$('#igGo').disabled=false}return}
  // ① 피드 주소
  if(feed&&rest.length<30){const f=igHttps(feed.replace(/^http:/i,'https:'));if(!f){igMsg('주소를 확인해 주세요.');playSfx('error');return}
    igMsg('피드를 확인하는 중…',1);$('#igGo').disabled=true;
    try{const txt=await igFetch(f),items=igParse(txt);if(!items.length)throw new Error('글이 없는 피드예요');
      const want=igHandle(rest)||IG_PEND;let h=igFeedHandle(txt)||want||('feed'+igHash(f).slice(0,5));
      let A=igAccts();if(want&&want!==h)A=A.filter(a=>!(a.h===want&&!a.feed));const o=A.find(a=>a.h===h);
      if(o){o.feed=f;o.err=''}else{if(A.length>=IG_MAXA)throw new Error(`계정은 ${IG_MAXA}개까지예요`);A.push({h,feed:f,ok:0,err:''})}igW(IGK.a,A);
      const add=igMerge(h,items,!(o&&o.ok),'feed');igW(IGK.a,igAccts().map(a=>a.h===h?{...a,ok:Date.now(),err:''}:a));IG_PEND='';
      const rc=igPosts().filter(p=>p.a===h&&igRecipe(p).r).length;$('#igPaste').value='';
      igMsg(`✓ <b>@${esc(h)}</b> 연결 완료! 글 ${items.length}개 중 레시피 <b>${rc}개</b>가 메뉴추천에 들어갔어요. 앞으로 새 글은 자동으로 확인해요.`,1);
      if(add.length)igAfter(add,'test');else{playSfx('success');igRender()}}
    catch(e){igMsg(`✗ 피드를 읽지 못했어요 (${esc(igErr(e))}). RSS.app에서 복사한 주소가 맞는지 확인해 주세요.`);playSfx('error')}
    $('#igGo').disabled=false;return}
  // ② 캡션(+게시물 주소)
  const isPost=igu&&/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\//i.test(igu);
  if(rest.length>=20){let h=igHandle(((igu||'').match(/instagram\.com\/([\w.]+)\/(?:p|reel)\//i)||[])[1]);if(!h||IG_NOT_HANDLE.test(h))h=igFeedHandle(rest)||$('#igMA').value||'me';
    if(h!=='me'&&!igAccts().some(a=>a.h===h)){const A=igAccts();if(A.length<IG_MAXA){A.push({h,feed:'',ok:0,err:''});igW(IGK.a,A)}}
    const add=igMerge(h,[{id:(isPost?igu:'')||rest.slice(0,200),url:isPost?igu:'',cap:rest,ts:Date.now()}],false,'manual');
    if(!add.length){igMsg('이미 가져온 글이에요.');playSfx('tap');return}
    const {r}=igRecipe(add[0]);$('#igPaste').value='';igAfter(add,'manual');
    igMsg(r?`✓ 레시피로 읽었어요: <b>${esc(r.name)}</b> (재료 ${r.req.length}개) → 메뉴추천 「팔로우한 계정 레시피」에 들어갔어요.`:'✓ 글을 가져왔어요. 다만 재료·만드는 법이 없어서 레시피로는 읽지 못했어요.',1);return}
  if(isPost){igMsg('게시물 주소만으로는 내용을 읽을 수 없어요(인스타가 막아요). 인스타에서 <b>캡션을 길게 눌러 복사</b>한 뒤, 주소와 함께 붙여 넣어 주세요.');playSfx('error');return}
  // ③ 프로필 주소 / @계정
  const h=igHandle(igu||t);
  if(h&&!IG_NOT_HANDLE.test(h)){const A=igAccts();if(!A.some(a=>a.h===h)){if(A.length>=IG_MAXA){igMsg(`계정은 ${IG_MAXA}개까지 팔로우할 수 있어요.`);return}A.push({h,feed:'',ok:0,err:''});igW(IGK.a,A)}
    IG_PEND=h;let copied=false;try{await copyText(`https://www.instagram.com/${h}/`);copied=true}catch(e){}$('#igPaste').value='';
    igMsg(`<b>@${esc(h)}</b>을(를) 팔로우 목록에 넣었어요. 새 글을 자동으로 받으려면 <b>피드 주소</b>가 하나 필요해요 (인스타가 앱의 직접 읽기를 막아서요).
      <ol><li>아래 버튼을 누르고, 열린 RSS.app 칸에 <b>붙여넣기</b> → Generate${copied?' (프로필 주소는 방금 복사해 뒀어요)':''}</li><li>나온 피드 주소를 복사해서 <b>이 칸에 다시 붙여 넣고 「연결하기」</b>를 누르면 끝!</li></ol>
      <button type="button" class="chip" id="igMake2">RSS.app 열기 ↗</button><p class="t-caption">피드 없이도, 마음에 드는 게시물 캡션을 복사해 이 칸에 붙여 넣으면 바로 레시피로 들어가요.</p>`,1);
    playSfx('select');igRender();return}
  igMsg('무엇인지 알아보지 못했어요. 인스타 프로필 주소, 게시물 캡션, 피드 주소 중 하나를 붙여 넣어 주세요.');playSfx('error')}
$('#igGo').addEventListener('click',()=>{playSfx('tap');igSmart($('#igPaste').value)});
$('#igClip').addEventListener('click',async()=>{try{const t=await navigator.clipboard.readText();if(!t||!t.trim()){toast('클립보드가 비어 있어요');return}$('#igPaste').value=t;playSfx('select');igSmart(t)}
  catch(e){$('#igPaste').focus();toast('칸을 길게 눌러 「붙여넣기」를 해 주세요')}});
IG_SEC.addEventListener('click',e=>{if(e.target.closest('#igMake2')){playSfx('copy');window.open('https://rss.app/rss-feed/create-instagram-rss-feed','_blank','noopener')}});
// 공유로 들어온 경우(?share_text=…&share_url=…)
(function(){const q=new URLSearchParams(location.search),txt=[q.get('share_title'),q.get('share_text'),q.get('share_url')].filter(Boolean).join('\n').trim();if(!txt)return;
  try{history.replaceState(null,'',location.pathname)}catch(e){}setTimeout(()=>{go('insta');$('#igPaste').value=txt;igSmart(txt)},300)})();

/* ════ 메뉴추천: 「팔로우한 계정 레시피」 칸 ════ 인스타에서 읽은 레시피(저장 전·저장한 것)를 지금 재료로 가까운 순서로 4개 */
const IGREC=document.createElement('div');IGREC.className='sec ig-rec';IGREC.id='igRec';IGREC.dataset.en='Following';
IGREC.innerHTML='<div class="plan-h"><h2>팔로우한 계정 레시피</h2><button type="button" class="ghost" id="igRecMore">인스타 탭 ›</button></div><p class="sub" id="igRecS"></p><div class="grid" id="igRecG"></div>';
{const rd=$('#ready'),sec=rd&&rd.closest('.sec');sec?sec.before(IGREC):document.querySelector('.res').appendChild(IGREC)}
function igRecRender(){const G=$('#igRecG');if(!G)return;const L=[...IGR,...MY.filter(r=>r.from||String(r.id).startsWith('my-ig-'))];
  if(!L.length){$('#igRecS').textContent='인스타 요리 계정을 연결하면, 그 계정이 올린 레시피가 여기 떠요.';G.innerHTML='<button type="button" class="chip ig-rec-go" id="igRecGo">인스타 연결하러 가기</button>';return}
  const E=L.map(r=>ev(r)).sort((a,b)=>a.reqMiss.length-b.reqMiss.length||(b.r.ig?1:0)-(a.r.ig?1:0)).slice(0,4);
  $('#igRecS').textContent=`팔로우한 계정 레시피 ${L.length}개 중, 지금 냉장고 재료로 만들기 쉬운 순서예요.`;
  G.innerHTML=E.map(e=>card(e,e.reqMiss.length?'up':'ready',false)).join('')}
IGREC.addEventListener('click',e=>{if(e.target.closest('#igRecMore,#igRecGo')){playSfx('select');go('insta');setTimeout(()=>{const p=$('#igPaste');p&&p.focus({preventScroll:true});$('#igQuick').scrollIntoView({block:'center'})},80)}});
const _renderIg=render;render=function(){_renderIg.apply(this,arguments);igRecRender();if(TAB==='insta')igRender()};// 냉장고가 바뀌면 인스타 탭의 있는/없는 재료도 다시
igRecRender();

// v68: 이미 받아 둔 글도 피드·릴스 표지 사진으로 바꾸려고, 업데이트 후 한 번은 바로 피드를 다시 읽어요
if(!localStorage.getItem('fridge-chef-ig-cover-v427')&&igAccts().some(a=>igHttps(a.feed)))setTimeout(async()=>{try{await igCheck('cover')}catch(e){}try{localStorage.setItem('fridge-chef-ig-cover-v427','1')}catch(e){}igThumbRun()},3000);
setTimeout(igThumbRun,2500);setInterval(()=>{if(!document.hidden)igThumbRun()},10*60*1000);

/* ── 유튜브 레시피 연동 ──
   · 채널 주소(youtube.com/@이름, /channel/UC…)를 붙여 넣으면 → 채널 번호를 찾아 유튜브 공식 피드(videos.xml)로 팔로우해요.
     새 영상의 제목·설명(재료·만드는 법)을 읽어 레시피로 넣고, 영상 대표 이미지(썸네일)가 사진이 돼요.
   · 영상 주소(watch?v=, youtu.be/, shorts/)를 붙여 넣으면 → 그 영상 하나를 바로 레시피로 가져오고, 채널도 함께 팔로우해요.
   · 인스타처럼 RSS.app이 필요 없어요. */
const ytVid=u=>{const m=String(u).match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/|\/embed\/)([\w-]{11})/);return m?m[1]:''};
const ytFeedOf=id=>`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`;
function ytUnesc(s){try{return JSON.parse('"'+s+'"')}catch(e){return String(s||'').replace(/\\n/g,'\n').replace(/\\"/g,'"')}}
function ytChanFromHtml(h){const m=h.match(/"(?:channelId|externalId|browseId)":"(UC[\w-]{22})"/)||h.match(/youtube\.com\/channel\/(UC[\w-]{22})/);return m?m[1]:''}
function ytNameFromHtml(h){const m=h.match(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)/i)||h.match(/"ownerChannelName":"([^"]+)"/)||h.match(/"author":"([^"]+)"/);return m?ytUnesc(m[1]).replace(/&amp;/g,'&').slice(0,40):''}
async function ytFollow(chan,name,home){const h='yt_'+chan.slice(2,14).toLowerCase(),f=ytFeedOf(chan);let A=igAccts();const o=A.find(a=>a.h===h);
  const ft=await igFetch(f),items=igParse(ft);if(!name){const m=String(ft).match(/<title>([^<]{1,60})<\/title>/);if(m)name=m[1].replace(/&amp;/g,'&').trim()}
  if(o){o.feed=f;o.err='';o.name=name||o.name;o.home=home||o.home}else{if(A.length>=IG_MAXA)throw new Error(`계정은 ${IG_MAXA}개까지예요`);A.push({h,feed:f,ok:0,err:'',name:name||'유튜브 채널',home:home||`https://www.youtube.com/channel/${chan}`,yt:1})}
  igW(IGK.a,A);const add=igMerge(h,items,!(o&&o.ok),'feed');igW(IGK.a,igAccts().map(a=>a.h===h?{...a,ok:Date.now(),err:''}:a));return {h,items,add}}
async function ytSmart(u){const vid=ytVid(u);
  if(vid){igMsg('유튜브 영상을 읽는 중…',1);
    const {title,desc,chan,name}=await ytVideoInfo(vid);
    if(!title&&!desc){igMsg('영상 내용을 읽지 못했어요(유튜브가 잠시 막았을 수 있어요). 영상 <b>설명란을 복사</b>해서 주소와 함께 붙여 넣어 주세요.');playSfx('error');return}
    let h='me';if(chan){try{h=(await ytFollow(chan,name)).h}catch(e){}}
    const add=igMerge(h,[{id:'yt:video:'+vid,url:`https://www.youtube.com/watch?v=${vid}`,cap:(title+'\n'+desc).trim(),img:`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,ts:Date.now()}],false,'manual');
    $('#igPaste').value='';const p=add[0]||igPosts().find(x=>x.id.endsWith(':'+igHash('yt:video:'+vid)));const r=p&&igRecipe(p).r;
    if(add.length)igAfter(add,'manual');else igRender();
    igMsg(r?`✓ 유튜브 레시피로 읽었어요: <b>${esc(r.name)}</b> (재료 ${r.req.length}개)${h!=='me'?` · <b>${esc(igWho(h))}</b> 채널도 팔로우했어요`:''}`:'✓ 영상을 가져왔어요. 다만 설명란에 재료·만드는 법이 없어서 레시피로는 읽지 못했어요.',1);playSfx('success');return}
  // 채널 주소
  igMsg('유튜브 채널을 찾는 중…',1);let chan=(String(u).match(/\/channel\/(UC[\w-]{22})/)||[])[1]||'',name='',home=String(u).split(/[?#]/)[0];
  try{const html=String(await igFetch(home));if(!chan)chan=ytChanFromHtml(html);name=ytNameFromHtml(html)}catch(e){}
  if(!chan){igMsg('채널을 찾지 못했어요. 채널 주소(예: https://www.youtube.com/@채널이름)가 맞는지 확인해 주세요.');playSfx('error');return}
  try{const {h,items}=await ytFollow(chan,name,home);$('#igPaste').value='';const rc=igPosts().filter(p=>p.a===h&&igRecipe(p).r).length;
    igMsg(rc?`✓ <b>${esc(igWho(h))}</b> 유튜브 채널 연결 완료! 최근 영상 ${items.length}개 중 레시피 <b>${rc}개</b>가 메뉴추천에 들어갔어요. 새 영상은 자동으로 확인해요.`:`✓ <b>${esc(igWho(h))}</b> 채널을 연결했고 최근 영상 ${items.length}개를 가져왔어요. 다만 이 채널은 영상 <b>설명란에 재료·만드는 법을 쓰지 않아서</b> 레시피로 읽을 수 있는 영상이 없어요. 영상은 아래 「레시피가 아닌 글」에서 볼 수 있고, 새 영상 설명란에 레시피가 있으면 자동으로 들어와요.`,1);playSfx('success');igRender();typeof render==='function'&&render()}
  catch(e){igMsg(`✗ 채널 영상 목록을 읽지 못했어요 (${esc(igErr(e))}). 잠시 뒤 다시 해 주세요.`);playSfx('error')}}

// 유튜브 영상 하나의 제목·설명·채널 (영상 페이지에서 읽어요)
async function ytVideoInfo(vid){let html='';try{html=String(await igFetch(`https://www.youtube.com/watch?v=${vid}`))}catch(e){}
  const tm=html.match(/"title":"((?:[^"\\]|\\.)*)","lengthSeconds"/)||html.match(/<meta[^>]+name=["']title["'][^>]*content=["']([^"']+)/i),dm=html.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/);
  return {title:tm?ytUnesc(tm[1]).replace(/&amp;/g,'&'):'',desc:dm?ytUnesc(dm[1]):'',chan:ytChanFromHtml(html),name:ytNameFromHtml(html.replace(/<meta[^>]+property=["']og:title["'][^>]*>/i,''))}}

// 예전에 저장해 둔 인스타·유튜브 레시피도 새 규칙으로 다시 읽어요 (원래 글이 있으면 다시 해석, 없으면 이름만 다듬기)
(function igFixSaved(){let ch=0;const P=igPosts();
  MY.forEach((r,i)=>{if(!/instagram\.com|instagr\.am|youtu/i.test(r.src||'')&&!r.from)return;
    /* v141: 프로필(embed)로 팔로우한 계정 레시피는 igembed.js 규칙으로 읽어야 해서 여기선 건드리지 않아요 · 같은 주소의 글이 여러 개면(레시피 여러 개인 글) 저장 표시로만 짝지어요 */
    if(r.from&&igAccts().some(a=>a.h===r.from&&/\/embed\/?$/.test(a.feed||'')))return;
    const p=P.find(x=>x.saved&&x.saved===r.id)||(P.filter(x=>x.url&&x.url===r.src).length===1?P.find(x=>x.url===r.src):null);
    let req=r.req,opt=r.opt;if(p){const f=igRecipe(p).r;if(f){req=f.req;opt=f.opt}}
    req=ingList(req).filter(g=>g.split('|').some(x=>igKnown(x)));opt=ingList(opt).filter(g=>g.split('|').some(x=>igKnown(x)));
    if(JSON.stringify(req)!==JSON.stringify(r.req)||JSON.stringify(opt)!==JSON.stringify(r.opt)){MY[i]={...r,req,opt};ch++}});
  if(ch){saveMy();ALLING=null;typeof render==='function'&&render()}})();

/* ── 인스타 탭 카드 → 레시피 상세 ── */
document.addEventListener('click',e=>{const c=e.target.closest('#igFeed .card[data-id]');if(!c)return;
  const f=e.target.closest('[data-fav]');if(f){e.stopPropagation();toggleFav(f.dataset.fav);igRender();return}
  if(e.target.closest('input,select,label,button:not(.card)'))return;playSfx('select');fxPop(c);igOpenRecipe(c.dataset.id)});
document.addEventListener('keydown',e=>{const c=e.target.closest('#igFeed .card[data-id]');if(!c||e.target!==c||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();c.click()});

/* ── 레시피 상세: 인스타·유튜브 레시피는 「원문 보기 · 공유하기 · 내 레시피로 저장 · 이 글 숨기기」를 상세 안에 모아요 ── */
/* v165: 글 목록을 한 번만 읽어 색인으로 찾아요. 같은 주소 글이 여러 개일 때 레시피를 다시 해석하던 방식이
   (글 A 해석 → 글 B 해석 → 다시 글 A …) 끝없이 맴돌아 글이 많으면 앱이 멈췄어요 → 이름이 캡션에 들어 있는 글로 골라요 */
let IG_POIX={raw:null};
function igPoIx(){let raw='';try{raw=localStorage.getItem(IGK.p)||''}catch(e){}if(raw===IG_POIX.raw)return IG_POIX;const ix={raw,id:new Map(),sv:new Map(),url:new Map()};
  for(const p of igPosts()){ix.id.set(p.id,p);if(p.saved)ix.sv.set(p.saved,p);if(p.url){const L=ix.url.get(p.url)||[];L.push(p);ix.url.set(p.url,L)}}IG_POIX=ix;return ix}
let IG_POBUSY=0;
const igPostOf=r=>{if(!r)return null;const ix=igPoIx();const a=(r.igp&&ix.id.get(r.igp))||ix.sv.get(r.id);if(a)return a;if(!r.src)return null;const S=ix.url.get(r.src)||[];if(S.length<=1)return S[0]||null;
  const nk=x=>String(x||'').replace(/\s+/g,'');const n=nk(r.name);let p=S.find(q=>q.rx&&nk(q.rx.name)===n)||S.find(q=>n&&nk(q.cap).includes(n));
  if(!p&&!IG_POBUSY){IG_POBUSY++;try{p=S.find(q=>{const x=igRecipe(q).r;return x&&nk(x.name)===n})}finally{IG_POBUSY--}}return p||S[0]};/* v141: 같은 주소 글이 여러 개면 이름이 맞는 글 */
{const _rdIg=renderDetail;renderDetail=function(e){_rdIg.apply(this,arguments);const r=e&&e.r;const soc=!!r&&(r.ig||/instagram\.com|instagr\.am|youtu/i.test(r.src||'')||(typeof socIsBlog==='function'&&socIsBlog(r.from)));$('#detail').dataset.soc=soc?'1':'';if(!soc)return;
  const d=$('#detail'),p=igPostOf(r),yt=/youtu/i.test(r.src||''),saved=!r.ig||(p&&igIsSaved(p));d.querySelectorAll('.sh-share').forEach(b=>b.remove());
  const acts=`<div class="ig-dacts" role="group" aria-label="${typeof socKind==='function'?socKind(r):yt?'유튜브':'인스타'} 레시피">${r.src?`<a class="chip ig-dsrc" href="${esc(r.src)}" target="_blank" rel="noopener" data-igdsrc>${yt?'유튜브로 보기':'원문 보기'} ↗</a>`:''}<button type="button" class="chip" data-igdshare="${esc(r.id)}">공유하기</button>${saved?'<span class="chip ig-dsaved" aria-disabled="true">✓ 내 레시피에 저장됨</span>':p?`<button type="button" class="chip" data-igdsave="${esc(p.id)}">내 레시피로 저장</button>`:''}${p?`<button type="button" class="btn--text" data-igdhide="${esc(p.id)}">이 글 숨기기</button>`:''}</div>`;
  const h=d.querySelector('.dh .meta')||d.querySelector('.dh');if(h)h.insertAdjacentHTML('afterend',acts);else d.insertAdjacentHTML('afterbegin',acts)}}
document.addEventListener('click',e=>{
  const sh=e.target.closest('#detail [data-igdshare]');if(sh){const r=findR(sh.dataset.igdshare);fxPop(sh);playSfx('tap');r&&shShare(r);return}
  const sv=e.target.closest('#detail [data-igdsave]');if(sv){const p=igPosts().find(x=>x.id===sv.dataset.igdsave);if(p&&igSave(p,false)){fxPop(sv);const q=igPosts().find(x=>x.id===p.id);igRender();typeof render==='function'&&render();if(q&&q.saved)setTimeout(()=>igOpenRecipe(q.saved),120)}return}
  const hd=e.target.closest('#detail [data-igdhide]');if(hd){const id=hd.dataset.igdhide;igW(IGK.p,igPosts().filter(x=>x.id!==id));playSfx('reject');toast('이 글을 숨겼어요');st.sel=null;igRender();render();return}
  if(e.target.closest('#detail [data-igdsrc]'))playSfx('select')});
