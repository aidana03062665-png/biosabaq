import os,sys,hashlib,json
root=sys.argv[1];files=[];h=hashlib.sha1();FH={}
for dp,dn,fn in os.walk(root):
    dn[:]=[d for d in dn if d not in('tools','ktp','.git','android','node_modules','.github','assets','www','desktop')]
    for f in sorted(fn):
        rel=os.path.relpath(os.path.join(dp,f),root)
        if rel in('sw.js','CLAUDE.md','README.md','.gitignore','package.json','capacitor.config.json','package-lock.json') : continue
        if rel.endswith('.png') and not rel.startswith(('icons/','assets/')): continue  # .gitignore: сайтта жоқ
        if rel in('look/hero.mp4','look/hero.webp','look/diatom.webp','look/pollen.webp','look/volvox.webp','look/z9.webp','look/z10.webp','look/z11.webp'): continue  # бұрынғы дизайннан қалған, қолданылмайды
        if f.startswith('.'): continue
        files.append(rel);b=open(os.path.join(dp,f),'rb').read();FH[rel]=hashlib.sha1(b).hexdigest()[:8]
files.sort();[h.update((f+FH[f]).encode()) for f in files];ver=h.hexdigest()[:10]
J=lambda L:json.dumps({f:FH[f] for f in L},ensure_ascii=False,separators=(',',':'))
BIG=lambda f:f.startswith(('m/','voice/','g/')) and f!='m/manifest.js'
PIC=lambda f:f.startswith(('thumbs/','about/','photo/','video/')) or f=='icons/icon-512.png'  # бет ашылған соң жүктеледі: жаңартуды кідіртпейді
core=[f for f in files if not BIG(f) and not PIC(f)];soft=[f for f in files if PIC(f)]
rest=[f for f in files if BIG(f) and not f.startswith('voice/l/')]  # voice/l – ұзақ сабақ дыбыстары: ойнатқанда кэштеледі
sw=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sw.tpl.js'),encoding='utf8').read()
sw=sw.replace('@VER@',ver).replace('@CORE@',J(core)).replace('@SOFT@',J(soft)).replace('@REST@',J(rest))
open(os.path.join(root,'sw.js'),'w').write(sw);print(ver,len(core),len(soft),len(rest))
