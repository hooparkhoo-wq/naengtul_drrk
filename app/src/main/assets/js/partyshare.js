/* ── 파티원끼리 같은 고양이 · 같은 홈피 BGM (v106) ──
   · 파티 문서(parties/{파티})의 share 칸에 { cat:{v,ts,by}, bgm:{v,ts,by} }를 올려서 모두 같은 걸 써요.
     cat.v = JSON {on, breed, img}(내 이미지 고양이면 작은 판 ≤6만 자) · bgm.v = music 폴더 곡 파일 이름('' = 없음)
   · 누가 고양이·홈피 BGM을 바꾸면 그게 파티 전체 것이 돼요(마지막에 바꾼 사람 것).
     처음 맞출 때는 파티에 이미 정해진 걸 따라가요(내 기본값이 남의 선택을 덮지 않게).
   · 파티에서는 내 미니룸에서도 파티 홈피 BGM이 나와요(음악을 꺼 둔 사람에게는 소리 없이 곡 이름만 보여요).
   · 맞춘 기록: 'fridge-chef-pshare' = {pid, cat, bgm}(마지막으로 맞춘 값) */
const PSH_K='fridge-chef-pshare';
let PSH={pid:'',un:null,R:{},busy:false};
const pshMeta=()=>{const o=lsJ(PSH_K,null);return o&&o.pid===PSH.pid?o:{pid:PSH.pid}};
const pshMetaSave=o=>{try{localStorage.setItem(PSH_K,JSON.stringify({...o,pid:PSH.pid}))}catch(e){}};
function pshLocal(k){if(k==='cat'){const c=catCfg();return JSON.stringify({on:c.on,breed:c.breed,img:c.breed==='custom'?(catPubImg()||''):''})}return rbMine()||''}
function pshApply(k,v,by){if(k==='cat'){let o=null;try{o=JSON.parse(v)}catch(e){return}if(!o)return;const raw=lsJ(CAT_KEY,null)||{};
    const breed=(CAT_NAME[o.breed]||(o.breed==='custom'&&o.img))?o.breed:'persian',img=typeof o.img==='string'&&/^data:image\/(png|webp);base64,/.test(o.img)?o.img:'';
    catSave({...raw,on:o.on!==false,breed,...(breed==='custom'?{custom:img,small:img}:{})});try{catSync()}catch(e){}
    by&&toast(`🐱 ${String(by).slice(0,8)}님이 파티 고양이를 ${o.on===false?'숨겼어요':breed==='custom'?'내 이미지 고양이로':`「${CAT_NAME[breed]}」로`} 바꿨어요`)}
  else{const f=rbOk(v)?v:'';ls('fridge-chef-roombgm',f||null);try{pubSig='';publishMyRoom()}catch(e){}try{rbFill()}catch(e){}try{rbSync();rbFoot()}catch(e){}
    by&&toast(f?`🎵 ${String(by).slice(0,8)}님이 홈피 BGM을 「${bgmTitle(f)}」로 바꿨어요`:`🎵 ${String(by).slice(0,8)}님이 홈피 BGM을 껐어요`)}}
async function pshSync(){if(!PSH.pid||!BE||PSH.busy)return;PSH.busy=true;
  try{const M=pshMeta(),W=[],me=BE.uid,nick=String((typeof NICK!=='undefined'&&NICK)||'멤버').slice(0,12);
    for(const k of ['cat','bgm']){const r=PSH.R[k],lv=pshLocal(k),was=M[k];
      if(r&&typeof r.v==='string'){
        if(r.v===lv){M[k]=lv;continue}
        if(was===undefined||was===lv){/* 내 쪽은 그대로 → 파티 것을 따라가요 */pshApply(k,r.v,was===undefined||r.uid===me?'':r.by);M[k]=pshLocal(k);continue}
        /* 내가 바꿨어요 → 파티 것으로 올려요 */W.push([['share',k],{v:lv,ts:Date.now(),uid:me,by:nick}]);M[k]=lv}
      else{W.push([['share',k],{v:lv,ts:Date.now(),uid:me,by:nick}]);M[k]=lv}}
    pshMetaSave(M);if(W.length)await (BE.socFields||BE.setFields)(PSH.pid,W)}
  catch(e){}finally{PSH.busy=false}}
async function pshStart(){const pid=PARTY.id||'';if(pid===PSH.pid)return;try{PSH.un&&PSH.un()}catch(e){}PSH={pid,un:null,R:{},busy:false};if(!pid)return;
  let be=null;try{be=await backend()}catch(e){}if(!be||!be.watch||PSH.pid!==pid){PSH.pid='';return}
  PSH.un=(be.watchSoc||be.watch)(pid,(d,fromCache)=>{if(PSH.pid!==pid||!d||fromCache)return;PSH.R=d.share&&typeof d.share==='object'?d.share:{};pshSync()},()=>{})}
setInterval(()=>{if((PARTY.id||'')!==PSH.pid){pshStart();return}if(!PSH.pid||document.hidden)return;const M=pshMeta();if(M.cat!==pshLocal('cat')||M.bgm!==pshLocal('bgm'))pshSync()},3000);
setTimeout(pshStart,2200);
/* 파티 미니룸(내 방)에서도 파티 홈피 BGM이 나와요 */
{const _rrs=rbRoomSong;rbRoomSong=function(){const v=_rrs.apply(this,arguments);if(v||VISIT)return v;return PARTY.id&&typeof TAB!=='undefined'&&TAB==='party'?rbMine():''}}
