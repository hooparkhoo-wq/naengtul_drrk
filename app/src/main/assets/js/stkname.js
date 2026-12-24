/* ── v438 음식 스티커 이름이 사라지던 문제 ──
   원인: 이름을 적거나 고친 게 서버에 못 올라간 채로, 서버에 있던 「이름 없는」 사본이 폰의 이름을 덮어썼어요.
   · 서버 사본에 이름이 없고 폰에는 있으면 폰 이름을 지키고 서버에도 다시 올려요.
   · 이미 지워진 이름은 폰에 남은 다른 기록(혼자 쓰던 스티커 칸 · 외식비 기록 · 예전 보드)에서 찾아 되살려요. */
const stkNmOk=v=>typeof v==='string'&&v.trim().length>0;
function stkNmMap(){const M={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||!/^fridge-chef-stk(-old)?:/.test(k))continue;const L=lsJ(k,[]);if(Array.isArray(L))for(const x of L)if(x&&x.id&&stkNmOk(x.name)&&!M[x.id])M[x.id]=String(x.name).slice(0,20)}}catch(e){}
  try{const o=lsJ('fridge-chef-sise',null);if(o&&o.it)for(const [id,x] of Object.entries(o.it))if(x&&stkNmOk(x.n)&&!M[id])M[id]=String(x.n).slice(0,20)}catch(e){}
  try{const B=lsJ('fridge-chef-stknm',{})||{};for(const [id,n] of Object.entries(B))if(stkNmOk(n)&&!M[id])M[id]=n}catch(e){}return M}
/* 이름은 따로 한 번 더 적어 둬요(서버가 덮어써도 되살릴 수 있게) */
function stkNmKeep(L){try{const B=lsJ('fridge-chef-stknm',{})||{};let ch=false;for(const x of L||[])if(x&&x.id&&stkNmOk(x.name)&&B[x.id]!==x.name){B[x.id]=String(x.name).slice(0,20);ch=true}
  if(ch){const ks=Object.keys(B);if(ks.length>300)ks.slice(0,ks.length-300).forEach(k=>delete B[k]);localStorage.setItem('fridge-chef-stknm',JSON.stringify(B))}}catch(e){}}
{const _on=stkOnOwn;stkOnOwn=function(rkey,bid,list){try{if(Array.isArray(list)&&STK_OWN.bid===bid){const M=stkNmMap();const local=new Map((lsJ('fridge-chef-stk:'+rkey,[])||[]).map(x=>[x&&x.id,x]));
      for(const x of list){if(!x||!x.id||stkNmOk(x.name))continue;const l=local.get(x.id),n=(l&&stkNmOk(l.name))?String(l.name).slice(0,20):M[x.id];
        if(n){x.name=n;try{if(BE&&BE.stkPut)BE.stkPut(bid,stkNorm({...x,name:n})).catch(()=>{})}catch(e){}}}}}catch(e){}
  const r=_on.apply(this,arguments);try{stkNmKeep(stkList())}catch(e){}return r}}
let STK_NMB=0;
async function stkNmFix(){try{if(typeof VISIT!=='undefined'&&VISIT)return;const L=stkList();stkNmKeep(L);const empty=L.filter(x=>!stkNmOk(x.name));if(!empty.length)return;const M=stkNmMap();
  /* 예전 보드에 이름이 남아 있으면 그것도 */if(STK_OWN.bid&&BE&&BE.stkBoardList&&Date.now()-STK_NMB>6e5&&empty.some(x=>!M[x.id])){STK_NMB=Date.now();try{const R=await BE.stkBoardList(STK_OWN.bid);for(const r of R||[])if(stkNmOk(r.name)&&!M[r.id])M[r.id]=r.name.slice(0,20)}catch(e){}}
  let n=0;const L2=stkList();for(const x of L2){if(stkNmOk(x.name)||!M[x.id])continue;x.name=M[x.id];n++;try{if(STK_OWN.bid&&BE&&BE.stkPut)BE.stkPut(STK_OWN.bid,stkNorm(x)).catch(()=>{})}catch(e){}}
  if(n){stkLsSet(stkKey(),L2);stkNmKeep(L2);try{renderStk();renderRecent()}catch(e){}}}catch(e){}}
setTimeout(stkNmFix,4000);setInterval(stkNmFix,30000);
/* 이름을 일부러 지우면 따로 적어 둔 것도 지워요 */
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('#stkRenF');if(!f)return;const id=typeof stkVid!=='undefined'?stkVid:'',v=(f.querySelector('input')||{}).value||'';
  if(id&&!v.trim())try{const B=lsJ('fridge-chef-stknm',{})||{};delete B[id];localStorage.setItem('fridge-chef-stknm',JSON.stringify(B));const o=lsJ('fridge-chef-sise',null);if(o&&o.it&&o.it[id]){o.it[id].n='';localStorage.setItem('fridge-chef-sise',JSON.stringify(o))}}catch(x){}},true);
