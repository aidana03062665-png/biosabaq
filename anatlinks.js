/* Адам анатомиясы атласын (anat, brainparts, mtypes) оқу мақсаттарына қосу */
(function(){if(!window.OG)return;
const A=(k,s,kz,ru)=>[k,s,[kz,ru]];
const set=(code,m,s,extra)=>{const g=+code.split('.')[0],x=OG[g]&&OG[g].goals[code];if(!x)return;if(m){const old=[x.m,x.s];x.m=m;x.s=s||'';if(old[0]&&old[0]!==m)extra=extra.concat([A(old[0],old[1]||'',...((window.MODELS&&MODELS[old[0]]&&MODELS[old[0]].n)||(window.REAL&&REAL.name&&REAL.name(old[0]))||[old[0],old[0]]))])}
 x.m2=(extra||[]).concat((x.m2||[]).filter(a=>!(extra||[]).some(b=>b[0]===a[0]&&b[1]===a[1])))};
const musc=A('anat','musc','Бұлшықет жүйесі','Мышечная система'),skel=A('anat','skel','Қаңқа','Скелет'),peel=A('anat','','Қабаттап ашу','Послойно'),
 org=A('anat','org','Ішкі мүшелер','Внутренние органы'),nerv=A('anat','nerv','Ми мен жұлын','Головной и спинной мозг'),vess=A('anat','vess','Қан тамырлары','Сосуды'),
 mt=A('mtypes','','Бұлшықет ұлпасының түрлері','Виды мышечной ткани'),bp=A('brainparts','','Ми бөлімдері','Отделы мозга'),bpc=A('brainparts','cut','Мидың кесіндісі','Разрез мозга');
set('8.1.6.5','mtypes','',[musc]);
set('8.1.6.6','anat','musc',[mt,peel]);
set('8.1.6.1',null,null,[skel,musc,peel]);
['8.1.6.2','8.1.6.3','8.1.6.4'].forEach(c=>set(c,null,null,[skel]));
set('8.4.4.1',null,null,[skel,musc]);
set('8.1.5.3','anat','',[]);set('8.1.5.4','anat','',[]);
set('7.1.7.4','brainparts','',[bpc,nerv]);set('7.1.7.2',null,null,[nerv,bp]);
set('7.4.2.1',null,null,[peel,org]);set('7.1.6.4',null,null,[skel,musc]);
set('8.1.3.12',null,null,[vess]);
const rsp=A('resp','','Тыныс алу мүшелерінің эволюциясы','Эволюция органов дыхания'),kn=A('knee','','Тізе рефлексі','Коленный рефлекс'),lob=A('brainparts','lobes','Ми қыртысының бөліктері','Доли коры');
set('7.1.4.4','resp','',[A('resp','inv','Омыртқасыздар','Беспозвоночные'),A('resp','vert','Омыртқалылар','Позвоночные')]);
set('7.1.4.5',null,null,[rsp]);set('7.1.4.3',null,null,[A('resp','plant','Өсімдіктердің тыныс алуы','Дыхание растений')]);set('7.1.4.1',null,null,[rsp]);set('7.1.7.5','knee','',[A('reflex','','Рефлекс доғасы','Рефлекторная дуга')]);
set('7.1.7.2',null,null,[kn]);set('7.1.7.4',null,null,[lob,kn]);set('8.1.7.2',null,null,[lob]);set('8.1.7.7',null,null,[kn]);set('9.1.7.1',null,null,[kn]);set('9.1.6.1',null,null,[musc,mt]);set('9.1.6.2',null,null,[mt]);

/* шынайы модельдерді мақсат мәтіні бойынша қосу (тізімнің басына) */
const R=[[/жүрек|қан айналым|қан тамыр/i,A('rheart','','Жүрек (шынайы)','Сердце (реалистичное)')],[/жүректің құрылысы|жүрек құрылысы/i,A('rheart','in','Жүректің ішкі құрылысы','Внутреннее строение сердца')],
 [/тыныс алу|өкпе/i,A('rlungs','','Өкпе (шынайы)','Лёгкие (реалистичные)')],[/ас қорыту|асқазан|ішек|бауыр/i,A('rdigest','','Ас қорыту жүйесі (шынайы)','Пищеварение (реалистичное)')],
 [/бүйрек|зәр|несеп|бөліп шығару/i,A('rkidney','','Бүйрек кесіндісі (шынайы)','Разрез почки (реалистичный)')],[/ми(дың)? |ми бөлім|жүйке жүйесі|қыртыс/i,A('rbrain','','Ми (шынайы)','Мозг (реалистичный)')],
 [/бұлшықет|қаңқа|тірек|сүйек|мүшелер жүйесі/i,A('rbody','','Шынайы адам анатомиясы','Реалистичная анатомия')]];
[7,8,9].forEach(g=>{const G=OG[g]&&OG[g].goals;if(!G)return;for(const c in G){const x=G[c],t=(x.t&&x.t[0])||'';const add=R.filter(r=>r[0].test(t)).map(r=>r[1]);if(add.length)x.m2=add.concat((x.m2||[]).filter(a=>!add.some(b=>b[0]===a[0]&&b[1]===a[1])))}});
})();
