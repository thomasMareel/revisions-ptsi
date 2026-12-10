import numpy as np
from scipy.optimize import brentq
def db(x): return 20*np.log10(abs(x))
# §3 ex2
H=lambda p: 100*(1+0.5*p)/(p*(1+5*p)*(1+0.02*p))
w=brentq(lambda w: abs(H(1j*w))-1, 5, 20)
print('ex2 wc0',w, 'phase', -90-np.degrees(np.arctan(5*w))+np.degrees(np.arctan(0.5*w))-np.degrees(np.arctan(0.02*w)))
print('ex2 phase at 10', -90-np.degrees(np.arctan(50))+np.degrees(np.arctan(5))-np.degrees(np.arctan(0.2)))
# EXO2
H=lambda p: 20/((1+0.5*p)*(1+0.05*p))
w=brentq(lambda w: abs(H(1j*w))-1, 5, 50); print('exo2', w)
# EXO5
H=lambda p: 100/(p*(1+0.1*p)*(1+0.01*p))
w=brentq(lambda w: abs(H(1j*w))-1, 5, 50); print('exo5 wc0', w, -90-np.degrees(np.arctan(0.1*w)+np.arctan(0.01*w)))
# EXO7
f=lambda w: np.degrees(np.arctan(w))+0.1*w*180/np.pi-180
w=brentq(f,1,30); print('exo7', w, 10/np.sqrt(1+w*w), db(10/np.sqrt(1+w*w)))
# EXO8 differences
for fr,dt in [(0.2,0.060),(1,0.058),(3.18,0.049),(10,0.030)]:
    om=2*np.pi*fr; pm=-360*fr*dt; mod=-np.degrees(np.arctan(0.05*om))
    print('exo8', fr, round(om,3), round(pm,2), round(mod,2), round(pm-mod,2), round(1000*np.radians(mod-pm)/om,2),'ms')
# concours C2
H=lambda p: 1/(1+0.25*p+0.0125*p*p)
w=brentq(lambda w: abs(H(1j*w))-1/np.sqrt(2), 1, 20); print('C2', w, w/3.925)
# §8 ex
H=lambda p: 10/(p*(1+0.1*p))
w=brentq(lambda w: abs(H(1j*w))-1, 1, 50); print('par8 wc0', w, 180-90-np.degrees(np.arctan(0.1*w)))
