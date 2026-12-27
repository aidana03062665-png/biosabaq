/* Офлайн жұмыс және «Орнату» түймесі (телефон, тақта, ноутбук) */
(function(){
  if('serviceWorker' in navigator && location.protocol.startsWith('http')){
    addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>{const inst=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true||!!window.Capacitor;if(window.V3D&&V3D.mob&&!inst)return;/* телефон браузерінде 170 МБ-ты фонда жүктемейміз – тек орнатылған қосымшада */const go=()=>{if(r.active)r.active.postMessage('fill')};setTimeout(go,25000);setInterval(go,240000)}).catch(()=>{}));
  }
  let ev=null;const ru=()=>document.documentElement.lang==='ru';
  const b=document.createElement('button');b.className='sbtn instb';b.hidden=true;
  const txt=()=>{b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg><span>'+(ru()?'Установить':'Орнату')+'</span>'};
  txt();new MutationObserver(txt).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;b.hidden=false;const s=document.getElementById('sbtn');s&&s.before(b)});
  b.onclick=async()=>{if(!ev)return;ev.prompt();await ev.userChoice;ev=null;b.hidden=true};
  addEventListener('appinstalled',()=>{b.hidden=true});
})();
