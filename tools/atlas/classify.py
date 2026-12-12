import collections,re,os,json
B='/home/claude/work/bp3d_dl/'
DIR=B+'y/isa_BP3D_4.0_obj_99/'
names=collections.defaultdict(set)
for f in ['isa_element_parts.txt','partof_element_parts.txt']:
  for l in open(B+f).read().splitlines()[1:]:
    a,n,fj=l.split('\t');names[fj].add(n.lower())
ch=collections.defaultdict(list)
for l in open(B+'partof_inclusion_relation_list.txt').read().splitlines()[1:]:
  a,an,b,bn=l.split('\t');ch[a].append(b)
elp=collections.defaultdict(set)
for l in open(B+'partof_element_parts.txt').read().splitlines()[1:]:
  a,n,f=l.split('\t');elp[a].add(f)
eli=collections.defaultdict(set)
for l in open(B+'isa_element_parts.txt').read().splitlines()[1:]:
  a,n,f=l.split('\t');eli[a].add(f)
def desc(c):
  s=set(elp.get(c,()))|set(eli.get(c,()))
  for k in ch.get(c,[]):s|=desc(k)
  return s
MUS=[('delt','deltoid',['Дельта тәрізді бұлшықет','Дельтовидная мышца']),
 ('pect','pectoralis major',['Үлкен кеуде бұлшықеті','Большая грудная мышца']),
 ('bic','biceps brachii',['Иықтың екі басты бұлшықеті','Двуглавая мышца плеча (бицепс)']),
 ('tri','triceps brachii',['Иықтың үш басты бұлшықеті','Трёхглавая мышца плеча (трицепс)']),
 ('trap','trapezius',['Трапеция тәрізді бұлшықет','Трапециевидная мышца']),
 ('lat','latissimus dorsi',['Арқаның ең жалпақ бұлшықеті','Широчайшая мышца спины']),
 ('rab','rectus abdominis',['Іштің тік бұлшықеті','Прямая мышца живота']),
 ('obl','external oblique',['Іштің сыртқы қиғаш бұлшықеті','Наружная косая мышца живота']),
 ('ser','serratus anterior',['Алдыңғы тісті бұлшықет','Передняя зубчатая мышца']),
 ('glu','gluteus maximus',['Үлкен бөксе бұлшықеті','Большая ягодичная мышца']),
 ('quad','rectus femoris|vastus',['Санның төрт басты бұлшықеті','Четырёхглавая мышца бедра']),
 ('sart','sartorius',['Тігінші бұлшықет','Портняжная мышца']),
 ('bfem','biceps femoris|semitendinosus|semimembranosus',['Санның артқы бұлшықеттері','Задние мышцы бедра']),
 ('add','adductor|gracilis',['Әкелуші бұлшықеттер','Приводящие мышцы бедра']),
 ('gast','gastrocnemius|soleus',['Балтырдың үш басты бұлшықеті','Трёхглавая мышца голени (икроножная)']),
 ('tib','tibialis anterior',['Алдыңғы асықты жілік бұлшықеті','Передняя большеберцовая мышца']),
 ('scm','sternocleidomastoid',['Төс-бұғана-емізік тәрізді бұлшықет','Грудино-ключично-сосцевидная мышца']),
 ('mass','masseter|temporalis',['Шайнау бұлшықеттері','Жевательные мышцы']),
 ('face','orbicularis|zygomaticus|frontal belly|occipitofrontalis|buccinator|levator labii|depressor|risorius|nasalis|procerus|mentalis|platysma',['Мимика бұлшықеттері','Мимические мышцы']),
 ('fore','brachioradialis|flexor|extensor|pronator|supinator|palmaris|abductor pollicis|opponens',['Білек бұлшықеттері','Мышцы предплечья']),
 ('diaph','diaphragm',['Көкет','Диафрагма']),
]
def cls_muscle(ns):
  if any(re.search(r'artery|vein|nerve|branch|papillary|muscle layer|tendon|venous|arter',n) for n in ns):return None
  if not any(('muscle' in n) or any(re.search(p,n) for _,p,_ in MUS) for n in ns):return None
  for k,p,_ in MUS:
    if any(re.search(p,n) for n in ns):return k
  return 'oth'
def cls_vessel(ns):
  if any('nerve' in n for n in ns):return None
  pa=any('pulmonary arter' in n or 'pulmonary trunk' in n for n in ns); pv=any('pulmonary vein' in n for n in ns)
  if any('coronary' in n or 'cardiac vein' in n for n in ns):return None  # жүрек ішінде
  if pa:return 'pa'
  if pv:return 'pv'
  if any(re.search(r'artery|aorta|arterial|arteri',n) for n in ns):return 'art'
  if any(re.search(r'vein|vena cava|venous',n) for n in ns):return 'vein'
  return None
