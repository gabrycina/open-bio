# Rebuilds src/lymph/complex.json. Run in a folder holding 3T0E.pdb and 7PHR.pdb from rcsb.org (needs numpy).
import numpy as np
def load(f):
    A=[]
    for l in open(f):
        if l.startswith('ENDMDL'): break
        if l.startswith('ATOM') and l[16] in ' A' and l[76:78].strip()!='H':
            A.append((l[21],int(l[22:26]),l[12:16].strip(),l[17:20],np.array([float(l[30:38]),float(l[38:46]),float(l[46:54])]),l[76:78].strip(),l[26]))
    return A
three=dict(zip("ALA ARG ASN ASP CYS GLN GLU GLY HIS ILE LEU LYS MET PHE PRO SER THR TRP TYR VAL".split(),"ARNDCQEGHILKMFPSTWYV"))
A=load('3T0E.pdb'); B=load('7PHR.pdb')
def ca(M,c): return [a for a in M if a[0]==c and a[2]=='CA']
def seq(r): return ''.join(three.get(x[3],'X') for x in r)
def match(M,c,N,d,start,length):
    r,q=ca(M,c),ca(N,d); s,t=seq(r),seq(q); i,j=s.index(start),t.index(start)
    out=[]
    for k in range(length):
        if i+k<len(s) and j+k<len(t) and s[i+k]==t[j+k]: out.append((r[i+k][4],q[j+k][4]))
    return out
prs=match(A,'C',B,'A','NIQNPDPAVY',85)+match(A,'D',B,'B','VFEPSEAEIS',100)
X=np.array([p for p,_ in prs]); Y=np.array([q for _,q in prs])
def kabsch(Y,X):
    cy,cx=Y.mean(0),X.mean(0); U,_,Vt=np.linalg.svd((Y-cy).T@(X-cx)); D=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]); R=Vt.T@D@U.T
    return R,cx-R@cy
R,t=kabsch(Y,X); d=np.linalg.norm((R@Y.T).T+t-X,axis=1); print('superpose n',len(prs),'rmsd',np.sqrt((d**2).mean()).round(2))
Bm=[(a[0],a[1],a[2],a[3],R@a[4]+t,a[5]) for a in B]
# transmembrane helices
tm={'A':(225,250),'B':(258,284),'C':(85,112),'D':(76,104),'E':(98,126),'e':(98,126),'Z':(10,32),'z':(10,32)}
ax=[];mid=[]
for c,(lo,hi) in tm.items():
    P=np.array([a[4] for a in Bm if a[0]==c and a[2]=='CA' and lo<=a[1]<=hi]); u=np.linalg.svd(P-P.mean(0))[2][0]; u*=np.sign(u@(P[0]-P[-1])); ax.append(u); mid.append(P.mean(0)); print(c,len(P),np.linalg.norm(P[0]-P[-1]).round(1))
n=np.mean(ax,0); n/=np.linalg.norm(n); print('tilts',[int(np.degrees(np.arccos(u@n))) for u in ax])
def pos(M,c,i,nm='CA'): return [a[4] for a in M if a[0]==c and a[2]==nm and a[1]==i][0]
cd4=pos(A,'E',365); ma,mb=pos(A,'A',181),pos(A,'B',218); pep=np.mean([a[4] for a in A if a[0]=='B' and a[1]<=13],0)
m=np.mean(mid,0)
for nm,v in dict(cd4C=cd4,mhcA=ma,mhcB=mb,pep=pep,tcraC=pos(A,'C',196),tcrbC=pos(A,'D',245)).items(): print(nm,'height above bilayer mid',round((v-m)@n,1),'lateral',round(np.linalg.norm((v-m)-((v-m)@n)*n),1))
print('mhc normal tilt', np.degrees(np.arccos(((ma+mb)/2-pep)@n/np.linalg.norm((ma+mb)/2-pep))))
import json
VDW=dict(C=1.7,N=1.55,O=1.5,S=1.8)
def ss(f):
    out=[]
    for l in open(f):
        if l.startswith('HELIX'): out.append((l[19],'H',int(l[21:25]),int(l[33:37])))
        elif l.startswith('SHEET'): out.append((l[21],'E',int(l[22:26]),int(l[33:37])))
    return out
ssA,ssB=ss('3T0E.pdb'),ss('7PHR.pdb')
# frame: y = membrane normal (T cell below, dendritic cell above), x = TCR to CD4, origin = peptide height, midway TCR..CD4
tcr=np.mean([a[4] for a in A if a[0] in 'CD'],0); c4=np.mean([a[4] for a in A if a[0]=='E'],0)
x=c4-tcr; x-=(x@n)*n; x/=np.linalg.norm(x); z=np.cross(x,n); F=np.array([x,n,z]); assert abs(np.linalg.det(F)-1)<1e-6
py=(pep-m)@n; o=m+n*py
def fr(v): return (F@(v-o))/10
Tmid=-py/10; DCmid=Tmid+17.8
print('T mid',Tmid,'DC mid',DCmid)
def part(M,S,c,lo=-999,hi=9999):
    res={}
    for a in M:
        if a[0]==c and lo<=a[1]<=hi: res.setdefault(a[1],{})[a[2]]=(fr(a[4]),a[5])
    R=[]
    for i in sorted(res):
        r=res[i]
        if 'CA' not in r or 'O' not in r: continue
        t='C'
        for cc,k,a0,b0 in S:
            if cc==c and a0<=i<=b0: t=k
        R.append(dict(t=t,ca=r['CA'][0],o=r['O'][0],atoms=[(*p,VDW.get(e,1.6)/10) for p,e in r.values()]))
    return R
def helix(start,y0,y1,xz,phase=0):
    # connecting peptide then an ideal alpha helix straight through the bilayer
    d=np.sign(y1-y0); N=int(abs(y1-y0)/0.15); H=[]
    for k in range(N):
        a=phase+np.radians(100)*k*-1*d*-1; y=y0+d*0.15*k; ca=np.array([xz[0]+.23*np.cos(a),y,xz[1]+.23*np.sin(a)]); q=np.array([.2*np.cos(a+.5),d*.17,.2*np.sin(a+.5)])
        H.append(dict(t='H',ca=ca,o=ca+q,atoms=[(*ca,.17),(*(ca+q*.5),.17),(*(ca+np.array([.16*np.cos(a),0,.16*np.sin(a)])),.19),(*(ca+np.array([.3*np.cos(a+.3),0,.3*np.sin(a+.3)])),.18)]))
    # smooth linker
    p0,p3=start[-1]['ca'],H[0]['ca']; t0=start[-1]['ca']-start[-4]['ca']; t0/=np.linalg.norm(t0); L=np.linalg.norm(p3-p0); K=max(3,int(L/.33)); lk=[]
    for k in range(1,K):
        s=k/K; p1=p0+t0*L*.35; p2=p3-np.array([0,d,0])*L*.4; c=(1-s)**3*p0+3*(1-s)**2*s*p1+3*(1-s)*s*s*p2+s**3*p3
        lk.append(dict(t='C',ca=c,o=c+np.array([.1,0,.2]),atoms=[(*c,.2)]))
    return start+lk+H
a_,b_=part(A,ssA,'A'),part(A,ssA,'B',31)
xa,xb=a_[-1]['ca'],b_[-1]['ca']; mx=(xa+xb)/2; sep=np.array([xb[0]-xa[0],xb[2]-xa[2]]); sep/=np.linalg.norm(sep)
a_=helix(a_,DCmid-1.9,DCmid+2.3,[mx[0]-.45*sep[0],mx[2]-.45*sep[1]]); b_=helix(b_,DCmid-1.9,DCmid+2.3,[mx[0]+.45*sep[0],mx[2]+.45*sep[1]],1.5)
e_=part(A,ssA,'E'); ce=e_[-1]['ca']; e_=helix(e_,Tmid+1.8,Tmid-2.3,[ce[0],ce[2]])
rB=ca(B,'A'); iA=seq(rB).index('IIPEDTF')+7; rBb=ca(B,'B'); iB=seq(rBb).index('AEAWGRADC')+9
G=dict(mhcA=a_,mhcB=b_,pep=part(A,ssA,'B',-9,13),tcrA=part(A,ssA,'C')+part(Bm,ssB,'A',rB[iA][1]),tcrB=part(A,ssA,'D')+part(Bm,ssB,'B',rBb[iB][1]),cd4=e_,cd3g=part(Bm,ssB,'C'),cd3d=part(Bm,ssB,'D',-9,108),cd3e=part(Bm,ssB,'E'),cd3f=part(Bm,ssB,'e'),zeta=part(Bm,ssB,'Z'),zetb=part(Bm,ssB,'z'))
r3=lambda v:[round(float(q),3) for q in v]
out={'Tmid':round(float(Tmid),3),'DCmid':round(float(DCmid),3),'chains':{k:[dict(t=r['t'],ca=r3(r['ca']),o=r3(r['o']),a=[r3(q) for q in r['atoms']]) for r in v] for k,v in G.items()}}
for k,v in G.items():
    c=np.array([r['ca'] for r in v]); gaps=np.linalg.norm(np.diff(c,axis=0),axis=1); print(k,len(v),'min',c.min(0).round(1),'max',c.max(0).round(1),'maxgap',gaps.max().round(2),'H',sum(r['t']=='H' for r in v),'E',sum(r['t']=='E' for r in v))
json.dump(out,open('complex.json','w'),separators=(',',':'))
