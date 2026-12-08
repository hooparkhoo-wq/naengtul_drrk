/* ── v147 파티룸 구경: 파티원 캐릭터 모두 보이기 ──
   · 내 미니홈피 정보(rooms/{코드})에 파티원(나 빼고) 이름과 작은 캐릭터 그림(높이 72px)을 mem 칸으로 같이 올려요 (최대 6명)
   · 놀러 온 사람 화면에서는 방 주인 + 파티원이 모두 미니룸에 서 있어요
   · Firebase 규칙을 아직 안 올렸으면 mem 없이 올라가요(rdraw.js가 다시 시도해요) */
const PRM_THUMB={};let PRM_BUSY=false;
function prmThumb(src){return new Promise(ok=>{try{const im=new Image();im.onload=()=>{try{const H=72,W=Math.max(1,Math.round(im.naturalWidth*H/Math.max(1,im.naturalHeight)));
  const c=document.createElement('canvas');c.width=Math.min(W,160);c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,c.width,c.height);
  const d=c.toDataURL('image/png');ok(d.length<24000?d:'')/* 캐릭터 그림은 PNG만 받아요(avatar.js) */}catch(e){ok('')}};im.onerror=()=>ok('');im.src=src}catch(e){ok('')}})}
const prmKey=s=>String(s.length)+':'+s.slice(-40);
async function prmPrep(){if(PRM_BUSY||!PARTY.id)return;PRM_BUSY=true;let added=false;
  try{for(const [u] of Object.entries(PARTY.names||{})){const a=avaOf(u),img=a&&a.img;if(!okAva(img))continue;const k=prmKey(img);if(PRM_THUMB[k]!==undefined)continue;PRM_THUMB[k]=await prmThumb(img);added=true}}
  finally{PRM_BUSY=false}if(added&&!VISIT&&typeof publishMyRoom==='function')publishMyRoom()}
function prmMem(){if(!PARTY.id)return [];const me=typeof me_==='function'?me_():null;const out=[];
  for(const [u,n] of Object.entries(PARTY.names||{})){if(u===me||u===myKey())continue;const a=avaOf(u),img=a&&a.img;const t=okAva(img)?PRM_THUMB[prmKey(img)]||'':'';
    out.push({n:String(n||'멤버').slice(0,10),...(t?{a:t}:{})});if(out.length>=6)break}return out}
{const _mrd=myRoomData;myRoomData=function(){const d=_mrd.apply(this,arguments);try{const m=prmMem();if(m.length)d.mem=m;setTimeout(prmPrep,0)}catch(e){}return d}}
/* 놀러 간 방: 주인 + 파티원 */
{const _pp=people_;people_=function(){const L=_pp.apply(this,arguments);try{const V=visitRoom();if(V&&Array.isArray(V.mem)&&L.length===1)
  return L.concat(V.mem.slice(0,6).map((m,i)=>({u:'vm'+i,n:String(m&&m.n||'파티원').slice(0,10),a:m&&typeof m.a==='string'&&/^data:image\/png;base64,/.test(m.a)?{img:m.a}:{}})))}catch(e){}return L}}
setTimeout(prmPrep,2500);
/* v147: 메뉴추천의 「내 레시피 N개가 함께 추천돼요」 줄은 빼고, 「+ 내 레시피」 버튼만 「메뉴추천」 제목 옆에 */
(function(){const b=$('#addBtn'),h=[...document.querySelectorAll('.phead h2')].find(x=>x.textContent.trim()==='메뉴추천');const rs=document.querySelector('.rsearch');if(!b||!(h||rs))return;
  if(h){let w=h.parentNode.querySelector('.phead-row');if(!w){w=document.createElement('div');w.className='phead-row';h.parentNode.insertBefore(w,h);w.appendChild(h)}w.appendChild(b)}else rs.appendChild(b);b.classList.add('add-inline');b.innerHTML='<span aria-hidden="true">+</span> 내 레시피';b.setAttribute('aria-label','내 레시피 추가');
  const bar=$('#mycnt')&&$('#mycnt').closest('.bar');if(bar)bar.classList.add('bar-gone')})();
