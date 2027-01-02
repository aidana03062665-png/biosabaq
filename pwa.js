/* Офлайн жұмыс және «Орнату» түймесі (телефон, тақта, ноутбук) */
(function(){
  if('serviceWorker' in navigator && location.protocol.startsWith('http')){
    const SW=navigator.serviceWorker;let had=!!SW.controller,reg=null,chk=Date.now();
    const inst=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true||!!window.Capacitor;
    const say=m=>{const a=reg&&reg.active;if(a)a.postMessage(m)};
    addEventListener('load',()=>SW.register('sw.js').then(()=>SW.ready).then(r=>{reg=r;setTimeout(()=>say('soft'),6000);
      if(window.V3D&&V3D.mob&&!inst())return;/* телефон браузерінде 170 МБ-ты фонда жүктемейміз – тек орнатылған қосымшада */
      setTimeout(()=>say('fill'),25000);setInterval(()=>say('fill'),240000)}).catch(()=>{}));
    /* телефонда бет күндеп ашық тұрады: қайта қарағанда жаңа нұсқаны тексереді */
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&reg&&Date.now()-chk>6e5){chk=Date.now();reg.update().catch(()=>{})}});
    /* жаңа нұсқа дайын: басты бет жаңа ашылса, өзі жаңарады; сабақ кезінде түйме ғана шығады */
    SW.addEventListener('controllerchange',()=>{if(!had){had=true;return}let n=0;try{n=+sessionStorage.getItem('bs_upd')||0}catch(e){}
      const go=()=>{try{sessionStorage.setItem('bs_upd',Date.now())}catch(e){}location.reload()};
      if(Date.now()-n>6e4&&/^(#home)?$/.test(location.hash)&&performance.now()<30000)return go();
      if(document.querySelector('.updb'))return;const u=document.createElement('button');u.className='updb';u.textContent=document.documentElement.lang==='ru'?'Вышла новая версия. Обновить':'Жаңа нұсқа шықты. Жаңарту';u.onclick=go;document.body.append(u)});
  }
  let ev=null;const ru=()=>document.documentElement.lang==='ru';
  const b=document.createElement('button');b.className='sbtn instb';b.hidden=true;
  const txt=()=>{b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg><span>'+(ru()?'Установить':'Орнату')+'</span>'};
  txt();new MutationObserver(txt).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;b.hidden=false;const s=document.getElementById('sbtn');s&&s.before(b)});
  b.onclick=async()=>{if(!ev)return;ev.prompt();await ev.userChoice;ev=null;b.hidden=true};
  addEventListener('appinstalled',()=>{b.hidden=true});
})();
