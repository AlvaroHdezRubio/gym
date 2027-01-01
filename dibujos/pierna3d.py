from lib3d import *
from push3d import sentado,de_pie
Q='cuadriceps gluteo'
def sent(t,guia):
    a=L(6,26 if guia else 36,t); R0=inc(a); zc=-.03; r=v3(0,L(.895,.47,t),L(-.03,-.17 if guia else -.29,t)); h=tr(r,R0,(0,.63,-.115))
    if guia: r=r+v3(0,0,-.10-h[2]); h=tr(r,R0,(0,.63,-.115))
    zt=.14 if guia else -.03
    V=pose(r,R0,manos(lambda s:dict(agarre=(s*.40,h[1],h[2]),mano=(s*.15,1,.05),palma=(0,-.05,1),codo=(s*.55,h[1]-.6,h[2]-.55))),manos(lambda s:dict(tobillo=(s*.21,.073,zt),rodilla=(s*.55,.6,2),pie=(s*.35,0,1))),esp=(0,-1,-2,-2,0),cuello=-a*.55,clav=(0,-14)); return V,h
@ej('sentadilla',Q,'isquios',VERDE,46,14)
def f(t): V,h=sent(t,0); barra(h,1.9); return V
@ej('sentadilla-multipower',Q,'isquios',VERDE,48,14)
def f(t):
    V,h=sent(t,1); z=h[2]; barra(h,1.75,((.19,.04),),.60)
    for s in(1,-1): cil((s*.54,.05,z),(s*.54,1.95,z),.016,MT['metal']); caja((s*.54,h[1],z),(.05,.11,.07),MT['negro'],.01); viga((s*.54,.03,-.55),(s*.54,.03,.45)); viga((s*.54,0,z-.1),(s*.54,1.97,z-.1))
    viga((-.54,1.97,z-.05),(.54,1.97,z-.05)); viga((-.54,.03,-.55),(.54,.03,-.55)); return V
def manos_hombros(r,R0,y=.60,x=.20,z=.14):
    g=lambda s:tr(r,R0,(s*x,y,z)); return manos(lambda s:dict(agarre=g(s),mano=R0@v3(-s*.1,.9,.3),palma=R0@v3(-s*.3,-.3,.9),codo=tr(r,R0,(s*.5,.1,.35)))),g
@ej('pendulum-squat',Q,'isquios',VERDE,58,12)
def f(t):
    piv=v3(0,1.42,1.05); y=L(1.50,1.06,t); hom=v3(0,y,1.05-math.sqrt(1.05**2-(y-1.42)**2)); lean=L(-4,-15,t); R0=inc(lean); r=hom-R0@(v3(0,.60,-.06)-H('root')); br,g=manos_hombros(r,R0)
    respaldo(r,R0,.02,.70,.34); b=lambda s:tr(r,R0,(s*.36,.50,-.20))
    for s in(1,-1):
        c=tr(r,R0,(s*.13,.675,-.01)); caja(c,(.10,.08,.22),MT['acol'],.03,R0); mango(g(s),R0@v3(0,1,.2),.12); cil(tr(r,R0,(s*.2,.67,.05)),g(s),.012,MT['metal'])
        pv=piv+X1*s*.36; viga(b(s),pv,.05); d=u(b(s)-pv); disco(pv-d*.22+X1*s*.07,X1,.19,.05); viga(pv,pv-d*.24,.05); cil(pv-X1*.06,pv+X1*.10,.04,MT['metal']); viga((s*.46,0,1.05),(s*.46,1.45,1.05)); viga((s*.46,.03,-.35),(s*.46,.03,1.35))
    viga(b(1),b(-1),.05); viga((-.46,.03,1.05),(.46,.03,1.05)); viga((-.46,.03,-.3),(.46,.03,-.3)); viga((-.46,.03,1.35),(.46,.03,1.35)); Rp=inc(-18); ft=v3(0,.235,.47); caja(ft+Rp@v3(0,-.02,.04),(.62,.04,.42),MT['negro'],.01,Rp); viga((0,0,.5),(0,.2,.5)); viga((0,.03,-.3),(0,.03,1.05))
    return pose(r,R0,br,manos(lambda s:dict(tobillo=ft+Rp@v3(s*.17,.073,-.04),rodilla=(s*.4,1.2,2),pie=Rp@v3(s*.25,0,1),suelo=Rp@v3(0,1,0))),cuello=-lean*.6)
@ej('hack-squat',Q,'isquios',VERDE,62,14)
def f(t):
    A=-38; R0=inc(A); ax=R0@v3(0,1,0); nz=R0@v3(0,0,1); base=v3(0,.98,-.32); r=base-ax*L(0,.40,t); br,g=manos_hombros(r,R0); respaldo(r,R0,.0,.72,.34)
    for s in(1,-1):
        c=tr(r,R0,(s*.13,.675,-.01)); caja(c,(.10,.08,.22),MT['acol'],.03,R0); mango(g(s),R0@v3(0,1,.2),.12); cil(tr(r,R0,(s*.2,.67,.05)),g(s),.012,MT['metal'])
        o=base-nz*.22+v3(s*.28,0,0); a=o+ax*.80; b=o-ax*.95; cil(a,b,.02,MT['metal']); viga((a[0],0,a[2]),a); 
        disco(tr(r,R0,(s*.42,.45,-.22)),X1,.19,.05); cil(tr(r,R0,(s*.15,.45,-.22)),tr(r,R0,(s*.50,.45,-.22)),.02,MT['metal']); viga((s*.28,.03,a[2]),(s*.28,.03,.62))
    viga((-.28,.03,base[2]-.72),(.28,.03,base[2]-.72)); ft=base-ax*.80+nz*.05; Rp=inc(-24); caja(ft+v3(0,-.03,.10),(.62,.04,.44),MT['negro'],.01,Rp); viga((0,0,ft[2]+.1),(0,ft[1]-.05,ft[2]+.1))
    return pose(r,R0,br,manos(lambda s:dict(tobillo=ft+Rp@v3(s*.17,.088,.03),rodilla=ft+v3(s*.4,1.0,1.2),pie=Rp@v3(s*.25,0,1),suelo=Rp@v3(0,1,0))),cuello=14)
@ej('prensa',Q,'isquios',VERDE,80,20)
def f(t):
    R0=inc(-52); r=v3(0,.36,-.30); ax=u(v3(0,1,1)); h=r+v3(0,.0,.05); D=L(.80,.45,t); ft=h+ax*D+v3(0,.05,0); V=pose(r,R0,manos(lambda s:dict(agarre=(s*.27,.33,-.18),mano=(0,-.7,.7),palma=(-s*.3,-.7,-.7),codo=(s*.6,.5,-.8))),manos(lambda s:dict(tobillo=ft+v3(s*.16,0,0),rodilla=(s*.45,1.5,-.3),pie=u(v3(s*.2,1,-1)),suelo=-ax)),esp=(4,2,0,0,0),cuello=20)
    respaldo(r,R0,.05,.80,.36); caja(r+v3(0,-.13,.03),(.38,.07,.34),MT['acol'],.025,inc(-14)); n=u(v3(0,1,-1)); pl=ft+ax*.085+n*.08; Rp=np.stack([X1,n,np.cross(X1,n)],1); caja(pl,(.60,.46,.04),MT['negro'],.01,Rp)
    for s in(1,-1):
        a=h+v3(s*.36,-.20,.05); b=a+ax*1.35; cil(a,b,.022,MT['metal']); viga((s*.36,0,b[2]),b); viga((s*.36,.03,-.75),(s*.36,.03,b[2])); c=pl+ax*.30+v3(s*.36,-.0,0); viga(pl+X1*s*.2,pl+ax*.30+X1*s*.2,.05); cil(pl+ax*.30,c+v3(s*.16,0,0),.022,MT['metal']); disco(c+v3(s*.08,0,0),X1,.20,.05); viga(c,a+ax*(ax@(c-a)),.05); mango((s*.27,.33,-.18),(0,.7,.7)); viga((s*.27,.03,-.18),(s*.27,.30,-.2),.04)
    viga((-.36,.03,-.7),(.36,.03,-.7)); p=tr(r,R0,(0,.6,-.2)); viga((0,.03,-.72),p); viga((-.36,.03,-.18),(.36,.03,-.18)); viga((0,.03,-.2),(0,.2,-.25)); return V
@ej('extension-cuadriceps','cuadriceps','',VERDE,55,16)
def f(t):
    a=math.radians(L(-8,82,t)); r=v3(0,.63,0); R0=inc(-12); kn=v3(0,.60,.46); d=v3(0,-math.cos(a),math.sin(a)); n=v3(0,math.sin(a),math.cos(a))
    V=pose(r,R0,manos(lambda s:dict(agarre=(s*.26,.57,.06),mano=(0,-.9,.3),palma=(-s*.8,-.3,-.2),codo=(s*.6,.6,-.7))),manos(lambda s:dict(tobillo=kn+d*.43+v3(s*.13,0,0),rodilla=(s*.15,kn[1]+.3,1.5),pie=u(n*.95-d*.25),suelo=u(-d-n*.25))),cuello=2)
    respaldo(r,R0,.05,.70); asiento(r,-.15,.44); viga((0,0,.1),(0,.48,.1)); viga((0,.03,-.45),(0,.03,.45)); viga((-.25,.03,.4),(.25,.03,.4)); viga((-.25,.03,-.42),(.25,.03,-.42)); viga((0,.03,-.4),tr(r,R0,(0,.5,-.2)))
    c=kn+d*.37+n*.095; cil(c-X1*.24,c+X1*.24,.045,MT['acol'],32); p=kn+v3(.26,-.04,-.02); tubo([p,c+X1*.26],.02); cil(p-X1*.05,p+X1*.05,.045,MT['metal']); tubo([p,(.20,.50,.3)],.02)
    for s in(1,-1): mango((s*.26,.57,.06),(0,0,1))
    viga((-.24,.50,.06),(.24,.50,.06),.04); return V
@ej('curl-femoral-sentado','isquios','gemelo',VERDE,82,3)
def f(t):
    a=math.radians(L(74,-28,t)); r=v3(0,.72,0); R0=inc(-14); kn=v3(0,.69,.46); d=v3(0,-math.cos(a),math.sin(a)); n=v3(0,math.sin(a),math.cos(a))
    V=pose(r,R0,manos(lambda s:dict(agarre=(s*.17,.90,.36),mano=(0,-.2,1),palma=(0,-1,-.2),codo=(s*.6,.7,-.5))),manos(lambda s:dict(tobillo=kn+d*.43+v3(s*.13,0,0),rodilla=(s*.15,kn[1]+.5,1.5),pie=u(n*.95-d*.25),suelo=u(-d-n*.25))),cuello=2)
    respaldo(r,R0,.05,.70); asiento(r,-.15,.34); viga((0,0,.1),(0,.56,.1)); viga((0,.03,-.45),(0,.03,.45)); viga((-.25,.03,.4),(.25,.03,.4)); viga((-.25,.03,-.42),(.25,.03,-.42)); viga((0,.03,-.4),tr(r,R0,(0,.5,-.2)))
    c=kn+d*.39-n*.085; cil(c-X1*.24,c+X1*.24,.045,MT['acol'],32); p=kn+v3(.28,0,0); tubo([p,c+X1*.28],.02); tubo([c+X1*.28,c],.02); cil(p-X1*.05,p+X1*.05,.045,MT['metal']); tubo([p,(.28,.56,.2),(0,.56,.2)],.02)
    c=v3(0,.835,.33); cil(c-X1*.22,c+X1*.22,.05,MT['acol'],32); tubo([c+X1*.22,c+v3(.28,0,0),p],.018); mango((0,.895,.37),X1,.5); return V
@ej('curl-femoral-tumbado','isquios','gemelo gluteo',VERDE,118,24)
def f(t):
    y=.62; r=v3(0,y+.125,0); R0=inc(86); a=math.radians(L(4,112,t)); kn=v3(0,y+.06,-.44); d=v3(0,math.sin(a),-math.cos(a)); n=v3(0,-math.cos(a),-math.sin(a)) # n: hacia la espinilla
    V=pose(r,R0,manos(lambda s:dict(agarre=(s*.22,y-.16,.56),mano=(0,-.95,.2),palma=(-s*.9,0,-.1),codo=(s*.7,.55,.2))),manos(lambda s:dict(tobillo=kn+d*.43+v3(s*.12,0,0),rodilla=(s*.13,0,-.5),pie=u(n*.75+d*.6),suelo=u(-d*.75+n*.6))),esp=(-2,-2,-2,-2,0),cuello=-24)
    caja((0,y-.035,.22),(.34,.07,.72),MT['acol'],.025); caja((0,y-.04,-.22),(.34,.07,.36),MT['acol'],.025,inc(-4)); viga((0,.03,-.5),(0,.03,.6)); viga((0,0,.4),(0,y-.05,.4)); viga((0,0,-.15),(0,y-.05,-.15)); viga((-.25,.03,.55),(.25,.03,.55)); viga((-.25,.03,-.45),(.25,.03,-.45))
    for s in(1,-1): mango((s*.22,y-.16,.56),(0,.1,1)); tubo([(s*.22,y-.16,.56),(s*.22,y-.16,.42),(0,y-.1,.42)],.014)
    c=kn+d*.38-n*.085; cil(c-X1*.24,c+X1*.24,.045,MT['acol'],32); p=kn+v3(.27,-.02,0); tubo([p,c+X1*.27,c],.02); cil(p-X1*.05,p+X1*.05,.045,MT['metal']); tubo([p,(.27,y-.1,-.2),(0,y-.1,-.2)],.02); return V
@ej('peso-muerto-rumano','isquios gluteo','lumbar',VERDE,112,14)
def f(t):
    a=L(3,76,t); r=v3(0,L(.895,.84,t),L(-.0,-.26,t)); R0=inc(a); y=L(.80,.44,t); z=L(.13,.10,t); barra((0,y,z),1.8)
    return pose(r,R0,manos(lambda s:dict(agarre=(s*.26,y,z),mano=(0,-1,.05),palma=(0,-.05,-1),codo=(s*.7,y+.4,z-.3-.0))),pies(.13,-.02,rx=.22,ry=.6,ang=.15),esp=(-1,-1,-2,-2,0),cuello=-a*.35)
@ej('zancadas',Q,'isquios',VERDE,58,12)
def f(t):
    r=v3(0,L(.855,.52,t),L(.02,.03,t)); [manc((s*.27,r[1]-.13,r[2]+.02),(0,0,1)) for s in(1,-1)]
    return pose(r,inc(4),manos(lambda s:dict(agarre=(s*.27,r[1]-.13,r[2]+.02),mano=(0,-1,.02),palma=(-s,0,0),codo=(s*.4,.9,-.8))),{1:dict(tobillo=(.11,.073,.40),rodilla=(.13,.7,2),pie=(.08,0,1)),-1:dict(tobillo=(-.11,L(.12,.155,t),-.48),rodilla=(-.12,-.3,.3),pie=(-.05,L(-.35,-1.0,t),1),suelo=(0,1,L(.35,1.0,t)))},cuello=0)
def caderas(t,fuera):
    x=L(.10,.40,t); r=v3(0,.60,0); R0=inc(-14); ks=lambda s:v3(s*L(.13,.33,t),.60,L(.44,.33,t)); tb=lambda s:v3(s*L(.14,.40,t),.19,L(.50,.37,t))
    V=pose(r,R0,manos(lambda s:dict(agarre=(s*.27,.56,.0),mano=(0,-.9,.3),palma=(-s*.8,-.3,-.2),codo=(s*.6,.6,-.7))),manos(lambda s:dict(tobillo=tb(s),rodilla=ks(s)+v3(0,.9,.5),pie=(s*L(.05,.55,t),0,1))),cuello=2)
    respaldo(r,R0,.05,.72); asiento(r,-.15,.20); viga((0,0,.1),(0,.46,.1)); viga((0,.03,-.45),(0,.03,.25)); viga((-.25,.03,.2),(.25,.03,.2)); viga((-.25,.03,-.42),(.25,.03,-.42)); viga((0,.03,-.4),tr(r,R0,(0,.5,-.2)))
    for s in(1,-1):
        k_=ks(s); hc=v3(s*.10,.60,.05); m=L(hc,k_,.86); d=u(k_-hc); lat=u(np.cross(v3(0,1,0),d))*s; c=m+lat*(.105 if fuera else -.095); Rk=np.stack([lat,v3(0,1,0),np.cross(lat,v3(0,1,0))],1); caja(c,(.05,.17,.20),MT['acol'],.022,Rk)
        q=c+lat*(.05 if fuera else -.0)+v3(0,-.0,0); pf=v3(s*.05,.30,.16); tubo([pf,v3(q[0],.34,q[2]),q],.018); f_=tb(s)+v3(0,-.085,.05); caja(f_,(.11,.03,.24),MT['negro'],.01); tubo([v3(q[0],.34,q[2]),v3(f_[0],.34,f_[2]-.14),f_+v3(0,0,-.1)],.014); mango((s*.27,.56,.0),(0,0,1))
    viga((0,.03,.16),(0,.30,.16)); viga((-.25,.5,.0),(.25,.5,.0),.04); return V
@ej('abductor','abductor gluteo','',VERDE,58,20)
def f(t): return caderas(t,True)
@ej('aductor','aductor','',VERDE,22,28)
def f(t): return caderas(1-t,False)
@ej('gemelo','gemelo','',VERDE,140,12)
def f(t):
    al=L(-.045,.075,t); r=v3(0,1.045+al,0); br,g=manos_hombros(r,inc(0),.60,.21,.17); ph=math.radians(L(22,-38,t)) # talón abajo / arriba
    c=v3(0,tr(r,inc(0),(0,.675,0))[1],0)
    for s in(1,-1): caja(c+v3(s*.135,0,0),(.11,.07,.26),MT['acol'],.03); tubo([c+v3(s*.135,.05,.1),c+v3(s*.135,.05,.55)],.02); mango(g(s),(0,1,.1),.12); cil(c+v3(s*.17,.02,.10),g(s),.012,MT['metal'])
    viga(c+v3(-.16,.05,.55),c+v3(.16,.05,.55)); pila((0,.62),X1,al+.045,alto=1.9); caja((0,.075,.10),(.56,.15,.24),MT['negro'],.02); viga((0,.03,.1),(0,.03,.6))
    toe=v3(0,.155,.09); pie=v3(0,math.sin(ph),math.cos(ph)); sue=v3(0,math.cos(ph),-math.sin(ph))
    return pose(r,inc(0),br,manos(lambda s:dict(tobillo=v3(s*.11,0,0)+toe-pie*.125+sue*.072,rodilla=(s*.15,.6,2),pie=pie+v3(s*.1,0,0),suelo=sue)))
@ej('sentadilla-bulgara',Q,'isquios',VERDE,58,14)
def f(t):
    r=v3(0,L(.86,.55,t),L(.05,-.03,t)); a=L(6,18,t); R0=inc(a); sh=tr(r,R0,(0,.56,0)); G=lambda s:v3(s*.27,sh[1]-.60,sh[2]+.03); [manc(G(s),(0,0,1)) for s in(1,-1)]
    caja((0,.40,-.72),(.60,.08,.30),MT['acol'],.025); [viga((s*.22,0,-.72),(s*.22,.37,-.72)) for s in(1,-1)]; [viga((s*.22,.03,-.88),(s*.22,.03,-.56)) for s in(1,-1)]
    return pose(r,R0,manos(lambda s:dict(agarre=G(s),mano=(0,-1,.02),palma=(-s,0,0),codo=(s*.4,.9,-.8))),{1:dict(tobillo=(.11,.073,.24),rodilla=(.14,.7,2),pie=(.08,0,1)),-1:dict(tobillo=(-.11,.515,-.62),rodilla=(-.13,-.6,.3),pie=(-.02,-.25,-1),suelo=(0,-1,.25))},cuello=-a*.6)
@ej('patada-gluteo','gluteo','isquios',VERDE,118,12,lado=1)
def f(t):
    r=v3(0,.90,-.02-.03*t); R0=inc(L(14,24,t)); pila((0,.66),X1,.24*t,alto=1.75); P=v3(.05,.14,.52); polea(P); an=math.radians(L(14,-38,t)); h=tr(r,R0,(.105,.10,-.01)); tb=h+v3(.02,-math.cos(an),math.sin(an))*L(.80,.845,t)
    d=u(h-tb); cil(tb+d*.035,tb+d*.095,.052,MT['negro'],32); cable(P,tb+d*.06+u(P-tb)*.05)
    tubo([(-.26,1.12,.50),(.26,1.12,.50)],.016,'metal'); [viga((s*.2,1.12,.50),(s*.2,1.12,.64),.04) for s in(1,-1)]
    return pose(r,R0,manos(lambda s:dict(agarre=(s*.19,1.12,.50),mano=(0,.1,1),palma=(0,-1,.1),codo=(s*.6,.9,-.3))),{1:dict(tobillo=tb,rodilla=h+v3(.03,-.4,1),pie=(.05,math.sin(an)*.9-.15,math.cos(an)),suelo=(0,math.cos(an),-math.sin(an)*.9+.15)),-1:dict(tobillo=(-.10,.073,-.02),rodilla=(-.13,.6,2),pie=(-.1,0,1))},cuello=-16)

@ej('hip-thrust','gluteo','isquios cuadriceps',VERDE,84,3)
def f(t):
    R0=inc(L(-38,-90,t)); ap=v3(0,.43,0); r=ap-R0@(v3(0,.43,-.11)-H('root')); b=tr(r,R0,(0,.03,.185)); barra(b,1.8,((.15,.05),(.15,.05))); cil(b-X1*.2,b+X1*.2,.045,MT['acol'],32)
    caja((0,.385,-.16),(1.05,.08,.36),MT['acol'],.025); [viga((s*.38,0,-.16),(s*.38,.35,-.16)) for s in(1,-1)]; [viga((s*.38,.03,-.34),(s*.38,.03,.0)) for s in(1,-1)]
    return pose(r,R0,manos(lambda s:dict(agarre=b+X1*s*.33,mano=(0,-.25,1),palma=(0,-1,-.25),codo=(s*.8,.2,-.3))),manos(lambda s:dict(tobillo=(s*.17,.073,.90),rodilla=(s*.25,1.6,1.0),pie=(s*.2,0,1))),cuello=L(14,30,t),clav=(0,0))
