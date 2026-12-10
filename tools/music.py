# Жұмсақ фон әуені (синтез): python3 tools/music.py секунд out.wav
import numpy as np,sys,wave
D=float(sys.argv[1]);out=sys.argv[2];sr=44100;n=int(D*sr);t=np.arange(n)/sr;y=np.zeros(n)
N=lambda m:440*2**((m-69)/12)
prog=[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]]
bar=4.0
for b in range(int(D/bar)+1):
  ch=prog[b%4];s=int(b*bar*sr);e=min(n,int((b+1)*bar*sr+sr));
  if s>=n:break
  tt=np.arange(e-s)/sr;env=np.minimum(1,tt/0.8)*np.exp(-tt/5)
  for m in ch:y[s:e]+=0.05*np.sin(2*np.pi*N(m)*tt)*env+0.015*np.sin(2*np.pi*N(m)*2*tt)*env
  for k in range(8):
    ps=s+int(k*bar/8*sr);pe=min(n,ps+int(1.2*sr))
    if ps>=n:break
    m=ch[[0,2,1,3,2,1,3,2][k]]+12;tp=np.arange(pe-ps)/sr
    y[ps:pe]+=0.045*np.sin(2*np.pi*N(m)*tp)*np.exp(-tp*4)*(1-np.exp(-tp*200))
fade=np.minimum(1,np.minimum(t/2,(D-t)/3));y*=fade;y/=max(1e-6,np.abs(y).max())*2.2
w=wave.open(out,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
