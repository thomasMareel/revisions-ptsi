import math
def s(t,z):
    if abs(z-1)<1e-9: return 1-(1+t)*math.exp(-t)
    if z<1:
        wd=math.sqrt(1-z*z); return 1-math.exp(-z*t)*(math.cos(wd*t)+z/wd*math.sin(wd*t))
    b=math.sqrt(z*z-1); return 1-math.exp(-z*t)*(math.cosh(b*t)+z/b*math.sinh(b*t))
def tr(z, tol=0.05):
    T=max(60/z, 40); n=200000; dt=T/n; last=0
    for i in range(n+1):
        t=i*dt
        if abs(s(t,z)-1)>tol: last=t
    return last
def tm(z):
    t=0;dt=1e-4
    while s(t,z)<0.1: t+=dt
    a=t
    while s(t,z)<0.9: t+=dt
    return t-a
for z in [0.1,0.2,0.25,0.3,0.35,0.4,0.44,0.5,0.6,0.65,0.69,0.6901,0.7,0.75,0.8,0.9,1,1.25,1.5,2,3,5]:
    print(z, round(tr(z),2), round(tm(z),2), 'D1=',round(math.exp(-math.pi*z/math.sqrt(1-z*z))*100,2) if z<1 else 0)
