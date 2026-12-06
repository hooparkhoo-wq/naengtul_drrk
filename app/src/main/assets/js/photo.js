/* ── 미니룸: 놀러 가면 내 캐릭터도 같이 · 📸 같이 찍기 ──
   다른 사람 미니룸을 구경할 때 그 방 캐릭터 옆에 내 캐릭터가 「놀러옴」으로 같이 서요.
   「📸 같이 찍기」를 누르면 미니룸(배경+캐릭터+이름)을 폴라로이드처럼 한 장으로 만들어, 사진 저장 또는 내 홈피 게시물에 올릴 수 있어요. */
const _rtPhoto=renderTown;renderTown=function(){_rtPhoto.apply(this,arguments);const room=$('#townRows .mroom');if(!room)return;
  if(VISIT){room.classList.add('is-multi','has-guest');const s=room.querySelector('.slot');if(s)s.style.setProperty('--x','62%');
    room.insertAdjacentHTML('beforeend',`<div class="slot guest" style="--x:34%;--y:36%;z-index:22">${AVATAR.svg(MYAVA,96,NICK||'나')}<span class="name">${esc(String(NICK||'나').slice(0,8))}</span><span class="mr-bub guest-bub">놀러 왔어요!</span></div>`)}
  const f=$('#townRows .mr-foot');if(f&&!f.querySelector('#roomShot'))f.insertAdjacentHTML('afterbegin','<button type="button" class="btn--text mr-photo" id="roomShot">📸 같이 찍기</button>')};
const imgReady=im=>im&&(im.complete&&im.naturalWidth?Promise.resolve():(im.decode?im.decode().catch(()=>{}):new Promise(ok=>{im.onload=im.onerror=ok})));
let SHOT=null;// {png,jpg,title}
async function roomShot(){const room=$('#townRows .mroom');if(!room)return null;
  const R=room.getBoundingClientRect(),W=1080,s=W/R.width,H=Math.round(R.height*s),PAD=36,BOT=150;
  const c=document.createElement('canvas');c.width=W+PAD*2;c.height=H+PAD+BOT;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.save();x.beginPath();x.rect(PAD,PAD,W,H);x.clip();
  const bg=room.querySelector('.mroom-bg');await imgReady(bg);const iw=bg&&bg.naturalWidth,ih=bg&&bg.naturalHeight;
  x.fillStyle='#EFE8DE';x.fillRect(PAD,PAD,W,H);if(iw){const k=Math.max(W/iw,H/ih);x.imageSmoothingEnabled=false;x.drawImage(bg,PAD+(W-iw*k)/2,PAD+(H-ih*k)/2,iw*k,ih*k)}
  const F='"Galmuri11","Pretendard",sans-serif',names=[];
  const slots=[...room.querySelectorAll('.slot')].sort((a,b)=>(+a.style.zIndex||0)-(+b.style.zIndex||0));
  for(const sl of slots){const im=sl.querySelector('img.ava');if(!im)continue;await imgReady(im);const r=im.getBoundingClientRect();if(!r.width)continue;
    const dx=PAD+(r.left-R.left)*s,dy=PAD+(r.top-R.top)*s,dw=r.width*s,dh=r.height*s;
    x.save();x.fillStyle='rgba(0,0,0,.12)';x.beginPath();x.ellipse(dx+dw/2,dy+dh-4,dw*.32,dh*.04,0,0,7);x.fill();x.restore();
    x.imageSmoothingEnabled=im.classList.contains('ava-def');try{x.drawImage(im,dx,dy,dw,dh)}catch(e){}
    const nm=(sl.querySelector('.name')||{}).textContent||'';if(nm){names.push(nm);x.font=`700 26px ${F}`;const tw=x.measureText(nm).width+24;x.fillStyle='rgba(255,255,255,.92)';
      const ny=dy+dh+6;x.beginPath();x.roundRect?x.roundRect(dx+dw/2-tw/2,ny,tw,36,18):x.rect(dx+dw/2-tw/2,ny,tw,36);x.fill();x.fillStyle='#222';x.textAlign='center';x.fillText(nm,dx+dw/2,ny+27)}}
  x.restore();
  const title=(($('#townRows .mh-rt .t-caption')||{}).textContent||'우리 미니룸').trim(),d=new Date(),ds=`${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
  x.textAlign='left';x.fillStyle='#222';x.font=`700 40px ${F}`;x.fillText(title.slice(0,24),PAD,H+PAD+64);
  x.font=`400 28px ${F}`;x.fillStyle='#666';x.fillText(`${ds}${names.length?' · with '+names.join(', '):''}`.slice(0,44),PAD,H+PAD+110);
  x.textAlign='right';x.font=`700 26px ${F}`;x.fillStyle='#aaa';x.fillText('📸 냉털 셰프',W+PAD,H+PAD+110);
  let jpg=c.toDataURL('image/jpeg',.86);if(jpg.length>330000){const k=720/c.width,t=document.createElement('canvas');t.width=720;t.height=Math.round(c.height*k);t.getContext('2d').drawImage(c,0,0,t.width,t.height);jpg=t.toDataURL('image/jpeg',.8)}
  return {png:c.toDataURL('image/png'),jpg,title,ds}}
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="shotOv"><div class="modal shot" role="dialog" aria-modal="true" aria-labelledby="shotT">
  <h2 id="shotT">📸 같이 찍었어요!</h2><img id="shotImg" alt="미니룸에서 같이 찍은 사진">
  <div class="stk-btns"><button type="button" class="btn2" id="shotSave">사진 저장</button><button type="button" class="btn2" id="shotPost">내 홈피 게시물에 올리기</button><button type="button" class="btn btn--primary" id="shotClose">닫기</button></div></div></div>`);
function shotClose(){$('#shotOv').classList.remove('on');if(!document.querySelector('.ov.on'))document.body.style.overflow=''}
document.addEventListener('click',async e=>{const b=e.target.closest('#roomShot');if(!b)return;e.stopPropagation();const room=$('#townRows .mroom');
  room&&room.classList.add('flash');playSfx('success');btnLoading&&btnLoading(b,true);
  try{SHOT=await roomShot();if(!SHOT)return;$('#shotImg').src=SHOT.png;$('#shotOv').classList.add('on');document.body.style.overflow='hidden';fxPop($('#shotOv .modal'))}
  catch(x){playSfx('error');toast('사진을 만들지 못했어요')}finally{btnLoading&&btnLoading(b,false);setTimeout(()=>room&&room.classList.remove('flash'),450)}},true);
$('#shotClose').addEventListener('click',()=>{playSfx('tap');shotClose()});
$('#shotOv').addEventListener('click',e=>{if(e.target.id==='shotOv')shotClose()});
$('#shotSave').addEventListener('click',async()=>{if(!SHOT)return;await stkSaveImage(SHOT.png,'냉털셰프_같이찍기_'+SHOT.ds.replace(/\./g,''))});
$('#shotPost').addEventListener('click',async e=>{if(!SHOT)return;const b=e.currentTarget;btnLoading(b,true);
  const post={kind:'photo',day:roomTag('party'),text:`📸 ${SHOT.title}에서 같이 찍었어요`.slice(0,200),img:SHOT.jpg};
  try{if(PARTY.id){const be=await backend();await be.addPost(PARTY.id,post)}
    else{const L=localPosts();L.unshift({...post,id:Date.now().toString(36),uid:'me',name:NICK||'나',ts:Date.now()});let keep=L.slice(0,30),sv=JSON.stringify(keep);while(sv.length>3500000&&keep.length>1){keep=keep.slice(0,-1);sv=JSON.stringify(keep)}ls('fridge-chef-posts',sv)}
    playSfx('success');toast('내 홈피 게시물에 올렸어요');shotClose();if(typeof publishMyRoom==='function')publishMyRoom();if(!VISIT){renderPosts();renderRecent()}}
  catch(x){playSfx('error');toast('올리지 못했어요. 인터넷 연결을 확인해 주세요')}finally{btnLoading(b,false)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#shotOv').classList.contains('on'))shotClose()});
if($('#townRows .mroom'))renderTown();
