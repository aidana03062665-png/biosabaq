/* Таймер: кез келген тапсырмаға қалқымалы таймер. Әр бетте оң жақ төменгі бұрышта ⏱ түймесі бар.
   Тапсырмадағы <button class="tmb" data-min="3" data-lbl="...">⏱</button> түймесі таймерді сол уақытпен ашады.
   window.BTimer.open(минут, атауы) — кодтан ашу. Әдепкі уақыт localStorage 'bs_tdef' ішінде. */
(function(){
  const ru=()=>document.documentElement.lang==='ru';
  const T=(k,r)=>ru()?r:k;
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  let total=(+get('bs_tdef')||3)*60, left=total, run=false, last=0, raf=0, label='';
  let snd=get('bs_tsnd')!=='0';

  const fab=document.createElement('button');
  fab.className='tfab';fab.setAttribute('aria-label','Таймер');
  fab.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5M12 2.5V5"/></svg><b></b>';

  const box=document.createElement('div');box.className='tbox';box.hidden=true;
  box.innerHTML=`<div class="th"><span class="tl"></span><button class="tx" aria-label="close">✕</button></div>
  <div class="tring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg"/></svg><div class="td">3:00</div></div>
  <div class="tpre"></div>
  <div class="tadj"><button data-d="-60">−1′</button><button data-d="-10">−10″</button><button data-d="10">+10″</button><button data-d="60">+1′</button></div>
  <div class="tctl"><button class="tgo"></button><button class="trs"></button></div>
  <div class="topt"><label><input type="checkbox" class="tsnd"> <span class="tsl"></span></label><button class="tbig"></button><button class="tdef"></button></div>`;
  if(document.body)document.body.append(fab,box);else document.addEventListener('DOMContentLoaded',()=>document.body.append(fab,box));

  const $=s=>box.querySelector(s);
  const PRE=[1,2,3,5,7,10,15];
  const fmt=s=>{s=Math.max(0,Math.ceil(s));const m=Math.floor(s/60),x=s%60;return m+':'+String(x).padStart(2,'0')};

  function txt(){
    $('.tl').textContent=label||T('Таймер','Таймер');
    $('.tgo').textContent=run?T('⏸ Тоқтату','⏸ Пауза'):(left<total&&left>0?T('▶ Жалғастыру','▶ Продолжить'):T('▶ Бастау','▶ Старт'));
    $('.trs').textContent=T('↺ Қайта','↺ Сброс');
    $('.tsl').textContent=T('Дыбыс','Звук');
    $('.tbig').textContent=T('⛶ Үлкен','⛶ Крупно');
    $('.tdef').textContent=T('Әдепкі етіп сақтау','Сделать по умолчанию');
    $('.tpre').innerHTML=PRE.map(m=>`<button data-m="${m}" class="${total===m*60?'on':''}">${m}′</button>`).join('');
    $('.tsnd').checked=snd;
  }
  function draw(){
    const d=$('.td');d.textContent=fmt(left);
    const c=2*Math.PI*52,fr=total?left/total:0;
    const fg=$('.fg');fg.style.strokeDasharray=c;fg.style.strokeDashoffset=c*(1-fr);
    box.classList.toggle('warn',left<=10&&left>0);box.classList.toggle('done',left<=0);
    fab.classList.toggle('run',run);fab.querySelector('b').textContent=(run||left<total)&&left>0?fmt(left):'';
  }
  function tick(ts){
    if(!run)return;
    if(last)left-=(ts-last)/1000;last=ts;
    if(left<=0){left=0;run=false;draw();txt();ring();return}
    draw();raf=requestAnimationFrame(tick);
  }
  function ring(){
    box.hidden=false;
    if(!snd)return;
    try{const A=new (window.AudioContext||window.webkitAudioContext)();
      [0,0.35,0.7].forEach(o=>{const os=A.createOscillator(),g=A.createGain();os.type='sine';os.frequency.value=880;g.gain.setValueAtTime(0.0001,A.currentTime+o);g.gain.exponentialRampToValueAtTime(0.4,A.currentTime+o+0.02);g.gain.exponentialRampToValueAtTime(0.0001,A.currentTime+o+0.3);os.connect(g).connect(A.destination);os.start(A.currentTime+o);os.stop(A.currentTime+o+0.32)});
    }catch(e){}
  }
  function set(sec){total=Math.max(10,sec);left=total;run=false;cancelAnimationFrame(raf);draw();txt()}
  function start(){if(left<=0)left=total;run=true;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);txt()}
  function pause(){run=false;cancelAnimationFrame(raf);draw();txt()}

  box.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.m){set(+b.dataset.m*60);return}
    if(b.dataset.d){const d=+b.dataset.d;total=Math.max(10,total+d);left=Math.max(0,Math.min(total,left+d));if(left===0&&d>0)left=d;draw();txt();return}
    if(b.classList.contains('tgo')){run?pause():start();return}
    if(b.classList.contains('trs')){set(total);return}
    if(b.classList.contains('tx')){box.hidden=true;box.classList.remove('big');return}
    if(b.classList.contains('tbig')){box.classList.toggle('big');return}
    if(b.classList.contains('tdef')){put('bs_tdef',String(Math.round(total/60)||1));b.textContent='✓';setTimeout(txt,1200);return}
  });
  box.addEventListener('change',e=>{if(e.target.classList.contains('tsnd')){snd=e.target.checked;put('bs_tsnd',snd?'1':'0')}});
  fab.onclick=()=>{box.hidden=!box.hidden;if(!box.hidden){txt();draw()}};

  // Терезені саусақпен/тінтуірмен сүйреп жылжыту
  (function drag(){let sx,sy,ox,oy,on=false;const h=()=>$('.th');
    box.addEventListener('pointerdown',e=>{if(!e.target.closest('.th')||e.target.closest('button'))return;on=true;const r=box.getBoundingClientRect();sx=e.clientX;sy=e.clientY;ox=r.left;oy=r.top;box.setPointerCapture(e.pointerId)});
    box.addEventListener('pointermove',e=>{if(!on)return;box.style.left=Math.max(0,Math.min(innerWidth-80,ox+e.clientX-sx))+'px';box.style.top=Math.max(0,Math.min(innerHeight-60,oy+e.clientY-sy))+'px';box.style.right='auto';box.style.bottom='auto'});
    box.addEventListener('pointerup',()=>{on=false});})();

  // Тапсырмалардағы ⏱ түймелері
  document.addEventListener('click',e=>{const b=e.target.closest('.tmb');if(!b||b.hasAttribute('data-ans'))return;e.preventDefault();open(+b.dataset.min||Math.round(total/60),b.dataset.lbl||'')});

  function open(min,lbl){label=lbl||'';set(min*60);box.hidden=false;txt();draw()}
  window.BTimer={open,start,pause,set:m=>set(m*60)};
  txt();draw();
})();
