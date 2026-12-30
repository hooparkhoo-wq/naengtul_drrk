/* ── v490 재료로 레시피 찾기 ──
   레시피 검색(#rq) · 소셜 레시피 검색(#igQ)에서 재료를 치면 그 재료가 들어간 레시피가 나와요.
   · 재료 목록(필수 · 선택)뿐 아니라 만드는 법에 나온 재료도 봐요
   · 비슷한 재료는 같이 찾아요 (돼지고기 → 삼겹살 · 목살 · 앞다리살 … / 계란 ↔ 달걀 / 버섯 → 표고 · 팽이 …) */
(function(){
  const GROUP={
    돼지고기:['돼지','삼겹','목살','앞다리','뒷다리','항정','갈매기살','돈육','돈까스','돈가스','대패'],
    소고기:['소고기','쇠고기','차돌','등심','안심','양지','사태','우둔','홍두깨','갈비살','채끝','부채살','다짐육'],
    닭고기:['닭','치킨','닭가슴','닭다리','닭봉','닭날개','닭안심'],
    고기:['고기','돼지','삼겹','목살','소고기','쇠고기','차돌','닭','오리','양고기','다짐육','베이컨','햄','스팸'],
    계란:['계란','달걀','메추리알','노른자','흰자'],
    파:['대파','쪽파','실파','파'],
    고추:['고추','청양','홍고추','풋고추','꽈리고추'],
    버섯:['버섯','표고','팽이','새송이','느타리','양송이','목이'],
    김치:['김치','묵은지','깍두기','열무김치'],
    치즈:['치즈','모짜렐라','체다','파마산','리코타','크림치즈'],
    면:['면','라면','국수','우동','파스타','스파게티','소면','중면','당면','쌀국수','칼국수','메밀'],
    두부:['두부','순두부','연두부'],
    해산물:['새우','오징어','문어','조개','바지락','홍합','생굴','꽃게','게살','대게','낙지','쭈꾸미','주꾸미','관자','전복','멸치','어묵'],
    생선:['생선','고등어','연어','참치','삼치','갈치','명태','동태','대구','꽁치','광어'],
    햄:['햄','스팸','소시지','비엔나','베이컨'],
    밥:['밥','햇반','쌀밥','현미밥','찬밥'],
    떡:['떡','가래떡','떡볶이떡','떡국떡'],
    양파:['양파','적양파'],
    마늘:['마늘','다진마늘','통마늘'],
    감자:['감자','알감자'],
  };
  const ALI=k=>{try{return (typeof ALIAS!=='undefined'&&ALIAS[k])||k}catch(e){return k}};
  const n=s=>String(s||'').toLowerCase().replace(/[\s·,()@▶✎#]/g,'');
  /* 낱말 하나 → 같이 찾을 낱말들 */
  function alts(t){const a=new Set([n(t),n(ALI(t))]);for(const k of [t,ALI(t)]){const g=GROUP[k]||GROUP[n(k)];if(g)g.forEach(x=>a.add(n(x)))}
    /* 「달걀」처럼 다른 이름으로 들어간 경우도 */for(const [k,v] of Object.entries(typeof ALIAS!=='undefined'?ALIAS:{}))if(v===t||v===ALI(t))a.add(n(k));
    return [...a].filter(Boolean)}
  const toks=q=>String(q||'').split(/[\s,]+/).filter(Boolean).map(alts);
  /* 만드는 법은 두 글자 이상 낱말만 봐요(「면」 · 「파」처럼 한 글자는 문장 속에 흔해서) */
  const hayR=r=>({m:n([r.name,...(r.req||[]),...(r.opt||[]),r.point||''].join(' ')),s:n((r.steps||[]).join(' '))});
  const hit=(H,w)=>H.m.includes(w)||(w.length>=2&&H.s.includes(w));
  window.ingMatch=(r,q)=>{if(!r)return false;const H=hayR(r);return toks(q).every(A=>A.some(w=>hit(H,w)))};

  /* 레시피 검색 */
  if(typeof renderSearch==='function'){renderSearch=function(){
    const q=rqNow(),box=$('#srch');if(!q){box.hidden=true;return}
    const T=toks(q);const nm0=r=>n(r.name);
    const m=r=>{const H=hayR(r);return T.every(A=>A.some(w=>hit(H,w)))};
    const nameHit=r=>T.every(A=>A.some(w=>nm0(r).includes(w)));
    /* 재료 목록에 바로 있는 걸 앞에 */const ingHit=r=>{const h=n([...(r.req||[]),...(r.opt||[])].join(' '));return T.every(A=>A.some(w=>h.includes(w)))};
    const list=ALL().filter(r=>m(r)&&toolOk(r)&&st.diff.has(r.diff)&&modeOk(r)).map(ev).filter(e=>!FULL_ONLY||!e.reqMiss.length).sort((a,b)=>(nameHit(b.r)-nameHit(a.r))||(ingHit(b.r)-ingHit(a.r))||a.reqMiss.length-b.reqMiss.length||b.used.length-a.used.length||(b.r.rev||0)-(a.r.rev||0));
    box.hidden=false;
    $('#srt').textContent=`'${q}' 검색 결과 ${list.length}개`;
    $('#srs').textContent=list.length?'메뉴 이름이 맞는 것 → 그 재료가 들어간 것 순서예요. 비슷한 재료(예: 돼지고기 → 삼겹살 · 목살)도 같이 찾아요.':'찾는 메뉴가 없어요. 다른 이름이나 재료로 검색해 보세요.';
    $('#srg').innerHTML=list.slice(0,srN).map(e=>card(e,e.reqMiss.length?'up':'ready',false)).join('');
    $('#srmore').hidden=list.length<=srN}}

  /* 소셜 레시피 검색: 이름 · 재료 · 계정 + 만드는 법 · 비슷한 재료 */
  if(typeof igqOk==='function'){igqOk=function(r){if(!IGQ)return true;if(!r)return false;
    const H={m:n([r.name,...(r.req||[]),...(r.opt||[]),r.from?igWho(r.from):'',r.from||'',r.point||'',typeof cuisOf==='function'?cuisOf(r):''].join(' ')),s:n((r.steps||[]).join(' '))};
    return toks(IGQ).every(A=>A.some(w=>hit(H,w)))}}
})();
