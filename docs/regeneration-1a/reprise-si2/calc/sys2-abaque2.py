import math, sys
sys.path.insert(0, '/tmp/claude-0/-home-user/6f48d12f-3f0e-5709-96fa-34955b53c076/scratchpad/regen/sys2/calc')
from abaque import s, tr, tm
def t95(z):
    t=0; dt=1e-5
    while s(t,z)<0.95: t+=dt
    return t
print('tm(0.6)=', tm(0.6))
print('tr(0.4365)=', tr(0.4365), 'tr(0.43)=', tr(0.43), 'tr(0.431)=', tr(0.431))
zs = 2.9957/math.sqrt(math.pi**2+2.9957**2)
print('xi* =', zs, 't95(xi*+1e-4)=', t95(zs+1e-4))
# seuil D1^2 = 5 %
L = math.log(math.sqrt(0.05)); z2 = -L/math.sqrt(math.pi**2+L*L)
print('seuil D1^2=5% :', z2)
L = math.log(0.05**(1/3)); z3 = -L/math.sqrt(math.pi**2+L*L)
print('seuil D1^3=5% :', z3)
for z in [0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.8,0.9,1.0,1.5,2.0]:
    print(z, round(tr(z),2), round(tr(z,0.02),2))
