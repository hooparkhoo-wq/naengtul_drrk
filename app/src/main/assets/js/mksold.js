/* ── v440 가판대 물건(캐릭터 · 미니룸 · 펫 · 가구 · 벽지 · 바닥) 판매 ──
   · 한 사람만 살 수 있어요(올린 사람 말고 누가 한 번 사면 「판매 완료」 · 서버 규칙도 두 번째 구매를 막아요)
   · 산 사람이 판 사람에게 「판매」 쪽지를 바로 보내서, 판 사람 원이 바로 들어와요
     (예전처럼 판 사람 폰이 판매 기록을 보고 받는 것과 겹치지 않게, 물건마다 한 번만 받아요)
   · 펫: 「내 펫」 그림을 팔 수 있고, 산 사람은 바로 미니룸 펫이 돼요 */
const MK_GALK=['char','room','pet','furn','wall','floor'];
function petTake(g){try{if(!g||!g.img)return;const c=catCfg();c.custom=g.img;c.breed='custom';c.on=true;c.small='';if(!catSave(c))return;typeof catSmallFix==='function'&&catSmallFix();
  try{typeof catSetPaint==='function'&&catSetPaint()}catch(e){}try{typeof catDraw==='function'&&catDraw()}catch(e){}try{playSfx('success')}catch(e){}toast('펫을 미니룸에 데려왔어요 🐾')}catch(e){toast('펫을 쓰지 못했어요')}}
{const _ia=ibAuto;ibAuto=function(L){const rest=[];for(const m of (L||[])){if(!(m&&m.kind==='sale'&&MK_GALK.includes(m.gk))){rest.push(m);continue}if(IB_DONE.has(m.id))continue;IB_DONE.add(m.id);
    try{if(m._pb&&typeof pbDel==='function'){const del=pbDel();del.add(m.id);localStorage.setItem(PB_DEL_K,JSON.stringify([...del].slice(-200)))}}catch(x){}
    try{const sold=gbJ(GB_SOLD,{}),gid=String(m.gid||'');if(m.amt>0&&gid&&!(sold[gid]>=1)){sold[gid]=1;localStorage.setItem(GB_SOLD,JSON.stringify(sold));coEarn(null,m.amt,'가판대 판매');
        const KN={room:'미니룸',pet:'펫',furn:'가구',wall:'벽지',floor:'바닥'}[m.gk]||'캐릭터';toast(`${m.nick||'누군가'}님이 내 ${KN}을(를) 샀어요 · +${Number(m.amt).toLocaleString('ko-KR')}원`);try{playSfx('success')}catch(x){}}}catch(x){}
    if(!m._pb)backend().then(be=>be.inboxDel(m.id)).catch(()=>{})}
  return _ia.call(this,rest)}}
