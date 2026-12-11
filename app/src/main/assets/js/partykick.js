/* ── v206 방장 · 내보내기 ──
   · 방장 = 파티에 가장 먼저 들어온 사람(만든 사람). 방장이 나가면 그다음으로 오래된 파티원이 방장이 돼요. 파티원 목록에 👑 표시.
   · 방장이 파티원 캐릭터를 누르면 「파티에서 내보내기」(두 번 눌러 확인). 내보낸 사람은 같은 초대 링크 · 코드로 다시 못 들어와요.
   · 방장 화면 아래 「내보낸 사람」 목록에서 「다시 들어올 수 있게」를 누르면 다시 초대할 수 있어요.
   · 내보내진 사람 폰: 파티가 끊기고 '방장이 파티에서 내보냈어요' 안내 · 냉장고는 그 상태 그대로 자기 것으로 남아요.
   · 서버 규칙(firestore.rules)으로도 막아서 방장이 아닌 사람은 다른 파티원을 뺄 수 없어요. */
const pkHost=()=>!!(PARTY.id&&Array.isArray(PARTY.mem)&&PARTY.mem[0]);
const pkIsHost=()=>{try{return pkHost()&&BE&&PARTY.mem[0]===BE.uid}catch(e){return false}};
let PK_ARM='';
{const _vcK=viewCard;viewCard=function(u,me){let h=_vcK.apply(this,arguments);try{if(pkIsHost()&&u!==me){const nm=esc(String(PARTY.names[u]||'멤버').slice(0,12));
      h=h.replace(/<button type="button" class="btn2" data-pview="">접기<\/button>/,`<button type="button" class="btn2 del" data-pkick="${esc(u)}">${PK_ARM===u?`한 번 더 누르면 ${nm}님을 내보내요`:'파티에서 내보내기'}</button>$&`)}}catch(e){}return h}}
{const _rpK=renderParty;renderParty=function(){if(PK_ARM&&PARTY.names&&PARTY.names[PK_ARM])pview=PK_ARM;/* 확인 단계에서는 그 사람 카드를 열어 둬요 */_rpK.apply(this,arguments);try{const b=$('#party');if(!b||b.hidden||!PARTY.id||!pkHost())return;const host=PARTY.mem[0];
    b.querySelectorAll('.mem .mm').forEach(x=>{if(x.dataset.pview===host&&!x.querySelector('.pk-crown'))x.insertAdjacentHTML('beforeend','<span class="pk-crown" title="방장" aria-label="방장"> 👑</span>')});
    const K=Object.entries(PARTY.kicked||{});if(pkIsHost()&&K.length&&!b.querySelector('.pk-list')){const row=b.querySelector('[data-pleave]');const at=row?row.closest('.row'):null;
      const html=`<div class="pk-list small" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span>내보낸 사람</span>${K.map(([u,n])=>`<span style="display:inline-flex;gap:4px;align-items:center"><b>${esc(String(n).slice(0,12))}</b><button type="button" class="ghost" data-punkick="${esc(u)}">다시 들어올 수 있게</button></span>`).join('')}</div>`;
      if(at)at.insertAdjacentHTML('beforebegin',html);else b.insertAdjacentHTML('beforeend',html)}}catch(e){}}}
document.addEventListener('click',async e=>{const k=e.target.closest&&e.target.closest('[data-pkick]');const uk=e.target.closest&&e.target.closest('[data-punkick]');if(!k&&!uk)return;e.stopPropagation();
  if(!pkIsHost()){toast('방장만 할 수 있어요');return}const pid=PARTY.id;
  if(uk){const u=uk.dataset.punkick;try{await backend();await BE.unkick(pid,u);delete PARTY.kicked[u];playSfx('success');toast('이제 초대 링크 · 코드로 다시 들어올 수 있어요')}catch(x){playSfx('error');toast('바꾸지 못했어요. 인터넷 연결을 확인해 주세요')}renderParty();return}
  const u=k.dataset.pkick;if(PK_ARM!==u){PK_ARM=u;renderParty();setTimeout(()=>{if(PK_ARM===u){PK_ARM='';renderParty()}},5000);return}PK_ARM='';
  const nm=String(PARTY.names[u]||'멤버').slice(0,12);
  try{await backend();await BE.kick(pid,u,nm);pview='';playSfx('success');partyMsg(`${esc(nm)}님을 파티에서 내보냈어요. 같은 초대 링크 · 코드로는 다시 못 들어와요.`)}
  catch(x){const c=String(x&&(x.code||x.message)||'');playSfx('error');partyMsg(/permission/.test(c)?'내보내지 못했어요. 공유 서버 규칙(firestore.rules)을 새로 게시해야 해요.':`내보내지 못했어요 (${esc(c.slice(0,40))}). 인터넷 연결을 확인해 주세요.`)}},true);
/* 내보내진 사람: 받은 내용에 내가 없고 '내보낸 사람'에 있으면 파티를 끊어요 */
{const _arK=applyRemote;applyRemote=function(d){try{if(d&&BE&&BE.uid&&Array.isArray(d.members)&&!d.members.includes(BE.uid)&&d.kicked&&d.kicked[BE.uid]&&PARTY.id){stopParty(false);partyUI='open';partyMsg('방장이 파티에서 내보냈어요. 냉장고는 지금 상태 그대로 내 것으로 남아요.');return}}catch(e){}return _arK.apply(this,arguments)}}
/* 내보내진 뒤 초대 링크로 다시 들어오려 하면 이유를 알려 줘요 */
{const _jpK=joinParty;joinParty=async function(pid,merge){try{await backend();await BE.join(pid)}catch(x){if(/permission/.test(String(x&&(x.code||x.message)||''))){partyMsg('이 파티에는 들어갈 수 없어요. 방장이 내보낸 적이 있거나 초대 링크가 바뀌었어요. 방장에게 「다시 들어올 수 있게」를 눌러 달라고 해 주세요.');return}}return _jpK.apply(this,arguments)}}
/* v207: 미니홈피 설정 칸(#mhPartyBox)에서는 캐릭터 목록이 숨겨져 있어 파티원이 안 보이고 내보내기도 못 했어요.
   어디서든 보이는 '파티원' 줄을 따로 그려요: 이름 · 👑 방장 · (나) · 방장에게는 이름 옆 「내보내기」(두 번 눌러 확인). */
{const _rpM=renderParty;renderParty=function(){_rpM.apply(this,arguments);try{const b=$('#party');if(!b||b.hidden||!PARTY.id)return;b.querySelector('.pk-mem')&&b.querySelector('.pk-mem').remove();
    const me=BE&&BE.uid,host=pkHost()?PARTY.mem[0]:'';const order=(PARTY.mem&&PARTY.mem.length?PARTY.mem:Object.keys(PARTY.names||{})).filter(u=>(PARTY.names||{})[u]!==undefined);
    const rows=order.map(u=>{const n=esc(String(PARTY.names[u]||'멤버').slice(0,12));const kick=pkIsHost()&&u!==me?`<button type="button" class="btn2 del pk-kb" data-pkick="${esc(u)}" style="padding:2px 10px;min-height:0">${PK_ARM===u?'한 번 더 누르면 내보내요':'내보내기'}</button>`:'';
      return `<li style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:4px 0;border-bottom:1px dashed var(--line,#ddd)"><span><b>${n}</b>${u===host?' 👑<span class="small"> 방장</span>':''}${u===me?' <span class="small">(나)</span>':''}</span>${kick}</li>`}).join('');
    const h3=b.querySelector('h3');const html=`<div class="pk-mem"><p class="small" style="margin:0 0 2px">파티원 ${order.length}명${pkIsHost()?' · 내가 방장이에요':''}</p><ul style="list-style:none;margin:0;padding:0">${rows||'<li class="small">연결 중…</li>'}</ul></div>`;
    if(h3)h3.insertAdjacentHTML('afterend',html);else b.insertAdjacentHTML('afterbegin',html)}catch(e){}}}
/* v208: 접속코드(NAENG-…)로 들어가면 '놀러 온'(구경) 상태라 식단일정 · 방명록만 보이고 캐릭터 · 스티커 · 냉장고는 같이 안 돼요.
   구경 중일 때 위쪽에 그 사실을 알리고, 그 자리에서 파티 초대 코드(NT-…)를 넣어 진짜로 파티에 들어갈 수 있게 해요. */
{const _rvP=renderVisitBar;renderVisitBar=function(){_rvP.apply(this,arguments);try{const bar=$('#mhVisit');if(!bar)return;bar.querySelector('.mv-pnote')&&bar.querySelector('.mv-pnote').remove();if(!VISIT)return;
    const V=typeof visitRoom==='function'?visitRoom():null;const who=esc(String(V&&(V.nick||'')||'친구').slice(0,10));
    bar.insertAdjacentHTML('beforeend',`<div class="mv-pnote" style="margin-top:6px;padding:8px 10px;border:1px dashed var(--line,#ccc);border-radius:10px;font-size:12px;line-height:1.5">
      지금은 <b>${who}</b>님 파티룸에 <b>놀러 온 상태</b>예요 (식단 구경 · 방명록만 돼요).<br>냉장고 · 캐릭터 · 스티커를 <b>같이 쓰려면</b> ${who}님 「설정 → 함께 쓰기」의 <b>초대 코드(NT-…)</b>를 받아 넣어 주세요.
      <form class="mv-pjoin" style="display:flex;gap:6px;margin-top:6px"><input type="text" maxlength="40" placeholder="초대 코드 NT-…" aria-label="파티 초대 코드" autocapitalize="characters" style="flex:1;min-width:0"><button type="submit" class="go">파티 들어가기</button></form></div>`)}catch(e){}}}
document.addEventListener('submit',async e=>{const f=e.target.closest&&e.target.closest('.mv-pjoin');if(!f)return;e.preventDefault();const v=f.querySelector('input').value.trim();
  if(!v){toast('초대 코드를 넣어 주세요');return}if(/NAENG/i.test(v)){toast('그건 미니홈피 접속코드예요 · NT-로 시작하는 초대 코드를 받아 주세요');return}
  try{await goRoom('')}catch(x){}try{if(TAB!=='party')go('party');setSub('set')}catch(x){}if(!partyUI)partyUI='open';renderParty();
  setTimeout(()=>{const i=$('#pcode'),b=$('[data-pjoincode]');if(i&&b){i.value=v;b.click();try{$('#party').scrollIntoView({block:'center'})}catch(x){}}else toast('이미 다른 파티에 들어가 있어요 · 설정 → 함께 쓰기에서 나간 뒤 넣어 주세요')},350)});
/* v209 연결 상태 한 줄: 🟢 연결됨(마지막으로 받은 시각) · ⏳ 연결 중 · 🔴 연결 안 됨(이유) — 문제가 생기면 이 줄을 보면 돼요 */
{const _rpS=renderParty;renderParty=function(){_rpS.apply(this,arguments);try{const b=$('#party');if(!b||b.hidden||!PARTY.id)return;b.querySelector('.pk-stat')&&b.querySelector('.pk-stat').remove();
    const t=window.__PSYNC,e=window.__PERR;const tm=t?new Date(t).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}):'';
    const txt=e&&(!t||Date.now()-t>15000)?`🔴 연결 안 됨 (${esc(e.slice(0,40))})`:t?`🟢 연결됨 · ${tm}에 받은 내용 · 냉장고 재료 ${[...st.ing].length}개 함께 쓰는 중`:'⏳ 파티에 연결하는 중…';
    const m=b.querySelector('.pk-mem');const html=`<p class="small pk-stat" style="margin:4px 0">${txt}</p>`;if(m)m.insertAdjacentHTML('afterend',html);else{const h=b.querySelector('h3');h&&h.insertAdjacentHTML('afterend',html)}}catch(x){}}}
setInterval(()=>{try{if(PARTY.id&&$('#party')&&!$('#party').hidden&&$('#party .pk-stat')&&/⏳|🔴/.test($('#party .pk-stat').textContent))renderParty()}catch(e){}},4000);
