/* Интерактивті тақта режимі: бүкіл бетті экранға сай үлкейтеді, түймелерді саусаққа ыңғайлы етеді */
(function(){
  const KEY='bs_board',KM='bs_bz',root=document.documentElement;
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const ru=()=>root.lang==='ru';
  let on=get(KEY), mult=parseFloat(get(KM))||1;
  if(on===null){ // бірінші кіру: үлкен сенсорлы экран болса – өзі қосылады
    on=(matchMedia('(any-pointer:coarse)').matches&&Math.max(screen.width,innerWidth)>=1500)?'1':'0';
  }
  const btn=document.createElement('button');btn.className='bbtn';btn.id='bbtn';
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg><span></span>';
  const dock=document.createElement('div');dock.className='bdock';
  dock.innerHTML='<button data-b="-" aria-label="A-">A−</button><button data-b="+" aria-label="A+">A+</button><button data-b="f" aria-label="fullscreen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button data-b="x" class="bx"></button>';
  function txt(){btn.querySelector('span').textContent=ru()?'Доска':'Тақта';btn.title=ru()?'Режим интерактивной доски':'Интерактивті тақта режимі';const x=dock.querySelector('.bx');x.textContent='✕';x.title=ru()?'Обычный вид':'Қалыпты түр';dock.querySelector('[data-b=f]').title=ru()?'Во весь экран':'Толық экран';dock.querySelector('[data-b="+"]').title=ru()?'Крупнее':'Үлкейту';dock.querySelector('[data-b="-"]').title=ru()?'Мельче':'Кішірейту'}
  function apply(rerender){
    const b=on==='1';document.body.classList.toggle('board',b);btn.classList.toggle('on',b);
    const z=b?Math.max(1,Math.min(3,innerWidth/1440))*mult:(innerWidth>=1600&&!matchMedia('(max-height:500px)').matches?Math.min(2.4,innerWidth/1440):1); // үлкен экран (тақта, 4K): бет өзі үлкейеді
    document.body.classList.toggle('bigscr',!b&&z>1);
    root.style.zoom=z===1?'':z;window.__Z=z;
    root.style.setProperty('--vh',(innerHeight/z/100)+'px');
    if(rerender)dispatchEvent(new HashChangeEvent('hashchange'));
  }
  btn.onclick=()=>{on=on==='1'?'0':'1';put(KEY,on);apply(true);if(on==='1')full(true)};
  function full(want){try{if(want&&!document.fullscreenElement)root.requestFullscreen().catch(()=>{});else if(!want&&document.fullscreenElement)document.exitFullscreen()}catch(e){}}
  dock.onclick=e=>{const k=e.target.closest('button');if(!k)return;const a=k.dataset.b;
    if(a==='+'||a==='-'){mult=Math.max(.7,Math.min(1.5,+(mult+(a==='+'?.1:-.1)).toFixed(2)));put(KM,mult);apply(true)}
    else if(a==='f')full(!document.fullscreenElement);
    else if(a==='x'){on='0';put(KEY,on);full(false);apply(true)}};
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const z=window.__Z;apply(false);if(window.__Z!==z)dispatchEvent(new HashChangeEvent('hashchange'))},250)});
  /* Платформа claude.ai ішінде экранның бір бөлігінде (бүйір панельде) ашылса – толық экранға шығаруды ұсынады */
  const fit=document.createElement('div');fit.className='bfit';fit.hidden=true;
  function fitCheck(){
    const embedded=window.top!==window, small=(screen.width-innerWidth>260)||(screen.height-innerHeight>300);
    const show=embedded&&small&&!document.fullscreenElement&&!fit._closed;
    fit.hidden=!show;if(!show)return;
    const can=document.fullscreenEnabled;
    fit.innerHTML=`<span>${ru()?'Платформа открыта только в части экрана.':'Платформа экранның бір бөлігінде ғана ашылып тұр.'} ${can?'':(ru()?'Нажмите вверху справа кнопку «Развернуть / Открыть на весь экран».':'Жоғарғы оң жақтағы «Толық экран / Жаңа бетте ашу» түймесін басыңыз.')}</span>${can?`<button data-f>${ru()?'⛶ На весь экран':'⛶ Толық экранға'}</button>`:''}<button data-c aria-label="close">✕</button>`;
  }
  fit.onclick=e=>{if(e.target.closest('[data-f]')){if(screen.width>=1500&&on!=='1'){on='1';put(KEY,on);document.body.classList.add('board');btn.classList.add('on')}try{root.requestFullscreen().catch(()=>{})}catch(_){}}else if(e.target.closest('[data-c]')){fit._closed=true;fit.hidden=true}};
  document.addEventListener('fullscreenchange',()=>{fitCheck();setTimeout(()=>{const z=window.__Z;apply(false);if(window.__Z!==z)dispatchEvent(new HashChangeEvent('hashchange'))},300)});
  addEventListener('resize',()=>fitCheck());
  function init(){const s=document.getElementById('sbtn');s.before(btn);document.body.appendChild(dock);document.body.prepend(fit);txt();fitCheck();apply(on==='1');
    new MutationObserver(()=>{txt();fitCheck()}).observe(root,{attributes:true,attributeFilter:['lang']})}
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',init);else init();
})();
