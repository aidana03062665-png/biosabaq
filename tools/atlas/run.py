exec(open('/home/claude/work/atlas/build.py').read())
import re
allf=sorted(f[:-4] for f in os.listdir(DIR))
used=set()
def take(fl):
  r=[f for f in sorted(fl) if f not in used];used.update(r);return r
SK=[('skull',r'cranium|skull|mandible|maxilla|zygomatic|nasal bone|frontal bone|parietal bone|occipital bone|temporal bone|sphenoid|ethmoid|tooth|teeth|vomer|lacrimal|palatine|hyoid|inferior nasal concha|ossicle|incus|malleus|stapes'),
 ('spine',r'vertebra|sacrum|coccyx|intervertebral|atlas|axis'),('thorax',r'\brib\b|ribs|sternum|costal|manubrium|xiphoid'),
 ('shoulder',r'clavicle|scapula'),('arm',r'humerus|radius|ulna|upper limb|\barm\b|forearm'),('hand',r'carpal|metacarpal|phalanx of|finger|thumb|hand|scaphoid|lunate|triquetr|pisiform|trapezi|capitate|hamate'),
 ('pelvis',r'hip bone|pelvi|ilium|ischium|pubis|coxal'),('leg',r'femur|patella|tibia|fibula|lower limb|thigh|\bleg\b|knee'),('foot',r'tarsal|metatarsal|toe|calcaneus|talus|navicular|cuboid|cuneiform|foot')]
sk=collections.defaultdict(list);unk=[]
skel=desc('FMA23881')|set(f for f in allf if any(re.search(r'\bbone\b|femur|tibia|fibula|humerus|radius|ulna|patella|phalanx|carpal|tarsal|vertebra|\brib\b|sternum|clavicle|scapula|skull|mandible|sacrum|coccyx|calcaneus|talus',n) for n in names[f]) and not any(re.search(r'artery|vein|nerve|muscle|ligament|cartilage|tendon',n) for n in names[f]))
for f in sorted(skel):
  ns=names[f];g=None
  for k,p in [('foot',SK[8][1]),('hand',SK[5][1])]+[(k,p) for k,p in SK if k not in('foot','hand')]:
    if any(re.search(p,n) for n in ns):g=k;break
  if not g:unk.append((f,list(ns)[:3]));g='spine'
  sk[g].append(f)
print('skel unknown',unk[:10])
skel_set=build('at_skel',dict(sk),110000)
used=set()
nerv={'cord':take(desc('FMA7647')),'cb':take(desc('FMA67944')),'med':take(desc('FMA62004')),'pons':take(desc('FMA67943')),'mid':take(desc('FMA61993')),'dien':take(desc('FMA62001')|desc('FMA62007')|desc('FMA62008')),'hemi':take(desc('FMA61819')|desc('FMA67292')|desc('FMA62000'))}
nerv={k:v for k,v in nerv.items() if v};print({k:len(v) for k,v in nerv.items()})
nerv_set=build('at_nerv',nerv,50000)
used=set()
ORG=[('heart','FMA7088'),('lungR','FMA7309'),('lungL','FMA7310'),('trach','FMA7394'),('liver','FMA7197'),('gb','FMA7202'),('stom','FMA7148'),('eso','FMA7131'),('panc','FMA7198'),('spleen','FMA7196'),('sint','FMA7200'),('lint','FMA7201'),('kidR','FMA7204'),('kidL','FMA7205'),('adr','FMA15629'),('adr','FMA15630'),('blad','FMA15900'),('diaph','FMA13295')]
org=collections.defaultdict(list)
for k,c in ORG:org[k]+=take(desc(c))
org={k:v for k,v in org.items() if v};print({k:len(v) for k,v in org.items()})
org_set=build('at_org',org,90000)
skin_set=build('at_skin',{'skin':sorted(desc('FMA7163'))},45000)
mus=collections.defaultdict(list);ves=collections.defaultdict(list)
for f in allf:
  ns=names[f];m=cls_muscle(ns)
  if m and m!='diaph':mus[m].append(f)
  v=cls_vessel(ns)
  if v:ves[v].append(f)
mus_set=build('at_musc',dict(mus),100000)
ves_set=build('at_vess',dict(ves),55000)
json.dump({'at_skel':skel_set,'at_nerv':nerv_set,'at_org':org_set,'at_skin':skin_set,'at_musc':mus_set,'at_vess':ves_set},open('/home/claude/work/atlas/sets.json','w'))
print('done')
