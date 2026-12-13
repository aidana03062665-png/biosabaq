exec(open('/home/claude/work/atlas/build.py').read())
import re
allf=sorted(f[:-4] for f in os.listdir(DIR))
def cen(f):
  V,F=readobj(f);return V.mean(0),V.min(0),V.max(0)
G=collections.defaultdict(list)
for f in allf:
  ns=names[f];txt=' '.join(ns)
  if 'right' not in txt:continue
  if any(re.search(r'artery|vein|nerve|ligament|cartilage|lymph|skin',n) for n in ns):continue
  isb=any(re.search(r'\bbone\b|femur|tibia|fibula|patella|phalanx|tarsal|calcaneus|talus|navicular|cuboid|cuneiform|hip bone',n) for n in ns)
  ism=cls_muscle(ns) or any('calcaneal tendon' in n for n in ns)
  if not(isb or ism):continue
  c,mn,mx=cen(f)
  if c[1]>1.02 or c[0]>-.01 or mx[0]>.0 or mx[1]>1.0:continue
  if isb:
    if any('patella' in n for n in ns):G['pat'].append(f)
    elif any('femur' in n for n in ns):G['femur'].append(f)
    elif any(re.search(r'tibia|fibula',n) for n in ns) and c[1]<.47:G['shank'].append(f)
    elif any('hip bone' in n or 'ilium' in n or 'ischium' in n or 'pubis' in n for n in ns):G['hip'].append(f)
    elif c[1]<.12:G['foot'].append(f)
  else:
    if any(re.search(r'rectus femoris|vastus',n) for n in ns):G['quad'].append(f)
    elif any(re.search(r'biceps femoris|semitendinosus|semimembranosus',n) for n in ns):G['ham'].append(f)
    elif any(re.search(r'gastrocnemius|soleus|calcaneal tendon',n) for n in ns):G['calf'].append(f)
    elif c[1]<.47:G['shm'].append(f)
    elif c[1]<.98:G['thm'].append(f)
print({k:len(v) for k,v in G.items()})
leg=build('at_leg',dict(G),60000)
d=json.load(open('sets.json'));d['at_leg']=leg;json.dump(d,open('sets.json','w'))
