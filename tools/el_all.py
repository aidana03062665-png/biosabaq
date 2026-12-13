import json,re,os,sys,subprocess,threading,queue,time
sys.path.insert(0,'/home/claude/work/el');from tts import tts
V='Xb7hH8MSUJpSbSDYk0k2';OUT='/home/claude/work/el/mp3/';os.makedirs(OUT,exist_ok=True)
items=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/narr_texts.json'))
if len(sys.argv)>2:items=[x for x in items if len(x)>2 and x[2]==sys.argv[2]];KZ=re.compile('[әғқңөұүһі]',re.I)
q=queue.Queue();[q.put(x) for x in items];done=[0];fail=[]
def norm(t):return re.sub(r'\s+',' ',t.replace('→',', ').replace('↔',', ').replace('₂','2')).strip()
def w():
  while True:
    try:it=q.get_nowait();k,t=it[0],it[1]
    except queue.Empty:return
    f=OUT+k+'.mp3'
    if not os.path.exists(f) and t.strip():
      lang=(it[2] if len(it)>2 else ('kk' if KZ.search(t) else 'ru'))
      for a in range(3):
        if tts(norm(t),V,'eleven_v4_turbo',f,lang):break
        time.sleep(3)
      else:fail.append(k)
    done[0]+=1
    if done[0]%50==0:print(done[0],len(items),flush=True)
th=[threading.Thread(target=w) for _ in range(3)];[x.start() for x in th];[x.join() for x in th]
print('done',done[0],'fail',len(fail),flush=True);json.dump(fail,open('fail.json','w'))
