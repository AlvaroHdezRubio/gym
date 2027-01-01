from lib3d import *
from push3d import sentado,de_pie,inclinado
@ej('jalon-barra','dorsal','biceps trapecio',AZUL,148,20)
def f(t):
    a=-10-8*t; r=v3(0,.555,0); y=L(1.63,1.13,t); z=L(.16,.235,t); b=v3(0,y-.01,z)
    V=pose(r,inc(a),manos(lambda s:dict(agarre=(s*.45,y-.046,z),mano=(s*.18,1,.12),palma=(0,-.1,1),codo=(s*.9,-.3,.1+.2*(1-t)))),pies(.17,.40,rx=.2,ry=1.5,rz=1.6),esp=(2,2,-2,-2,-2),cuello=L(-2,4,t),clav=(L(14,-4,t),-6*t))
    cil(b-X1*.34,b+X1*.34,.014,MT['metal'])
    for s in(1,-1): cil(b+X1*s*.338,b+v3(s*.56,-.075,0),.014,MT['metal']); cil(b+v3(s*.37,-.011,0),b+v3(s*.54,-.069,0),.0175,MT['negro'])
    cable(b,(0,1.9,.24)); cil(b,b+v3(0,.07,0),.012,MT['metal']); polea((0,1.9,.29)); viga((0,1.98,.25),(0,1.98,.78)); pila((0,.80),X1,.26*t,alto=1.95)
    asiento(r,-.17,.17); viga((0,0,0),(0,.4,0)); viga((0,.03,-.1),(0,.03,.8)); viga((-.25,.03,-.1),(.25,.03,-.1)); cil((-.28,.725,.33),(.28,.725,.33),.058,MT['acol'],40); viga((0,0,.5),(0,.725,.5),.05); viga((0,.725,.5),(0,.725,.36),.05); return V
@ej('jalon-maquina','dorsal','biceps trapecio',AZUL,145,20)
def f(t):
    g=lambda s:v3(s*L(.34,.30,t),L(1.60,1.10,t),L(.12,.20,t)); r=v3(0,.555,0)
    for s in(1,-1):
        p=v3(s*.46,1.45,.78); G=g(s); q=G+v3(s*.14,.03,0); tubo([p,q,G+v3(s*.05,0,0)],.02); mango(G,X1); disco(L(p,q,.3)+v3(s*.06,0,0),X1,.17,.04); cil(p-X1*.05,p+X1*.05,.04,MT['metal']); viga((s*.46,0,.78),(s*.46,1.5,.78)); viga((s*.46,.03,.3),(s*.46,.03,.95))
    viga((-.46,1.48,.78),(.46,1.48,.78)); viga((-.46,.03,.78),(.46,.03,.78)); viga((0,.03,-.1),(0,.03,.78)); viga((-.25,.03,-.1),(.25,.03,-.1)); asiento(r,-.17,.17); viga((0,0,0),(0,.4,0)); cil((-.28,.725,.33),(.28,.725,.33),.058,MT['acol'],40); viga((0,0,.5),(0,.725,.5),.05); viga((0,.725,.5),(0,.725,.36),.05)
    return pose(r,inc(-5-8*t),manos(lambda s:dict(agarre=g(s),mano=(s*.05,1,.08),palma=(0,-.08,1),codo=(s*.9,-.3,.1))),pies(.17,.40,rx=.2,ry=1.5,rz=1.6),esp=(2,2,-2,-2,-2),cuello=L(-2,4,t),clav=(L(14,-4,t),-6*t))
@ej('dominadas','dorsal','biceps trapecio',AZUL,150,12)
def f(t):
    y=L(1.02,1.50,t); r=v3(0,y,-.02-.10*t); B_=2.12
    tubo([v3(-.62,B_,0),v3(.62,B_,0)],.018,'metal')
    for s in(1,-1): viga((s*.66,0,.0),(s*.66,B_+.03,0)); viga((s*.66,.03,-.45),(s*.66,.03,.45)); mango((s*.40,B_,0),X1)
    viga((-.66,.03,.42),(.66,.03,.42))
    return pose(r,inc(-4-10*t),manos(lambda s:dict(agarre=(s*.40,B_,0),mano=(0,1,.1),palma=(0,-.1,1),codo=(s*1.0,y-.3,.1))),manos(lambda s:dict(tobillo=(s*.07,y-.72,-.30),rodilla=(s*.1,y-.5,1),pie=(0,-1,-.4),suelo=(0,-.4,1))),esp=(0,0,-2,-3,-2),cuello=-8*t,clav=(L(18,-4,t),-6*t))
@ej('remo-espalda','dorsal','biceps trapecio hombro_post',AZUL,128,20)
def f(t):
    r=v3(0,.43,0); a=L(13,-5,t); R0=inc(a); g=lambda s:v3(s*.055,L(.72,.68,t),L(.66,.17,t)); m=(g(1)+g(-1))/2
    for s in(1,-1): mango(g(s),(0,1,0),.12); cil(g(s)+v3(0,.05,0),m+v3(0,0,.10),.008,MT['metal']); cil(g(s)-v3(0,.05,0),m+v3(0,0,.10),.008,MT['metal'])
    P=v3(0,.62,1.02); cable(m+v3(0,0,.10),P); polea(P); pila((0,1.2),X1,.26*t,alto=1.35,n=10); viga((0,.55,1.2),(0,.55,1.0),.05)
    asiento(r,-.20,.20); viga((0,.24,-.15),(0,.24,1.15)); viga((0,0,-.1),(0,.3,-.1)); viga((-.22,.03,-.1),(.22,.03,-.1))
    for s in(1,-1): caja((s*.16,.33,.80),(.13,.26,.03),MT['negro'],.01,inc(20))
    viga((-.16,.24,.82),(.16,.24,.82),.05)
    return pose(r,R0,manos(lambda s:dict(agarre=g(s),mano=(0,-.1,1),palma=(-s,0,0),codo=(s*.45,.2,-.9))),manos(lambda s:dict(tobillo=(s*.15,.31,.71),rodilla=(s*.25,1.5,.3),pie=(0,.95,.35),suelo=(0,.35,-.95))),esp=(L(4,0,t),L(4,-1,t),L(3,-2,t),0,0),cuello=-a*.5,clav=(0,L(16,-16,t)))
@ej('remo-t','dorsal','biceps trapecio hombro_post',AZUL,122,20)
def f(t):
    # boca abajo sobre un respaldo inclinado, pecho apoyado
    A=48; R0=inc(A); r=v3(0,.97,-.30); g=lambda s:v3(s*.24,L(.64,.97,t),L(.33,.13,t)); m=(g(1)+g(-1))/2
    c=tr(r,R0,(0,.43,.135)); caja(c,(.24,.52,.07),MT['acol'],.025,R0); piv=v3(0,.16,-.78); d=u(m-v3(0,.07,0)-piv); ma=piv+d*np.linalg.norm(m-v3(0,.07,0)-piv); fin=ma+d*.34
    for s in(1,-1): tubo([piv+X1*s*.17,ma+X1*s*.17],.02); tubo([ma+X1*s*.17,g(s)+X1*s*.05],.016); mango(g(s),X1,.13)
    cil(piv-X1*.22,piv+X1*.22,.03,MT['metal']); cil(ma-X1*.17,ma+X1*.17,.018,MT['metal']); cil(ma,fin,.022,MT['metal'])
    for i in range(3): disco(fin-d*(.03+.045*i),d,.17,.036)
    b=tr(r,R0,(0,.30,.20)); viga(b,(0,.03,b[2]+.05)); viga(tr(r,R0,(0,.20,.19)),tr(r,R0,(0,.64,.19)),.05); viga((0,.03,-.95),(0,.03,b[2]+.25)); viga((-.3,.03,-.9),(.3,.03,-.9)); viga((-.3,.03,b[2]+.2),(.3,.03,b[2]+.2))
    for s in(1,-1): viga((s*.22,.03,-.78),(s*.22,.17,-.78)); 
    Rp=inc(-16); ft=v3(0,.20,-.52); caja(ft+Rp@v3(0,-.02,.05),(.60,.04,.34),MT['negro'],.01,Rp); viga((0,.03,-.47),(0,.17,-.47))
    return pose(r,R0,manos(lambda s:dict(agarre=g(s),mano=(0,-1,.12),palma=(0,-.12,-1),codo=(s*.75,1.3,-.7))),manos(lambda s:dict(tobillo=ft+Rp@v3(s*.15,.073,-.02),rodilla=(s*.3,.6,1.5),pie=Rp@v3(s*.15,0,1),suelo=Rp@v3(0,1,0))),esp=(0,0,-2,-3,-2),cuello=-26,clav=(0,L(12,-16,t)))
def remo_sentado(g,t,a=3,codo=.5,ysup=.93):
    r=v3(0,.60,0); caja((0,ysup,.195),(.25,.34,.07),MT['acol'],.025); asiento(r,-.18,.15); viga((0,.03,.02),(0,.45,.02)); viga((0,.44,.02),(0,.44,.30)); viga((0,.44,.30),(0,ysup+.12,.255)); viga((0,.03,-.28),(0,.03,.95)); viga((-.34,.03,-.28),(.34,.03,-.28)); caja((0,.10,.46),(.52,.03,.26),MT['negro'],.01,inc(-16))
    return pose(r,inc(L(a,-1,t)),manos(lambda s:dict(agarre=g(s),mano=(0,.0,1),palma=(s*0,-1,0),codo=(s*.7,codo,-.9))),pies(.21,.42,y=.19,rx=.5,ry=1.3,rz=1.5),cuello=0,clav=(0,L(14,-16,t)))
@ej('remo-maquina','dorsal','biceps trapecio hombro_post',AZUL,128,20)
def f(t):
    # palancas que nacen abajo, discos abajo y agarres arriba
    piv=lambda s:v3(s*.30,.22,.72); R=.86; an=math.radians(L(4,-37,t)); g=lambda s:v3(s*.25,.22+R*math.cos(an),.68+R*math.sin(an)*.93)
    for s in(1,-1):
        G=g(s); q=G+v3(s*.05,-.05,.10); p=piv(s); viga(p,L(p,q,.9),.085); tubo([L(p,q,.85),q,G+v3(s*.06,0,0)],.018); mango(G,X1,.13); cil(p-X1*.07,p+X1*.17,.03,MT['metal']); disco(p+X1*s*.12,X1,.17,.045); viga((s*.30,.03,.72),p,.07); viga((s*.30,.03,.40),(s*.30,.03,1.0))
    viga((-.34,.03,.95),(.34,.03,.95)); return remo_sentado(g,t,codo=.75)
@ej('remo-bajo','dorsal','biceps trapecio hombro_post',AZUL,128,18)
def f(t):
    # palancas que cuelgan de arriba, discos arriba y agarres abajo
    piv=lambda s:v3(s*.27,1.72,.70); R=.98; an=math.radians(L(6,31,t)); g=lambda s:v3(s*L(.24,.25,t),1.72-R*math.cos(an),.70-R*math.sin(an))
    for s in(1,-1):
        G=g(s); p=piv(s); co=p+v3(s*.05,-.34*math.cos(an)+.10*math.sin(an),-.34*math.sin(an)+.14); q=G+v3(s*.06,.10,.05); viga(p,co,.085); viga(co,L(co,q,.8),.075); tubo([L(co,q,.7),q,G+v3(s*.06,0,0)],.018); mango(G,X1,.13); cil(p-X1*.05,p+X1*s*.20,.03,MT['metal']); disco(p+X1*s*.15,X1,.18,.045)
    viga((0,0,.86),(0,1.75,.86),.085); viga((0,1.72,.86),(0,1.72,.70),.07); viga((-.27,1.72,.72),(.27,1.72,.72),.07); viga((-.34,.03,.86),(.34,.03,.86)); viga((-.34,.03,-.28),(-.34,.03,.95)); viga((.34,.03,-.28),(.34,.03,.95)); return remo_sentado(g,t,codo=.35,ysup=.97)
@ej('frente-amplio','hombro_post trapecio','biceps',AZUL,152,16)
def f(t):
    r=v3(0,.89,-.30); R0=inc(L(3,-6,t)); g=lambda s:v3(s*L(.05,.24,t),L(1.43,1.53,t),L(.30,-.17,t)); P=v3(0,1.50,.62); m=L((0,1.44,.40),(0,1.52,.02),t); cable(m,P); polea(P); pila((0,.82),X1,.24*t,alto=1.95)
    for s in(1,-1): d=u(g(s)-m); cil(m,g(s)+d*.05,.013,MT['acol']); cil(g(s)+d*.05,g(s)+d*.09,.024,MT['negro'])
    def br(s):
        if t<2: d=u(L((0,.05,1),(s*.35,.75,.55),t)); return dict(agarre=g(s),mano=d,palma=L((-s,0,0),(-s*.9,.1,.3),t),codo=(s*1.3,L(1.1,1.45,t),-.45))
    return pose(r,R0,manos(br),{1:dict(tobillo=(.13,.073,-.14),rodilla=(.2,.6,2),pie=(.1,0,1)),-1:dict(tobillo=(-.13,.073,-.46),rodilla=(-.2,.6,2),pie=(-.2,0,1))},cuello=2,clav=(L(0,2,t),L(14,-18,t)))
@ej('biceps-barra','biceps','',AZUL,38,18)
def f(t):
    r=v3(0,.60,-.10); R0=inc(18); sh=lambda s:tr(r,R0,(s*.18,.55,.02)); e=lambda s:sh(s)+u(v3(0,-.80,.62))*.25; a=math.radians(L(4,112,t)); d0=u(v3(0,-.80,.62)); n=u(np.cross(X1,d0)); d=d0*math.cos(a)-n*math.sin(a)*(-1 if n[1]<0 else 1)*-1
    if d[1]<d0[1]: d=d0*math.cos(a)+n*math.sin(a)*(1 if n[1]>0 else -1)
    g=lambda s:e(s)+d*.345+v3(s*.0,0,0); m=(g(1)+g(-1))/2; pal=u(np.cross(X1,d)); pal=pal if t>.0 and (pal@(d0*math.cos(a+.3)+n*math.sin(a+.3)*(1 if n[1]>0 else -1)))>0 else -pal
    barra(m,1.15,((.13,.035),),.36)
    Rp=marco(d0,n if n[1]>0 else -n); c=(e(1)+e(-1))/2-Rp[:,1]*.09+d0*-.02; caja(c,(.40,.06,.52),MT['acol'],.025,Rp); viga(c-Rp[:,1]*.05,(0,.03,c[2]-.02)); viga((0,.03,-.3),(0,.03,.42)); viga((-.25,.03,.38),(.25,.03,.38)); viga((-.25,.03,-.3),(.25,.03,-.3)); asiento(r,-.17,.15); viga((0,0,-.1),(0,.43,-.1))
    return pose(r,R0,manos(lambda s:dict(agarre=g(s),mano=d,palma=pal,codo=e(s)+v3(0,-1,.2))),pies(.30,.22,rx=.6,ry=1.3,rz=1.5,ang=.4),esp=(3,3,3,3,0),cuello=-4,clav=(0,8))
@ej('biceps-mancuerna','biceps','',AZUL,48,14)
def f(t):
    a=math.radians(L(4,128,t)); rs=(0,.545,.10); R0=inc(-38)
    def br(s):
        sh=tr(rs,R0,(s*.19,.55,.0)); e=sh+u(v3(s*.10,-1,-.06+.12*t))*.25; d=u(v3(s*.08,-math.cos(a),math.sin(a))); g=e+d*.345; pal=u(np.cross(X1,d)); pal=-pal if pal@v3(0,math.sin(a),math.cos(a))<0 else pal; manc(g); return dict(agarre=g,mano=d,palma=pal,codo=e+v3(s*.15,-.1,-1))
    return inclinado({s:br(s) for s in(1,-1)},38,(0,-4))[0]
@ej('biceps-polea','biceps','',AZUL,48,12)
def f(t):
    a=math.radians(L(10,135,t)); r=v3(0,.89,-.10); P=v3(0,.14,.42); pila((0,.62),X1,.26*t,alto=1.5); polea(P)
    def b(s): sh=tr(r,inc(0),(s*.19,.555,.0)); e=sh+u(v3(s*.06,-1,.10+.1*t))*.25; d=v3(0,-math.cos(a),math.sin(a)); return e,d,e+d*.345
    def br(s):
        e,d,g=b(s); pal=v3(0,math.sin(a),math.cos(a)); return dict(agarre=g,mano=d,palma=pal,codo=e+v3(s*.15,-.1,-1))
    m=(b(1)[2]+b(-1)[2])/2; cil(m-X1*.32,m+X1*.32,.014,MT['metal']); [mango(m+X1*s*.21,X1) for s in(1,-1)]; cable(m,P)
    return pose(r,inc(0),manos(br),pies(.15,-.10,rx=.3,ry=.5),cuello=2)

@ej('curl-martillo','biceps','',AZUL,48,12)
def f(t):
    a=math.radians(L(8,132,t)); r=v3(0,.89,0); br={}
    for s in(1,-1):
        sh=tr(r,inc(0),(s*.19,.555,0)); e=sh+u(v3(s*.14,-1,.02+.1*t))*.25; d=u(v3(s*.05,-math.cos(a),math.sin(a))); g=e+d*.345; manc(g,(0,math.sin(a),math.cos(a))); br[s]=dict(agarre=g,mano=d,palma=(-s,0,0),codo=e+v3(s*.15,-.1,-1))
    return pose(r,inc(0),br,pies(.14,.02,rx=.25,ry=.7))
