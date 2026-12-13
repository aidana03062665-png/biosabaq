import json,sys,urllib.request,os
K=open(os.environ.get('EL_KEY_FILE','/home/claude/work/el/.key')).read().strip()  # кілт репозиторийде сақталмайды
def tts(text,voice,model,out,lang=None,stab=.5):
  body={'text':text,'model_id':model,'voice_settings':{'stability':stab,'similarity_boost':.75,'style':0.0,'use_speaker_boost':True,'speed':.95}}
  if lang:body['language_code']=lang
  req=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_64',data=json.dumps(body).encode(),headers={'xi-api-key':K,'Content-Type':'application/json'})
  try:
    r=urllib.request.urlopen(req,timeout=120);open(out,'wb').write(r.read());return True
  except urllib.error.HTTPError as e:
    print('ERR',e.code,e.read()[:300]);return False
if __name__=='__main__':
  kz='Жүрек – қуыс бұлшықетті мүше, көлемі жұдырықтай, салмағы шамамен үш жүз грамм. Ол тәулігіне жүз мыңға жуық рет жиырылады.'
  ru='Сердце – полый мышечный орган размером с кулак. За сутки оно сокращается около ста тысяч раз.'
  V={'Alice':'Xb7hH8MSUJpSbSDYk0k2','Matilda':'XrExE9yKIg1WjnnlVkGX','Daniel':'onwK4e9ZLuTAKqWW03F9'}
  for n,v in V.items():
    for m in ['eleven_v4_turbo']:
      ok=tts(kz,v,m,f's_{n}_kz.mp3','kk');print(n,'kz',ok)
      ok=tts(ru,v,m,f's_{n}_ru.mp3','ru');print(n,'ru',ok)
