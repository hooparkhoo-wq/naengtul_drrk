/* ── 음식 스티커: 사진 → 배경 지우기 → 흰 외곽선 + 그림자 스티커 → 방별 컬렉션 ──
   전부 폰 안의 캔버스로 처리해요(인터넷·서버 필요 없음).
   1) 사진을 440px로 줄이고 색을 Lab으로 바꿔요.
   2) 사진 가장자리 색을 몇 묶음(k-means)으로 나눠 '배경 색'으로 삼고, 가장자리에서 안쪽으로 비슷한 색을 배경으로 넓혀 가요.
   3) 남은 덩어리 중 가운데(또는 사용자가 누른 곳) 음식만 남기고 구멍을 메운 뒤 테두리를 매끄럽게 다듬어요.
   4) 음식 모양을 외곽선 두께만큼 넓혀 흰색으로 칠하고 은은한 그림자를 깔아요.
   저장: localStorage 'fridge-chef-stk:{방}' (파티 id / me / room:친구코드) · 작은 투명 이미지(webp, 안 되면 png) */
const STK_MAX=60,STK_S=440,STK_OUT=360;
const stkKey=()=>'fridge-chef-stk:'+(VISIT?'room:'+VISIT:roomKey());
const stkOkImg=s=>typeof s==='string'&&/^data:image\/(png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
const stkList=()=>{const L=lsJ(stkKey(),[]);return Array.isArray(L)?L.filter(x=>x&&x.id&&stkOkImg(x.img)):[]};
function stkStore(L){try{localStorage.setItem(stkKey(),JSON.stringify(L.slice(0,STK_MAX)));return true}
  catch(e){playSfx('error');toast('폰 저장 공간이 가득 찼어요. 오래된 스티커를 지워 주세요');return false}}
const stkRot=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;return ((Math.abs(h)%11)-5)};
const stkCv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

/* ── 이미지 처리 ── */
const STK_LIN=new Float32Array(256);for(let i=0;i<256;i++){const c=i/255;STK_LIN[i]=c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}
function stkLab(d,n){const L=new Float32Array(n*3);const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
  for(let i=0;i<n;i++){const r=STK_LIN[d[i*4]],g=STK_LIN[d[i*4+1]],b=STK_LIN[d[i*4+2]];
    const x=f((r*.4124+g*.3576+b*.1805)/.95047),y=f(r*.2126+g*.7152+b*.0722),z=f((r*.0193+g*.1192+b*.9505)/1.08883);
    L[i*3]=116*y-16;L[i*3+1]=500*(x-y);L[i*3+2]=200*(y-z)}return L}
// 밝기 차이는 절반만 셈(그림자·조명 때문에 배경이 끊기지 않게)
const stkD2=(L,i,c0,c1,c2)=>{const a=L[i*3]-c0,b=L[i*3+1]-c1,c=L[i*3+2]-c2;return .5*a*a+b*b+c*c};
function stkClusters(L,W,H){const S=[],m=Math.max(2,Math.round(Math.min(W,H)*.025));
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(x<m||y<m||x>=W-m||y>=H-m)S.push(y*W+x);
  let C=[];for(let k=0;k<5;k++){const i=S[Math.floor((k+.5)*S.length/5)];C.push([L[i*3],L[i*3+1],L[i*3+2],0])}
  for(let it=0;it<8;it++){const sum=C.map(()=>[0,0,0,0]);
    for(const i of S){let b=0,bd=1e12;for(let k=0;k<C.length;k++){const d=stkD2(L,i,C[k][0],C[k][1],C[k][2]);if(d<bd){bd=d;b=k}}const s=sum[b];s[0]+=L[i*3];s[1]+=L[i*3+1];s[2]+=L[i*3+2];s[3]++}
    C=C.map((c,k)=>sum[k][3]?[sum[k][0]/sum[k][3],sum[k][1]/sum[k][3],sum[k][2]/sum[k][3],sum[k][3]]:[c[0],c[1],c[2],0])}
  return C.filter(c=>c[3]>=S.length*.04)}
function stkBox(m,W,H,r){const n=W*H,t=new Float32Array(n),o=new Float32Array(n),A=(2*r+1)*(2*r+1);const cx=v=>v<0?0:v>=W?W-1:v,cy=v=>v<0?0:v>=H?H-1:v;
  for(let y=0;y<H;y++){const b=y*W;let s=0;for(let x=-r;x<=r;x++)s+=m[b+cx(x)];for(let x=0;x<W;x++){t[b+x]=s;s+=m[b+cx(x+r+1)]-m[b+cx(x-r)]}}
  for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[cy(y)*W+x];for(let y=0;y<H;y++){o[y*W+x]=s/A;s+=t[cy(y+r+1)*W+x]-t[cy(y-r)*W+x]}}return o}
const stkThr=(f,k)=>{const o=new Uint8Array(f.length);for(let i=0;i<f.length;i++)o[i]=f[i]>=k?1:0;return o};
function stkChamfer(b,w,h){const n=w*h,d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=b[i]?0:1e9;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let v=d[i];if(!v)continue;if(x>0)v=Math.min(v,d[i-1]+3);
    if(y>0){v=Math.min(v,d[i-w]+3);if(x>0)v=Math.min(v,d[i-w-1]+4);if(x<w-1)v=Math.min(v,d[i-w+1]+4)}d[i]=v}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;let v=d[i];if(!v)continue;if(x<w-1)v=Math.min(v,d[i+1]+3);
    if(y<h-1){v=Math.min(v,d[i+w]+3);if(x<w-1)v=Math.min(v,d[i+w+1]+4);if(x>0)v=Math.min(v,d[i+w-1]+4)}d[i]=v}return d}
function stkGrow(E,T){const {lab:L,dc,W,H}=E,n=W*H,bg=new Uint8Array(n),q=new Int32Array(n);let h=0,t=0;
  const T2=T*T,Tn2=(T*.45)*(T*.45),Tf2=(T*2.2)*(T*2.2),Ts2=(T*1.6)*(T*1.6);
  const seed=i=>{if(!bg[i]&&dc[i]<Ts2){bg[i]=1;q[t++]=i}};
  for(let x=0;x<W;x++){seed(x);seed((H-1)*W+x)}for(let y=0;y<H;y++){seed(y*W);seed(y*W+W-1)}
  const tryN=(i,j)=>{if(bg[j])return;const d=dc[j];if(d<T2||(d<Tf2&&stkD2(L,j,L[i*3],L[i*3+1],L[i*3+2])<Tn2)){bg[j]=1;q[t++]=j}};
  while(h<t){const i=q[h++],x=i%W;if(x>0)tryN(i,i-1);if(x<W-1)tryN(i,i+1);if(i>=W)tryN(i,i-W);if(i<n-W)tryN(i,i+W)}return bg}
function stkPick(fg,W,H,seed){const n=W*H,lab=new Int32Array(n),q=new Int32Array(n),areas=[0],cx=[0],cy=[0];let id=0;
  for(let s=0;s<n;s++){if(!fg[s]||lab[s])continue;id++;let h=0,t=0,a=0,sx=0,sy=0;lab[s]=id;q[t++]=s;
    while(h<t){const i=q[h++],x=i%W,y=(i-x)/W;a++;sx+=x;sy+=y;const nb=[x>0?i-1:-1,x<W-1?i+1:-1,y>0?i-W:-1,y<H-1?i+W:-1];for(const j of nb)if(j>=0&&fg[j]&&!lab[j]){lab[j]=id;q[t++]=j}}
    areas.push(a);cx.push(sx/a);cy.push(sy/a)}
  if(!id)return null;let best=0;
  if(seed){const R=Math.round(Math.min(W,H)*.08);let bd=1e9;
    for(let y=Math.max(0,seed[1]-R);y<=Math.min(H-1,seed[1]+R);y++)for(let x=Math.max(0,seed[0]-R);x<=Math.min(W-1,seed[0]+R);x++){const l=lab[y*W+x];if(!l||areas[l]<n*.003)continue;const d=(x-seed[0])**2+(y-seed[1])**2;if(d<bd){bd=d;best=l}}}
  if(!best){const dg=Math.hypot(W,H)/2;let bs=-1;for(let l=1;l<=id;l++){const s=areas[l]*(1-.7*Math.min(1,Math.hypot(cx[l]-W/2,cy[l]-H/2)/dg));if(s>bs){bs=s;best=l}}}
  const keep=new Uint8Array(n),A=areas[best];for(let i=0;i<n;i++){const l=lab[i];if(l&&(l===best||areas[l]>=A*.35))keep[i]=1}
  // 구멍 메우기: 가장자리에서 닿지 않는 빈 곳은 음식으로
  const out=new Uint8Array(n);let h=0,t=0;const o=i=>{if(!keep[i]&&!out[i]){out[i]=1;q[t++]=i}};
  for(let x=0;x<W;x++){o(x);o((H-1)*W+x)}for(let y=0;y<H;y++){o(y*W);o(y*W+W-1)}
  while(h<t){const i=q[h++],x=i%W;if(x>0)o(i-1);if(x<W-1)o(i+1);if(i>=W)o(i-W);if(i<n-W)o(i+W)}
  for(let i=0;i<n;i++)keep[i]=out[i]?0:1;return keep}
function stkCircle(W,H,seed){const m=new Uint8Array(W*H),r=Math.min(W,H)*.46,c=seed||[W/2,H/2];const ccx=Math.min(W-r,Math.max(r,c[0])),ccy=Math.min(H-r,Math.max(r,c[1]));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if((x-ccx)**2+(y-ccy)**2<=r*r)m[y*W+x]=1;return m}
// 결과: {mask, out(canvas), fell(자동→동그라미로 바뀌었는지)}
function stkProcess(E,o){const {W,H}=E,n=W*H;let mask=null,fell=false;
  if(o.mode==='auto'){const fg0=new Uint8Array(n),bg=stkGrow(E,6+o.str*.32);for(let i=0;i<n;i++)fg0[i]=bg[i]?0:1;
    const op=stkThr(stkBox(stkThr(stkBox(fg0,W,H,2),.999),W,H,2),.001);// 잔가지 없애기(열림)
    mask=stkPick(op,W,H,o.seed);
    if(mask){let a=0;for(let i=0;i<n;i++)a+=mask[i];if(a<n*.03||a>n*.96)mask=null}
    if(!mask){mask=stkCircle(W,H,o.seed);fell=true}}
  else mask=stkCircle(W,H,o.seed);
  if(o.sm>0&&!(o.mode!=='auto'||fell))mask=stkThr(stkBox(mask,W,H,Math.round(o.sm*1.6)),.5);
  // 잘라낼 범위
  let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(mask[y*W+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const ow=Math.round(3+o.ow*2.2),P=ow+24,w=x1-x0+1+2*P,h=y1-y0+1+2*P;
  const M=new Uint8Array(w*h);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)M[(y-y0+P)*w+(x-x0+P)]=mask[y*W+x];
  const D=stkChamfer(M,w,h),Ob=new Uint8Array(w*h);for(let i=0;i<w*h;i++)Ob[i]=D[i]<=ow*3?1:0;
  const Oa=stkBox(stkThr(stkBox(Ob,w,h,2),.5),w,h,1),Fa=stkBox(M,w,h,1);
  const co=stkCv(w,h),cf=stkCv(w,h),io=co.getContext('2d').createImageData(w,h),iff=cf.getContext('2d').createImageData(w,h),S=E.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,k=i*4;io.data[k]=io.data[k+1]=io.data[k+2]=255;io.data[k+3]=Math.round(Oa[i]*255);
    const sx=x-P+x0,sy=y-P+y0;if(Fa[i]>0&&sx>=0&&sy>=0&&sx<W&&sy<H){const s=(sy*W+sx)*4;iff.data[k]=S[s];iff.data[k+1]=S[s+1];iff.data[k+2]=S[s+2];iff.data[k+3]=Math.round(Fa[i]*255)}}
  co.getContext('2d').putImageData(io,0,0);cf.getContext('2d').putImageData(iff,0,0);
  const k=Math.min(1,STK_OUT/Math.max(w,h)),out=stkCv(Math.round(w*k),Math.round(h*k)),x=out.getContext('2d');x.imageSmoothingQuality='high';
  x.save();x.shadowColor='rgba(40,24,12,.30)';x.shadowBlur=(ow*.8+6)*k;x.shadowOffsetY=(ow*.3+3)*k;x.drawImage(co,0,0,out.width,out.height);x.restore();
  x.drawImage(cf,0,0,out.width,out.height);return {mask,out,fell}}
/* v236: 아이폰은 webp를 못 만들어 PNG가 돼요 → 서버 한도(30만 자)를 넘으면 파티원에게 안 올라가요. 한도 안에 들 때까지 줄여요 */
const STK_LIM=270000;
function stkEncode(c){let d=c.toDataURL('image/webp',.86);if(d.startsWith('data:image/webp')&&d.length<=STK_LIM)return d;d=c.toDataURL('image/png');let cur=c;
  for(let i=0;i<8&&d.length>STK_LIM;i++){const k=Math.max(.5,Math.min(.9,Math.sqrt(STK_LIM/d.length)*.95)),s=stkCv(Math.max(24,Math.round(cur.width*k)),Math.max(24,Math.round(cur.height*k)));const x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cur,0,0,s.width,s.height);cur=s;d=s.toDataURL('image/png')}return d}

/* ── 화면: 게시물 패널 위 '음식 스티커' 보드 ── */
$('#pPost').insertAdjacentHTML('afterbegin',`<section class="stk-sec" id="stkSec" aria-label="음식 스티커">
  <div class="stk-head"><p class="mh-sh"><b>음식 스티커</b></p><span class="stk-acts">
    <button type="button" class="chip" id="stkCam"><span class="pxi" data-px="camera"></span>찍기</button>
    <button type="button" class="chip" id="stkPick"><span class="pxi" data-px="photo"></span>불러오기</button></span></div>
  <input type="file" id="stkFileCam" accept="image/*" capture="environment" hidden><input type="file" id="stkFile" accept="image/*" hidden>
  <p class="t-caption" id="stkWhere"></p>
  <div class="stk-month"><button type="button" class="stk-nav" data-stkm="-1" aria-label="이전 달">‹</button><b id="stkMon"></b><button type="button" class="stk-nav" data-stkm="1" aria-label="다음 달">›</button>
    <span class="stk-cnt" id="stkCnt"></span></div>
  <div class="stk-vt" role="group" aria-label="보기 방식"><button type="button" class="chip" data-stkv="grid" aria-pressed="true">모아보기</button><button type="button" class="chip" data-stkv="diary" aria-pressed="false">날짜별</button></div>
  <div class="stk-board" id="stkBoard"></div>
  <button type="button" class="btn2" id="stkSaveMon" hidden>이 달 컬렉션 이미지로 저장</button></section>`);
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="stkOv"><div class="modal stk-ed" role="dialog" aria-modal="true" aria-labelledby="stkT">
  <h2 id="stkT">음식 스티커 만들기</h2>
  <div class="stk-stage"><canvas id="stkOut" aria-label="스티커 미리보기"></canvas></div>
  <div class="stk-src"><canvas id="stkSrc" aria-label="원본 사진. 음식 부분을 누르면 그 부분을 남겨요"></canvas><p class="t-caption">음식이 잘리거나 다른 게 남으면 <b>왼쪽 원본에서 음식을 톡</b> 눌러 주세요. 어두운 곳은 지워지는 부분이에요.</p></div>
  <div class="stk-vt" role="group" aria-label="자르는 방식"><button type="button" class="chip" data-stkmode="auto" aria-pressed="true">배경 지우기</button><button type="button" class="chip" data-stkmode="circle" aria-pressed="false">동그랗게 자르기</button></div>
  <label class="stk-rng" id="stkStrW">배경 지우기 강도<input type="range" id="stkStr" min="0" max="100" value="50"></label>
  <label class="stk-rng" id="stkSmW">가장자리 다듬기<input type="range" id="stkSm" min="0" max="4" value="2"></label>
  <label class="stk-rng">외곽선 두께<input type="range" id="stkOw" min="1" max="10" value="5"></label>
  <div class="stk-memo"><input type="text" id="stkName" maxlength="20" placeholder="메뉴명 (예: 김치찌개)" list="stkNames" aria-label="메뉴명"><input type="date" id="stkDay" aria-label="날짜"></div>
  <datalist id="stkNames"></datalist>
  <div class="stk-btns"><button type="button" class="btn2" id="stkCancel">취소</button><button type="button" class="btn btn--primary" id="stkOk">스티커 붙이기</button></div></div></div>
<div class="ov" id="stkVw"><div class="modal stk-vw" role="dialog" aria-modal="true" aria-label="스티커 크게 보기"><img id="stkVwImg" alt="">
  <p class="stk-vw-t"><b id="stkVwName"></b><span class="t-caption" id="stkVwDay"></span></p>
  <div class="stk-btns"><button type="button" class="btn2" id="stkVwDel">삭제</button><button type="button" class="btn2" id="stkVwSave">이미지 저장</button><button type="button" class="btn btn--primary" id="stkVwClose">닫기</button></div></div></div>`);
pxPaint($('#stkSec'));

let stkMon='',stkView='grid',stkEd=null,stkVid='';
const stkThisMon=()=>ymd(new Date()).slice(0,7);
const stkMd=d=>{const t=new Date(d+'T00:00:00');return isNaN(t)?'':`${t.getMonth()+1}.${t.getDate()} (${WD[t.getDay()]})`};
function renderStk(){const B=$('#stkBoard');if(!B)return;const L=stkList();if(!stkMon)stkMon=stkThisMon();
  const M=L.filter(s=>String(s.day||'').slice(0,7)===stkMon).sort((a,b)=>String(b.day).localeCompare(String(a.day))||(b.ts||0)-(a.ts||0));
  const [y,m]=stkMon.split('-');$('#stkMon').textContent=`${y}년 ${+m}월`;$('#stkCnt').textContent=`${M.length}개의 요리`;
  $('[data-stkm="1"]').disabled=stkMon>=stkThisMon();
  $('#stkWhere').textContent=VISIT?`친구 파티룸(${VISIT})에 붙인 내 스티커예요 · 이 폰에만 저장돼요`:PARTY.id?'우리 파티룸 스티커 · 이 폰에만 저장돼요':'내 요리 스티커 · 이 폰에만 저장돼요';
  document.querySelectorAll('[data-stkv]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stkv===stkView)));
  $('#stkSaveMon').hidden=!M.length;
  if(!M.length){B.className='stk-board is-empty';B.innerHTML=`<p class="t-caption">${L.length?'이 달에는 스티커가 없어요.':'아직 스티커가 없어요.<br>「찍기」나 「불러오기」로 첫 요리를 붙여 보세요!'}</p>`;return}
  const tile=s=>`<button type="button" class="stk-t" data-stk="${esc(s.id)}" style="--rot:${stkRot(s.id)}deg" aria-label="${esc(s.name||'음식 스티커')} ${esc(s.day||'')} 크게 보기"><img src="${s.img}" alt="" loading="lazy"><span>${esc(s.name||'')}</span></button>`;
  if(stkView==='grid'){B.className='stk-board is-grid';B.innerHTML=M.map(tile).join('');return}
  const g={};for(const s of M)(g[s.day]=g[s.day]||[]).push(s);
  B.className='stk-board is-diary';B.innerHTML=Object.keys(g).map(d=>`<section class="stk-day"><p class="stk-dh">${stkMd(d)}</p><div>${g[d].map(tile).join('')}</div></section>`).join('')}
const _rpStk=renderPosts;renderPosts=function(){_rpStk.apply(this,arguments);renderStk()};
// 홈: 최근 스티커 미리보기
const _rrStk=renderRecent;renderRecent=function(){_rrStk.apply(this,arguments);const box=$('#mhRecent');if(!box)return;const L=stkList().sort((a,b)=>(b.ts||0)-(a.ts||0));
  box.insertAdjacentHTML('beforeend',`<div class="stk-strip"><p class="mh-sh"><b>음식 스티커</b><button type="button" class="btn--text" data-stkgo="">${L.length?`모아보기 ${L.length}개`:'만들러 가기'}</button></p>
    ${L.length?`<div class="stk-sr">${L.slice(0,4).map(s=>`<button type="button" class="stk-t" data-stkgo="${esc(s.id)}" style="--rot:${stkRot(s.id)}deg"><img src="${s.img}" alt="${esc(s.name||'음식 스티커')}"></button>`).join('')}</div>`:''}</div>`)};
$('#mhRecent').addEventListener('click',e=>{const g=e.target.closest('[data-stkgo]');if(!g)return;playSfx('select');setSub('post');
  setTimeout(()=>{const s=$('#stkSec');s&&s.scrollIntoView({block:'start'});if(g.dataset.stkgo){const t=document.querySelector(`#stkBoard [data-stk="${g.dataset.stkgo}"]`);t&&fxPop(t)}},60)});

/* 만들기 */
const stkOvOpen=id=>{$(id).classList.add('on');document.body.style.overflow='hidden'};
const stkOvClose=id=>{$(id).classList.remove('on');if(!document.querySelector('.ov.on'))document.body.style.overflow=''};
$('#stkCam').addEventListener('click',()=>{playSfx('tap');$('#stkFileCam').click()});
$('#stkPick').addEventListener('click',()=>{playSfx('tap');$('#stkFile').click()});
function stkLoad(file){return new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=no;fr.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>ok(im);im.src=fr.result};fr.readAsDataURL(file)})}
async function stkStart(file){if(!file)return;if(!/^image\//.test(file.type||'image/')){playSfx('error');toast('사진 파일만 쓸 수 있어요');return}
  if(stkList().length>=STK_MAX){playSfx('error');toast(`이 방에는 스티커를 ${STK_MAX}개까지 붙일 수 있어요. 오래된 걸 지워 주세요`);return}
  let im;try{im=await stkLoad(file)}catch(e){playSfx('error');toast('사진을 열지 못했어요');return}
  const k=Math.min(1,STK_S/Math.max(im.width,im.height)),W=Math.max(8,Math.round(im.width*k)),H=Math.max(8,Math.round(im.height*k));
  const c=stkCv(W,H),x=c.getContext('2d');x.drawImage(im,0,0,W,H);const data=x.getImageData(0,0,W,H).data;
  const lab=stkLab(data,W*H),C=stkClusters(lab,W,H),dc=new Float32Array(W*H);
  for(let i=0;i<W*H;i++){let b=1e12;for(const q of C){const d=stkD2(lab,i,q[0],q[1],q[2]);if(d<b)b=d}dc[i]=C.length?b:0}
  stkEd={W,H,data,lab,dc,src:c,mode:'auto',seed:null,res:null};
  $('#stkStr').value=50;$('#stkSm').value=2;$('#stkOw').value=5;$('#stkName').value='';const t=ymd(new Date());$('#stkDay').value=t;$('#stkDay').max=t;
  $('#stkNames').innerHTML=[...new Set(ALL().map(r=>r.name))].slice(0,400).map(n=>`<option value="${esc(n)}">`).join('');
  stkSetMode('auto');stkOvOpen('#stkOv');stkRun();setTimeout(()=>$('#stkName').focus({preventScroll:true}),50)}
['#stkFileCam','#stkFile'].forEach(s=>$(s).addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];e.target.value='';stkStart(f)}));
function stkSetMode(m){stkEd.mode=m;document.querySelectorAll('[data-stkmode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stkmode===m)));$('#stkStrW').hidden=m!=='auto';$('#stkSmW').hidden=m!=='auto'}
let stkT=0;const stkRunSoon=()=>{clearTimeout(stkT);stkT=setTimeout(stkRun,90)};
function stkRun(){if(!stkEd)return;const E=stkEd;const r=stkProcess(E,{mode:E.mode,seed:E.seed,str:+$('#stkStr').value,sm:+$('#stkSm').value,ow:+$('#stkOw').value});E.res=r;
  if(r.fell&&E.mode==='auto'&&!E.warned){E.warned=1;toast('배경이 복잡해서 동그랗게 잘랐어요. 강도를 바꾸거나 음식을 톡 눌러 보세요')}
  const o=$('#stkOut');o.width=r.out.width;o.height=r.out.height;o.getContext('2d').drawImage(r.out,0,0);
  // 원본 미리보기: 지워지는 곳을 어둡게
  const s=$('#stkSrc');s.width=E.W;s.height=E.H;const x=s.getContext('2d');x.drawImage(E.src,0,0);const id=x.getImageData(0,0,E.W,E.H);
  for(let i=0;i<E.W*E.H;i++)if(!r.mask[i]){id.data[i*4]*=.35;id.data[i*4+1]*=.35;id.data[i*4+2]*=.35}x.putImageData(id,0,0);
  if(E.seed){x.lineWidth=3;x.strokeStyle='#fff';x.beginPath();x.arc(E.seed[0],E.seed[1],7,0,7);x.stroke()}}
['#stkStr','#stkSm','#stkOw'].forEach(s=>$(s).addEventListener('input',stkRunSoon));
$('#stkOv').addEventListener('click',e=>{if(e.target.id==='stkOv'){stkOvClose('#stkOv');stkEd=null;return}
  const m=e.target.closest('[data-stkmode]');if(m&&stkEd){playSfx('select');stkSetMode(m.dataset.stkmode);fxPop(m);stkRun()}});
$('#stkSrc').addEventListener('click',e=>{if(!stkEd)return;const c=e.currentTarget,b=c.getBoundingClientRect();
  stkEd.seed=[Math.round((e.clientX-b.left)/b.width*stkEd.W),Math.round((e.clientY-b.top)/b.height*stkEd.H)];playSfx('select');stkRun();fxPop($('#stkOut'))});
$('#stkCancel').addEventListener('click',()=>{playSfx('tap');stkOvClose('#stkOv');stkEd=null});
$('#stkOk').addEventListener('click',()=>{if(!stkEd||!stkEd.res)return;const day=$('#stkDay').value||ymd(new Date());
  const s={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),img:stkEncode(stkEd.res.out),name:$('#stkName').value.replace(/\s+/g,' ').trim().slice(0,20),day,ts:Date.now()};
  const L=stkList();L.unshift(s);if(!stkStore(L))return;stkOvClose('#stkOv');stkEd=null;stkMon=day.slice(0,7);renderStk();if(typeof renderRecent==='function')renderRecent();
  playSfx('success');toast('스티커를 붙였어요!');const t=document.querySelector(`#stkBoard [data-stk="${s.id}"]`);if(t){t.scrollIntoView({block:'nearest'});fxPop(t)}});

/* 보드: 달 이동 · 보기 방식 · 크게 보기 */
$('#stkSec').addEventListener('click',async e=>{
  const n=e.target.closest('[data-stkm]');if(n){const [y,m]=stkMon.split('-').map(Number);const d=new Date(y,m-1+(+n.dataset.stkm),1);const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    if(k>stkThisMon())return;stkMon=k;playSfx('select');renderStk();fxPop($('#stkBoard'));return}
  const v=e.target.closest('[data-stkv]');if(v){stkView=v.dataset.stkv;playSfx('select');renderStk();fxPop(v);return}
  const t=e.target.closest('[data-stk]');if(t){playSfx('select');stkOpenView(t.dataset.stk);return}
  if(e.target.closest('#stkSaveMon')){const b=e.target.closest('#stkSaveMon');b.disabled=true;
    try{const M=stkList().filter(s=>String(s.day||'').slice(0,7)===stkMon).sort((a,b)=>String(a.day).localeCompare(String(b.day))||(a.ts||0)-(b.ts||0));
      const url=await stkCollage(M,stkMon);await stkSaveImage(url,'냉털셰프_요리기록_'+stkMon);fxPop(b)}catch(x){playSfx('error');toast('이미지를 만들지 못했어요')}b.disabled=false}});
function stkOpenView(id){const s=stkList().find(x=>x.id===id);if(!s)return;stkVid=id;$('#stkVwImg').src=s.img;$('#stkVwImg').alt=s.name||'음식 스티커';
  $('#stkVwName').textContent=s.name||'이름 없는 요리';$('#stkVwDay').textContent=stkMd(s.day);const d=$('#stkVwDel');d.textContent='삭제';d.dataset.arm='';stkOvOpen('#stkVw');fxPop($('#stkVwImg'))}
$('#stkVw').addEventListener('click',e=>{if(e.target.id==='stkVw'||e.target.closest('#stkVwClose')){stkOvClose('#stkVw');return}});
$('#stkVwDel').addEventListener('click',e=>{const b=e.currentTarget;if(!b.dataset.arm){b.dataset.arm='1';b.textContent='한 번 더 누르면 지워요';playSfx('tap');fxShake(b);return}
  stkStore(stkList().filter(x=>x.id!==stkVid));stkOvClose('#stkVw');playSfx('reject');toast('스티커를 지웠어요');renderStk();renderRecent()});
$('#stkVwSave').addEventListener('click',async()=>{const s=stkList().find(x=>x.id===stkVid);if(!s)return;
  const im=new Image();im.src=s.img;await im.decode().catch(()=>{});const c=stkCv(im.naturalWidth||1,im.naturalHeight||1);c.getContext('2d').drawImage(im,0,0);
  await stkSaveImage(c.toDataURL('image/png'),'냉털셰프_스티커_'+(s.name||s.day||'요리').replace(/[^0-9A-Za-z가-힣_-]/g,''))});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('#stkVw').classList.contains('on'))stkOvClose('#stkVw');else if($('#stkOv').classList.contains('on')){stkOvClose('#stkOv');stkEd=null}});

/* 이 달 컬렉션을 한 장의 이미지로 (1080×1350) */
async function stkCollage(M,mon){try{await document.fonts.ready}catch(e){}
  const cs=getComputedStyle(document.documentElement),v=(n,d)=>cs.getPropertyValue(n).trim()||d;
  const acc=v('--accent-point','#FF5A36'),bg=v('--bg-main','#FFF6E0'),ink=v('--surface-sub','#2B1E16');
  const W=1080,H=1350,c=stkCv(W,H),x=c.getContext('2d');const F='"Galmuri11","Pretendard",sans-serif';
  x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(0,0,W,H);
  x.globalAlpha=.17;x.fillStyle=acc;const g=60;for(let i=0;i<W;i+=g*2)x.fillRect(i,0,g,H);for(let j=0;j<H;j+=g*2)x.fillRect(0,j,W,g);x.globalAlpha=1;
  const halo=(t,px,py,size,wt,al)=>{x.font=`${wt} ${size}px ${F}`;x.textAlign=al||'left';x.lineJoin='round';x.lineWidth=Math.max(6,size*.22);x.strokeStyle='#fff';x.strokeText(t,px,py);x.fillStyle=ink;x.fillText(t,px,py)};
  const [y,m]=mon.split('-');halo('나의 요리 기록',70,110,34,400);halo(`${y}년 ${+m}월`,70,200,78,700);
  const badge=`${M.length}개의 요리`;x.font=`700 34px ${F}`;const bw=x.measureText(badge).width+56;
  x.save();x.shadowColor='rgba(0,0,0,.15)';x.shadowBlur=12;x.fillStyle='#fff';x.beginPath();x.roundRect?x.roundRect(W-70-bw,70,bw,64,32):x.rect(W-70-bw,70,bw,64);x.fill();x.restore();
  x.fillStyle=ink;x.textAlign='center';x.fillText(badge,W-70-bw/2,114);
  const L=M.slice(0,20),n=L.length,cols=n<=1?1:n<=4?2:n<=9?3:4,rows=Math.ceil(n/cols),top=260,bot=H-110;
  const cw=(W-100)/cols,ch=Math.min((bot-top)/rows,cw*1.2),oy=top+((bot-top)-ch*rows)/2;
  for(let i=0;i<n;i++){const s=L[i],im=new Image();im.src=s.img;try{await im.decode()}catch(e){continue}
    const cx=50+(i%cols+.5)*cw,cy=oy+(Math.floor(i/cols)+.5)*ch,lab=s.name?Math.min(40,ch*.16):0,bw2=cw*.92,bh=(ch-lab)*.92;
    const k=Math.min(bw2/im.naturalWidth,bh/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
    x.save();x.translate(cx,cy-lab/2);x.rotate(stkRot(s.id)*Math.PI/180);x.drawImage(im,-w/2,-h/2,w,h);x.restore();
    if(s.name)halo(s.name,cx,cy-lab/2+h/2+lab*.9,Math.round(lab*.72),700,'center')}
  if(M.length>n)halo(`+${M.length-n}개 더`,W-70,H-120,30,700,'right');
  halo('냉털 셰프',W-70,H-50,28,700,'right');return c.toDataURL('image/png')}

/* 이미지 저장: 앱이면 사진첩(Pictures/NaengteolChef), 폰 웹이면 공유 창, PC면 내려받기 */
async function stkSaveImage(url,name){
  const B=window.FridgeBridge;
  if(B&&typeof B.saveImage==='function'){const r=B.saveImage(url.split(',')[1],name);playSfx(r?'copy':'error');toast(r==='saved'?'사진첩(Pictures/NaengteolChef)에 저장했어요':r==='shared'?'저장하거나 보낼 앱을 골라 주세요':'저장하지 못했어요');return}
  if(B){playSfx('error');toast('앱을 새 버전(APK)으로 업데이트하면 사진첩에 저장할 수 있어요');return}
  try{const blob=await (await fetch(url)).blob();const f=new File([blob],name+'.png',{type:'image/png'});
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});playSfx('copy');return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);playSfx('copy');toast('이미지를 저장했어요')}
  catch(e){if(e&&e.name==='AbortError')return;playSfx('error');toast('저장하지 못했어요')}}
