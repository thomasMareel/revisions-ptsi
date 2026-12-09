import numpy as np
from scipy import signal
def ftbo(cl, K):
    if cl == 0: num=[K]; den=np.polymul([0.5,1],[0.05,1])
    if cl == 1: num=[K]; den=np.polymul(np.polymul([0.1,1],[0.01,1]),[1,0])
    if cl == 2: num=np.polymul([K],[0.5,1]); den=np.polymul([0.05,1],[1,0,0])
    if cl == 3: num=[K]; den=np.polymul([0.5,1],[1,0,0])
    return np.array(num,float), np.array(den,float)
def marges(num,den):
    w=np.logspace(-3,4,200000); _,h=signal.freqs(num,den,w)
    g=np.abs(h); ph=np.unwrap(np.angle(h))*180/np.pi
    idx=np.where((g[:-1]>=1)&(g[1:]<1))[0]
    if len(idx)==0: return None,None
    i=idx[-1]; return w[i], 180+ph[i]
def step(cl,K,tf=None):
    num,den=ftbo(cl,K)
    dbf=np.polyadd(den,num)
    r=np.roots(dbf)
    st=all(r.real<0)
    if not st: return st,None,None,None
    sys=signal.lti(num,dbf)
    if tf is None: tf=60/min(abs(r.real))
    t=np.linspace(0,tf,200001); t,y=signal.step(sys,T=t)
    yf=num[-1]/dbf[-1]
    D=max(0,(y.max()-yf)/yf*100)
    out=np.where(np.abs(y-yf)>0.05*abs(yf))[0]
    t5=t[out[-1]+1] if len(out) else 0
    t10=t[np.argmax(y>=0.1*yf)]; t90=t[np.argmax(y>=0.9*yf)]
    return st,D,t5,t90-t10
if __name__ == '__main__':
    for cl,Ks in ((0,[1,4,7.7,9,19,49,100]),(1,[2,5,10,20,40,60,100,109,111]),(2,[1,2,4,10,20,50,100,300]),(3,[10])):
        for K in Ks:
            num,den=ftbo(cl,K); wc,mp=marges(num,den); st,D,t5,tm=step(cl,K)
            print(cl,K,'wc=%s Mphi=%s'%(None if wc is None else round(wc,2), None if mp is None else round(mp,1)),'stable',st,'D=%s t5=%s tm=%s'%(None if D is None else round(D,1),None if t5 is None else round(t5,3),None if tm is None else round(tm,3)))
