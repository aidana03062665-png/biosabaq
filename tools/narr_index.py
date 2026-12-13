"""voice/*.m4a (1) және voice/l/*.m4a (2, ұзақ сабақтар) тізімін voice/narr.js-ке жазады"""
import os,json
os.chdir(os.path.join(os.path.dirname(__file__),'..'))
d={f[:-4]:1 for f in os.listdir('voice') if f.endswith('.m4a')}
if os.path.isdir('voice/l'):d.update({f[:-4]:2 for f in os.listdir('voice/l') if f.endswith('.m4a')})
open('voice/narr.js','w').write('/* Дайын дауыс файлдары: 1 – voice/<key>.m4a, 2 – voice/l/<key>.m4a (сабақтар). Жасалады: tools/narr_index.py */\nwindow.NARR='+json.dumps(dict(sorted(d.items())),separators=(',',':'))+';\n')
print(len(d),sum(1 for v in d.values() if v==2))
