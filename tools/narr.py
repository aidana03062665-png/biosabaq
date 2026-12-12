import json,wave,os,re,subprocess,sys,time
from piper import PiperVoice
from piper.config import SynthesisConfig
V='/home/claude/work/voices/';OUT='/home/claude/work/narr/wav/';os.makedirs(OUT,exist_ok=True)
kk=PiperVoice.load(V+'kk_KZ-issai-high.onnx');ru=PiperVoice.load(V+'ru_RU-irina-medium.onnx')
ck=SynthesisConfig(speaker_id=3,length_scale=1.05);cr=SynthesisConfig(length_scale=1.0)
items=json.load(open('/tmp/narr_texts.json'))
KZ=re.compile('[әғқңөұүһіӘҒҚҢӨҰҮҺІ]')
def norm(t):
  t=t.replace('→',', ').replace('↔',', ').replace('₂','2').replace('O2','О два').replace('CO2','Це О два').replace('%',' пайыз' )
  return re.sub(r'\s+',' ',t).strip()
t0=time.time()
for i,(k,t) in enumerate(items):
  f=OUT+k+'.wav'
  if os.path.exists(f) or not t.strip():continue
  isk=bool(KZ.search(t));tt=norm(t)
  if not isk:tt=tt.replace(' пайыз',' процентов').replace('О два','О два')
  with wave.open(f,'wb') as w:(kk if isk else ru).synthesize_wav(tt,w,syn_config=ck if isk else cr)
  if i%50==0:print(i,len(items),round(time.time()-t0),flush=True)
print('done',round(time.time()-t0),flush=True)
