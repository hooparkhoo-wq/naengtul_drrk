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
const igEmbCap=c=>String(c||'').replace(/\\([\[\]()*_#])/g,'$1').replace(/\s+(?=(?:\d{1,2}[.)]|[•▪·]\s*)\s*[가-힣A-Za-z(])/g,'\n').replace(/\s+(?=(재료|양념|소스|만드는\s*법|레시피|순서)\s*[:：])/g,'\n').trim();
function igEmbedParse(t){const out=[],seen=new Set();const re=/\[!\[Image \d+:\s?([\s\S]*?)\]\((https:\/\/[^)\s]*(?:cdninstagram\.com|fbcdn\.net)[^)\s]*)\)\]\(/g;let m;
  while((m=re.exec(t))){const cap=m[1].trim(),img=m[2];if(/profile picture/i.test(cap))continue;
    let id='';const k=(img.match(/ig_cache_key=([^&]+)/)||[])[1];if(k){try{id=atob(decodeURIComponent(k).split('.')[0])}catch(e){}}
    const sc=/^\d{10,25}$/.test(id)?igShortcode(id):'',url=sc?`https://www.instagram.com/p/${sc}/`:'';const key=url||img.split('?')[0];if(seen.has(key))continue;seen.add(key);
    out.push({id:key,url,cap:igEmbCap(cap),img,ts:sc?igMediaTs(id):0})}
  return out}
{const _igF2=igFetch;igFetch=async function(url,log){const u=String(url||'');if(!igIsEmbed(u))return _igF2.apply(this,arguments);const L=log||[];
  for(const h of [{'X-No-Cache':'true'},{}]){try{const r=await fetch('https://r.jina.ai/'+u,{headers:h,cache:'no-store'});if(r.ok){const t=await r.text();if(/Markdown Content/i.test(t)&&/cdninstagram|fbcdn/i.test(t)){L.push(['읽기 도우미',true]);return t}
        if(/Login|로그인/i.test(t)&&!/cdninstagram/i.test(t))throw new Error('비공개 계정이거나 인스타가 막았어요')}}catch(e){L.push(['읽기 도우미',false,igErr(e)])}}
  const err=new Error(L.map(x=>x[2]).filter(Boolean).pop()||'인스타 계정을 읽지 못했어요');err.log=L;throw err}}
{const _igP=igParse;igParse=function(txt){const t=String(txt||'');if(/Markdown Content/i.test(t)&&/\[!\[Image \d+:/.test(t)&&/instagram\.com\/[\w.]+\/embed/i.test(t))return igEmbedParse(t);return _igP.apply(this,arguments)}}

async function igEmbedFollow(h){const go=$('#igGo');igMsg(`<span class="spin"></span> <b>@${esc(h)}</b> 계정의 최근 글을 읽는 중…`,1);go&&(go.disabled=true);
  try{let A=igAccts();const o=A.find(a=>a.h===h);if(!o&&A.length>=IG_MAXA)throw new Error(`계정은 ${IG_MAXA}개까지 팔로우할 수 있어요`);
    const f=IGE(h),items=igParse(await igFetch(f));if(!items.length)throw new Error('공개 게시물이 없어요');
    A=igAccts();const o2=A.find(a=>a.h===h);if(o2){if(!o2.feed||igIsEmbed(o2.feed))o2.feed=f;o2.err=''}else A.push({h,feed:f,ok:0,err:''});igW(IGK.a,A);
    const add=igMerge(h,items,!(o2&&o2.ok),'feed');igW(IGK.a,igAccts().map(a=>a.h===h?{...a,ok:Date.now(),err:''}:a));IG_PEND='';
    const rc=igPosts().filter(p=>p.a===h&&igRecipe(p).r).length;$('#igPaste').value='';
    igMsg(`✓ <b>@${esc(h)}</b> 연결 완료! 최근 글 ${items.length}개 중 레시피 <b>${rc}개</b>를 가져왔어요. 앞으로 새 글은 자동으로 확인해요.`,1);
    if(add.length)igAfter(add,'test');else{playSfx('success');igRender()}return true}
  catch(e){igMsg(`✗ <b>@${esc(h)}</b> 계정을 읽지 못했어요 (${esc(igErr(e))}). 비공개 계정이 아닌지 확인하고 잠시 뒤 다시 해 주세요. 마음에 드는 게시물 캡션을 복사해 붙여 넣으면 그 글은 바로 가져올 수 있어요.`);playSfx('error');return false}
  finally{go&&(go.disabled=false)}}
{const _smE=igSmart;igSmart=async function(raw){const t=String(raw||'').trim(),urls=t.match(/https?:\/\/[^\s<>"']+/g)||[],rest=t.replace(/https?:\/\/[^\s<>"']+/g,'').trim();
  const igu=urls.find(u=>/instagram\.com|instagr\.am/i.test(u)),other=urls.find(u=>!/instagram\.com|instagr\.am/i.test(u));
  const post=igu&&/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv|stories)\//i.test(igu);
  let h='';if(igu&&!post&&!other&&rest.length<20)h=igHandle(igu);else if(!urls.length&&/^@?[\w.]{2,30}$/.test(t)&&/[a-z_]/i.test(t))h=igHandle(t);
  if(h&&!IG_NOT_HANDLE.test(h)){await igEmbedFollow(h);return}
  return _smE.apply(this,arguments)}}
/* 피드 없이 팔로우만 해 둔 인스타 계정은 이 방법으로 연결해요 */
(function(){const A=igAccts();let ch=false;for(const a of A)if(!a.feed&&/^[\w.]{1,30}$/.test(a.h)&&!/^(yt_|blog|me$|feed)/i.test(a.h)&&!IG_NOT_HANDLE.test(a.h)){a.feed=IGE(a.h);a.err='';ch=true}
  if(ch){igW(IGK.a,A);setTimeout(()=>{try{igCheck('auto')}catch(e){}},2500)}})();
