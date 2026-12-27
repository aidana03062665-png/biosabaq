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
set('7.1.7.4','brainparts','',[bpc,nerv]);set('7.1.7.2',null,null,[nerv,bp]);
set('7.4.2.1',null,null,[peel,org]);set('7.1.6.4',null,null,[skel,musc]);
set('8.1.3.12',null,null,[vess]);
const rsp=A('resp','','Тыныс алу мүшелерінің эволюциясы','Эволюция органов дыхания'),kn=A('knee','','Тізе рефлексі','Коленный рефлекс'),lob=A('brainparts','lobes','Ми қыртысының бөліктері','Доли коры');
set('7.1.4.4','resp','',[A('resp','inv','Омыртқасыздар','Беспозвоночные'),A('resp','vert','Омыртқалылар','Позвоночные')]);
set('7.1.4.5',null,null,[rsp]);set('7.1.4.3',null,null,[A('resp','plant','Өсімдіктердің тыныс алуы','Дыхание растений')]);set('7.1.4.1',null,null,[rsp]);set('7.1.7.5','knee','',[A('reflex','','Рефлекс доғасы','Рефлекторная дуга')]);
set('7.1.7.2',null,null,[kn]);set('7.1.7.4',null,null,[lob,kn]);set('8.1.7.2',null,null,[lob]);set('8.1.7.7',null,null,[kn]);set('9.1.7.1',null,null,[kn]);set('9.1.6.1',null,null,[musc,mt]);set('9.1.6.2',null,null,[mt]);

/* шынайы модельдерді мақсат мәтіні бойынша қосу (тізімнің басына) */
const R=[[/жүрек|қан айналым|қан тамыр/i,A('rheart','','Жүрек','Сердце')],[/жүректің құрылысы|жүрек құрылысы/i,A('rheart','in','Жүректің ішкі құрылысы','Внутреннее строение сердца')],
 [/^(?!.*өсімдік).*(тыныс алу|өкпе)/i,A('rlungs','','Өкпе','Лёгкие')],[/ас қорыту|асқазан|ішек|бауыр/i,A('rdigest','','Ас қорыту жүйесі','Пищеварение')],
 [/^(?!.*өсімдік).*(бүйрек|зәр|несеп|бөліп шығару)/i,A('rkidney','','Бүйрек кесіндісі','Разрез почки')],[/ми(дың)? |ми бөлім|жүйке жүйесі|қыртыс/i,A('rbrain','','Ми','Мозг')],
 [/бұлшықет|қаңқа|тірек|сүйек|мүшелер жүйесі/i,A('rbody','','Шынайы адам анатомиясы','Реалистичная анатомия')],
 [/көз|көру/i,A('reye','','Көз','Глаз')],[/есту|құлақ/i,A('ear','','Құлақ','Ухо')],[/тіс/i,A('rteeth','molar','Тістің құрылысы','Строение зуба')],
 [/қан(ның)? құрам|эритроцит|қан жасуш/i,A('rblood','','Эритроциттер','Эритроциты')],[/вирус|бактериофаг/i,A('rphage','','Бактериофаг','Бактериофаг')],
 [/өсімдік жасуша/i,A('rcell','plant','Өсімдік жасушасы','Растительная клетка')],[/жасуша(ның)? (құрылыс|органоид)|органоид|жануар жасуша/i,A('rcell','','Жануар жасушасы','Животная клетка')]];
[5,6,7,8,9,10,11].forEach(g=>{const G=OG[g]&&OG[g].goals;if(!G)return;for(const c in G){const x=G[c],t=(x.t&&x.t[0])||'';const add=R.filter(r=>r[0].test(t)).map(r=>r[1]);if(add.length)x.m2=add.concat((x.m2||[]).filter(a=>!add.some(b=>b[0]===a[0]&&b[1]===a[1])))}});
/* мүшенің жұмысы мен аурулары (organs.js, skin.js) – тізімнің ең басына */
const O=(k,s)=>{const M=MODELS[k];if(!s&&M)return A(k,'',M.n[0],M.n[1]);const z=((M&&M.states)||[]).find(q=>q.id===s);return z&&A(k,s,z.n[0],z.n[1])},W={
 '9.1.3.2':['leaf|tr'],'7.1.5.2':['leaf|tr'],'7.1.2.1':['leaf|ph','leaf|tr'],
 '8.1.7.4':['endo|work'],'8.1.7.5':['endo|','endo|gig','endo|diab'],'8.1.7.6':['endo|gig','endo|diab','endo|'],'9.1.7.4':['endo|','endo|diab'],'9.1.7.5':['endo|diab','kwork|'],
 '7.1.4.1':['rlungs|gas'],'7.1.4.5':['rlungs|gas'],'7.1.4.6':['rlungs|smk','rlungs|pneu','rlungs|tb','rlungs|asth'],'7.1.7.10':['rlungs|smk','rdigest|cir','rbrain|isch'],
 '8.1.2.1':['rdigest|path'],'8.1.2.3':['rdigest|path'],'8.1.2.4':['rdigest|ulc','rdigest|app','rdigest|cir'],'8.1.3.9':['rheart|ath'],'8.1.3.11':['rheart|flow'],'8.1.3.12':['rheart|mi','rheart|ath','rbrain|isch','rbrain|hem'],
 '8.1.4.1':['rlungs|gas'],'8.1.4.2':['rlungs|gas','rlungs|asth'],'8.1.4.3':['rlungs|gas','rlungs|smk'],'9.1.2.1':['rdigest|path'],'9.1.2.2':['rdigest|path'],'9.1.2.4':['rdigest|path'],
 '8.1.7.1':['reye|work','reye|myo','reye|hyp','reye|cat','reye|glau'],'8.1.7.3':['reye|work','ear|work'],'8.1.7.2':['ear|work','ear|noise','ear|otit'],'6.4.2.9':['reye|work','ear|work'],'7.2.1.3':['flower|lily'],'7.1.3.4':['root|sys'],'7.4.3.4':['virus|inf'],'7.4.3.3':['bacteria|anti'],'11.4.3.2':['bacteria|anti'],'8.4.3.1':['virus|inf','bacteria|anti','mushroom|poi'],'8.1.1.2':['mushroom|poi'],'8.1.1.4':['ant|bee','ant|beetle','ant|but','ant|spider'],'7.1.1.3':['fish|in','bird|in'],'7.1.3.6':['rheart|flow','fish|in'],'8.1.3.8':['rheart|flow','fish|in','bird|in'],'8.1.3.10':['fish|in','bird|in'],'7.1.4.4':['fish|in','bird|in'],'8.1.7.8':['bird|in'],
  '5.5.2.1':['fish|in','bird|in'],'5.5.2.2':['fish|in','bird|in'],'6.4.2.2':['rheart|flow','rlungs|gas','rdigest|path'],'6.4.2.4':['rdigest|path'],'6.4.2.6':['rheart|flow'],'6.4.2.7':['rlungs|gas'],'6.5.2.6':['rheart|flow'],'10.4.4.2':['rheart|flow','rheart|mi'],'11.4.4.1':['reye|work']};
const W2={'8.1.6.2':['bone|','bone|osteon','bone|cells','bone|frac','bone|por'],'8.4.2.1':['tissue|epi','tissue|conn','tissue|nrv','mtypes|','ptissue|','bone|'],'7.2.4.1':['cross|hem'],'8.2.2.1':['mitosis|','meiosis|'],'10.2.4.3':['meiosis|'],'9.2.2.4':['meiosis|nond'],'10.2.4.2':['cross|hem','cross|di'],'10.2.4.5':['meiosis|nond'],'10.4.2.2':['membrane|vez'],'11.1.3.3':['membrane|vez'],'11.4.3.5':['enzyme|inh'],'11.4.1.2':['enzyme|'],'11.4.1.3':['enzyme|inh'],'8.2.4.1':['evolution|','evolution|time'],'9.2.5.3':['evolution|spec'],'9.2.5.2':['evolution|time'],'10.2.6.3':['evolution|time','evolution|hom'],'10.2.6.5':['evolution|hom','evolution|time'],'11.1.3.1':['xylem|'],'7.1.3.2':['root|hair'],'9.1.7.6':['tropism|horm'],'11.1.7.3':['tropism|horm'],'11.1.3.2':['root|hair'],'8.1.1.4':['animals|arth','animals|vert','animals|more','animals|'],'7.1.1.3':['animals|','animals|worm','animals|vert','animals|arth','animals|moll'],'7.1.6.4':['animals|worm','animals|'],'7.1.5.3':['worm|in'],'7.1.7.1':['worm|in','hydra|'],'8.1.3.10':['worm|in'],'8.2.1.1':['amoeba|div','hydra|','paramecium|conj'],'9.1.1.1':['animals|'],'9.1.1.2':['animals|more','animals|arth','animals|vert','animals|'],'5.6.2.1':['animals|'],'6.6.2.1':['animals|more','animals|arth','animals|vert'],'6.6.2.2':['animals|'],'10.2.6.2':['animals|vert'],'11.3.1.2':['animals|'],'7.4.2.1':['tissue|','ptissue|'],'9.1.7.2':['tissue|nrv'],'7.1.7.2':['tissue|nrv'],'8.2.3.2':['tissue|'],'8.1.6.1':['bone|'],'9.1.5.4':['kwork|ustone'],'8.1.5.2':['kwork|ustone'],'9.1.5.3':['kwork|ustone']};for(const c in W2)W[c]=W2[c].concat(W[c]||[]);
/* ДНҚ, нәруыз синтезі, экология (dna3.js, journey3.js, eco3.js) */
const W3={'10.2.4.5':['dna|mut'],'11.2.4.1':['dna|rep','dna|mut'],'9.3.2.4':['dna|mut'],'7.2.4.1':['dna|mut'],'7.2.4.4':['dna|rep','journey|tl'],'8.2.4.1':['dna|mut'],'10.2.6.1':['dna|mut'],'9.4.1.3':['dna|rep'],'7.2.2.1':['journey|chr'],'11.4.1.4':['journey|tx','journey|tl'],'11.4.1.5':['journey|tl','dna|mut'],'8.3.1.3':['popcurve|'],'8.3.1.5':['popcurve|'],'5.6.1.1':['foodchain|chain'],'6.6.1.1':['foodchain|chain'],'7.3.1.1':['foodchain|chain'],'7.3.1.2':['foodchain|chain'],'7.3.1.3':['foodchain|chain'],'8.3.1.1':['foodchain|chain'],'8.3.1.6':['foodchain|chain'],'9.3.1.4':['cycles|n'],'6.4.1.2':['cycles|n'],'5.6.3.2':['succession|sec'],'7.4.1.4':['cycles|n']};for(const c in W3)W[c]=W3[c].concat(W[c]||[]);
/* шынайы модель сабақта бірінші ашылады, бұрынғы сызба қосымша ретінде қалады */
const FST={'10.2.4.5':'dna|mut','11.2.4.1':'dna|rep','7.2.2.1':'journey|chr','11.4.1.4':'journey|tx','11.4.1.5':'journey|tl','8.3.1.3':'popcurve|','8.3.1.5':'popcurve|','5.6.1.1':'foodchain|chain','6.6.1.1':'foodchain|chain','7.3.1.2':'foodchain|chain','7.3.1.3':'foodchain|chain','8.3.1.1':'foodchain|chain','11.1.3.2':'root|hair','9.1.7.6':'tropism|horm','11.1.7.3':'tropism|horm','10.2.6.5':'evolution|hom','11.4.1.3':'enzyme|inh','10.2.6.3':'evolution|time','8.2.2.1':'mitosis|','8.1.1.4':'animals|arth','7.1.1.3':'animals|','9.1.1.2':'animals|vert','6.6.2.1':'animals|vert','8.4.2.1':'tissue|','7.4.2.1':'tissue|','9.1.7.2':'tissue|nrv','8.1.6.2':'bone|','7.4.3.3':'bacteria|anti','9.1.3.2':'leaf|tr','7.1.3.6':'rheart|flow','8.1.3.8':'rheart|in','8.1.3.9':'rheart|','8.1.3.10':'rheart|','8.1.3.11':'rheart|flow','8.1.3.12':'rheart|mi','6.4.2.7':'rlungs|gas','7.1.4.5':'rlungs|','7.1.4.6':'rlungs|smk','8.1.4.1':'rlungs|gas','8.1.4.2':'rlungs|gas','8.1.4.3':'rlungs|',
 '6.4.2.4':'rdigest|','8.1.2.1':'rdigest|','8.1.2.3':'rdigest|path','8.1.2.4':'rdigest|ulc','8.1.2.5':'rdigest|','8.1.2.6':'rdigest|','8.1.2.7':'rdigest|','9.1.2.1':'rdigest|path','9.1.2.4':'rdigest|path','8.1.7.1':'reye|work','8.1.7.3':'reye|work',
 '5.4.2.2':'rcell|','6.4.2.1':'rcell|','9.4.2.1':'rcell|','11.4.2.1':'rcell|','5.4.2.4':'rcell|plant','7.1.7.2':'rbrain|','7.1.7.7':'rbrain|','7.1.7.8':'rbrain|','7.1.7.9':'rbrain|','9.4.4.2':'rbrain|','9.1.5.3':'kwork|','9.1.5.4':'kwork|stone','9.1.7.5':'endo|work',
 '8.1.7.4':'endo|','8.1.7.5':'endo|work','8.1.7.6':'endo|thy','9.1.7.4':'endo|work'};
for(const c in FST){const q=FST[c].split('|');set(c,q[0],q[1],[])}
[['8.2.3.1','embryo',''],['8.2.3.2','embryo',''],['8.1.7.2','ear','work']].forEach(q=>set(q[0],q[1],q[2],[]));
for(const c in W)set(c,null,null,W[c].map(q=>O(...q.split('|'))).filter(Boolean));
['8.1.7.7','8.1.7.8','6.4.2.8','11.1.7.1','11.4.4.1'].forEach(c=>set(c,null,null,[A('skin','','Терінің құрылысы мен жұмысы','Строение и работа кожи')]));
/* қайталанған модельдерді алып тастау */
for(const g in OG)for(const c in OG[g].goals){const x=OG[g].goals[c];if(!x.m2)continue;const D=[x.m+'|'+(x.s||'')];x.m2=x.m2.filter(a=>{const k=a[0]+'|'+(a[1]||'');if(D.includes(k))return false;D.push(k);return true})}
})();
