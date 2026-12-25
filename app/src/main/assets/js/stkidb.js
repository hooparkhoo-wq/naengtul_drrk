/* ── v455 음식 스티커 사진은 폰의 큰 저장소(IndexedDB)에 따로 둬요 ──
   예전엔 스티커 사진(장당 100~270KB)을 작은 저장소(localStorage · 약 5MB)에 그대로 넣어서, 몇십 장이면 「저장 공간이 부족」했어요.
   · 목록(이름 · 날짜)은 그대로 두고 사진만 옮겨요 → 사진 자리엔 「@」 표시
   · 앱이 목록을 읽을 땐 사진을 다시 채워서 돌려줘요(다른 코드는 바뀐 걸 몰라요)
   · 큰 저장소에 다 들어간 게 확인된 사진만 옮겨요(옮기다 실패하면 원래대로 남겨 둬요)
   · 앱을 켠 직후 사진을 불러오는 아주 잠깐은 빈 그림으로 보였다가 바로 채워져요 */
(function(){
if(typeof indexedDB==='undefined'||!window.Storage)return;
const KRE=/^fridge-chef-stk(-old)?:/,MEM=new Map(),OK=new Set(),PEND=new Set();let DB=null,READY=false,MISS=false,FAIL=false;
const PH='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';window.STK_PH=PH;
const SP=Storage.prototype,oGet=SP.getItem,oSet=SP.setItem;
const isData=s=>typeof s==='string'&&s.startsWith('data:image/')&&s!==PH;
function open(){return new Promise((res,rej)=>{try{const r=indexedDB.open('fc-stk',1);r.onupgradeneeded=()=>{try{r.result.createObjectStore('img')}catch(e){}};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'))}catch(e){rej(e)}})}
function put(id,img){if(!DB||FAIL)return Promise.reject();return new Promise((res,rej)=>{try{const tx=DB.transaction('img','readwrite');tx.objectStore('img').put(img,id);tx.oncomplete=()=>{OK.add(id);res()};tx.onerror=tx.onabort=()=>rej(tx.error)}catch(e){rej(e)}})}
/* 목록을 쓸 때: 큰 저장소에 들어간 사진은 「@」로 바꿔서 짧게 저장 */
SP.setItem=function(k,v){if(this===localStorage&&typeof k==='string'&&KRE.test(k)&&typeof v==='string'&&v.length>200){try{const L=JSON.parse(v);if(Array.isArray(L)){let need=false;
      const out=L.map(x=>{if(!x||!x.id)return x;const id=String(x.id);if(isData(x.img)){MEM.set(id,x.img);if(OK.has(id))return {...x,img:'@'};need=true;return x}
        if(x.img===PH||x.img===''||x.img==null||x.img==='@')return {...x,img:'@'};return x});
      if(need)queue(k);try{return oSet.call(this,k,JSON.stringify(out))}
      catch(qe){/* 꽉 찼으면 새 사진도 먼저 「@」로 · 사진은 큰 저장소에 바로 넣어요 */if(!need||FAIL||!window.indexedDB)throw qe;return oSet.call(this,k,JSON.stringify(out.map(x=>x&&x.id&&isData(x.img)?{...x,img:'@'}:x)))}}}catch(e){if(e&&/quota/i.test(String(e.name||e.message||'')))throw e}}
  return oSet.call(this,k,v)};
/* 목록을 읽을 때: 「@」 자리에 사진을 다시 채워요 */
SP.getItem=function(k){const v=oGet.call(this,k);if(v==null||this!==localStorage||typeof k!=='string'||!KRE.test(k))return v;
  try{if(v.indexOf('"@"')<0){if(v.indexOf('data:image')>=0&&!PEND.has(k)){const L=JSON.parse(v);if(Array.isArray(L)){for(const x of L)if(x&&x.id&&isData(x.img))MEM.set(String(x.id),x.img);queue(k)}}return v}
    const L=JSON.parse(v);if(!Array.isArray(L))return v;return JSON.stringify(L.map(x=>{if(!x||x.img!=='@')return x;const m=MEM.get(String(x.id));if(m)return {...x,img:m};if(!READY){MISS=true;return {...x,img:PH}}return {...x,img:''}}))}catch(e){return v}};
/* 아직 큰 저장소에 없는 사진을 옮기고, 다 옮겨지면 목록을 짧게 다시 써요 */
const Q=new Set();let qT=0;
function queue(k){Q.add(k);PEND.add(k);if(!qT)qT=setTimeout(flush,READY?50:400)}
async function flush(){qT=0;if(!DB){if(!FAIL)qT=setTimeout(flush,500);return}const ks=[...Q];Q.clear();
  for(const k of ks){try{const raw=oGet.call(localStorage,k);if(!raw){PEND.delete(k);continue}const L=JSON.parse(raw);if(!Array.isArray(L)){PEND.delete(k);continue}
      for(const x of L){if(!x||!x.id||!isData(x.img))continue;const id=String(x.id);MEM.set(id,x.img);if(!OK.has(id)){try{await put(id,x.img)}catch(e){}}}
      PEND.delete(k);const now=localStorage.getItem(k);if(now)localStorage.setItem(k,now)}catch(e){PEND.delete(k)}}}
/* 켤 때: 큰 저장소의 사진을 모두 불러와요 · 목록에 없는 사진은 정리 */
open().then(db=>{DB=db;return new Promise(res=>{try{const tx=db.transaction('img','readonly'),st=tx.objectStore('img'),r=st.openCursor();r.onsuccess=()=>{const c=r.result;if(c){if(isData(c.value)){MEM.set(String(c.key),c.value);OK.add(String(c.key))}c.continue()}else res()};r.onerror=()=>res()}catch(e){res()}})})
  .catch(()=>{FAIL=true}).then(()=>{READY=true;
    if(MISS){MISS=false;try{typeof renderStk==='function'&&renderStk()}catch(e){}try{typeof renderRecent==='function'&&renderRecent()}catch(e){}}
    if(Q.size&&!qT)qT=setTimeout(flush,50);
    /* 처음 한 번: 이미 있는 스티커 사진을 모두 옮겨요 */
    try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&KRE.test(k)){const v=oGet.call(localStorage,k);if(v&&v.indexOf('data:image')>=0)queue(k)}}}catch(e){}
    /* 어느 목록에도 없는 사진 지우기(하루 한 번) */
    setTimeout(()=>{try{if(!DB||Date.now()-(+oGet.call(localStorage,'fridge-chef-stkidb-gc')||0)<864e5)return;const used=new Set();
      for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&KRE.test(k)){try{for(const x of JSON.parse(oGet.call(localStorage,k))||[])if(x&&x.id)used.add(String(x.id))}catch(e){}}}
      const tx=DB.transaction('img','readwrite'),st=tx.objectStore('img');for(const id of [...OK])if(!used.has(id)){st.delete(id);OK.delete(id);MEM.delete(id)}oSet.call(localStorage,'fridge-chef-stkidb-gc',String(Date.now()))}catch(e){}},20000)});
})();
