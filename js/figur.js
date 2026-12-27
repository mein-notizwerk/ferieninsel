// Figuren mit natürlichen Proportionen (Maße in Metern, etwa 1,72 m groß)
const glatt=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}, gl=(x,m,s)=>Math.exp(-((x-m)**2)/(2*s*s));
// Rohr aus Querschnitten [y, rx, rz, cx, cz], weich interpoliert
function loft(S,m={}){const n=Math.max(S.length,Math.round((m.n||S.length*6)*.4)),k=m.k||18,t0=m.t0??0,t1=m.t1??PI*2,P=[],U=[],I=[];const cv=i=>{const f=i/n*(S.length-1),a=Math.min(S.length-2,Math.floor(f)),t=f-a,g=j=>S[Math.min(S.length-1,Math.max(0,j))];return[0,1,2,3,4].map(q=>{const p0=g(a-1)[q]||0,p1=g(a)[q]||0,p2=g(a+1)[q]||0,p3=g(a+2)[q]||0;return .5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t*t*t)})};
  for(let i=0;i<=n;i++){const s=cv(i);for(let j=0;j<=k;j++){const a=t0+(t1-t0)*j/k,f=m.f?m.f(s[0],a):0;P.push(s[3]+Math.sin(a)*(s[1]+f),s[0],s[4]+Math.cos(a)*(s[2]+f));U.push(a*.16,s[0])}}
  const up=S[S.length-1][0]>S[0][0];for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j,b=a+k+1;up?I.push(a,a+1,b,b,a+1,b+1):I.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  if(t1-t0>6.28){const N=g.attributes.normal;for(let i=0;i<=n;i++){const a=i*(k+1),b=a+k;const v=V(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}}return g}
/* ---------- Kopf: Querschnitte je Höhe plus Gesichtszüge (Meter, Kopfmitte = 0) ---------- */
const KS=1.05,KY=1.622,KZ=.014,EX=.0315,EY=.003,ERAD=.0122;
const tab=(T,y)=>{let i=0;if(y>=T[0][0])return T[0];while(i<T.length-2&&T[i+1][0]>y)i++;const a=T[i],b=T[i+1],p=T[Math.max(0,i-1)],q=T[Math.min(T.length-1,i+2)],h=b[0]-a[0],t=Math.min(1,Math.max(0,(y-a[0])/h)),r=[y];for(let k=1;k<a.length;k++){const m0=i>0?(b[k]-p[k])/(b[0]-p[0])*h:b[k]-a[k],m1=i<T.length-2?(q[k]-a[k])/(q[0]-a[0])*h:b[k]-a[k],t2=t*t,t3=t2*t;r.push((2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[k]+(t3-t2)*m1)}return r};
const HK=.118,SCHAEDEL=[[.118,0,0,0],[.1135,.026,.027,.034],[.104,.045,.05,.061],[.09,.0575,.068,.0805],[.07,.068,.083,.095],[.045,.0755,.0915,.101],[.025,.0775,.093,.1015],[.008,.0765,.0868,.099],[-.02,.0725,.0878,.09],[-.042,.0675,.0862,.077],[-.055,.0635,.0872,.066],[-.066,.0595,.0852,.056],[-.08,.0525,.0815,.043],[-.095,.041,.0825,.029],[-.106,.028,.073,.018],[-.114,.0145,.05,.008],[-.118,0,0,0]];
function schaedel(th,az,fem){const y=HK*Math.cos(th),q=tab(SCHAEDEL,y),s=Math.sin(az),c=Math.cos(az),n=2/(2.25-.25*glatt(-.04,-.1,y)),br=fem?1-.05*gl(y,-.075,.022):1+.055*gl(y,-.072,.024);return[Math.sign(s)*Math.pow(Math.abs(s),n)*q[1]*br,y,Math.sign(c)*Math.pow(Math.abs(c),n)*(c>0?q[2]:q[3])]}
function zuege(X,Y,w,fem){const ax=Math.abs(X);let d=0;
  d-=.0072*gl(ax,.031,.0145)*gl(Y,.004,.0105)+.0045*gl(ax,.0155,.0055)*gl(Y,.007,.009);d+=.0058*gl(ax,EX,.0105)*gl(Y,.002,.0074);
  d+=(fem?.0028:.0052)*gl(ax,.027,.017)*gl(Y,.0215,.0075);
  const t=glatt(.016,-.031,Y),nh=(.0025+(fem?.0142:.0165)*t)*glatt(.02,.006,Y)*glatt(-.0445,-.036,Y);d+=nh*Math.exp(-Math.pow(ax/(.0066+(fem?.0018:.003)*t),2)*.75);
  d+=(fem?.0058:.0082)*gl(ax,fem?.0105:.0118,.0046)*gl(Y,-.0355,.005)+.003*gl(X,0,.0062)*gl(Y,-.0325,.0055);d-=.0035*gl(ax,.0066,.0026)*gl(Y,-.0425,.0022);
  d+=.0038*gl(ax,.047,.014)*gl(Y,-.018,.013);d-=(fem?.0024:.0034)*gl(ax,.049,.012)*gl(Y,-.052,.014);
  const u=Math.min(1,ax/.0245),m=Math.sqrt(1-u*u),yl=-.0665+.0046*u*u;d+=(.0036*gl(Y,yl+.0052,.0036)+(fem?.0052:.0044)*gl(Y,yl-.0062,.0044))*m-.0034*gl(Y,yl,.0014)*glatt(1,.9,u);
  d-=.0014*gl(X,0,.0028)*gl(Y,-.0515,.0055);d-=.0026*gl(X,0,.017)*gl(Y,-.0825,.0038);d+=(fem?.0022:.0042)*gl(X,0,.0135)*gl(Y,-.097,.0085);
  d-=.0015*gl(ax-.0195-(-.04-Y)*.45,0,.0026)*gl(Y,-.05,.011);return d*w}
function form(th,az,fem){const p=schaedel(th,az,fem),c=Math.cos(az);if(c>0)p[2]+=zuege(p[0],p[1],glatt(.12,.5,c),fem);return p}
const KO=(th,az,k=1,f=0)=>{const p=schaedel(Math.min(PI,th),az,1),r=Math.hypot(...p)||1,q=k+.0025/r;return V(p[0]*q,p[1]*q,p[2]*q)};
const AUGE_Z=(()=>{let b=0;for(let i=0;i<200;i++){const az=i/200*1.2,p=form(Math.acos(EY/HK),az,1);if(p[0]<EX)b=p[2]}return b-.0104})();
// Netz mit vielen Punkten im Gesicht und wenigen am Hinterkopf
function kopfNetz(fem,na=108,nb=80){const P=[],I=[];for(let i=0;i<=nb;i++){const v=i/nb,th=PI*(v-.045*Math.sin(v*PI*2-.9)-.045*Math.sin(.9)*(1-2*v)*1);for(let j=0;j<=na;j++){const u=(j/na*2-1)*PI,az=u-.62*Math.sin(u);P.push(...form(klemm(th,0,PI),az,fem))}}
  for(let i=0;i<nb;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<=nb;i++){const a=i*(na+1),b=a+na,v=V(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();if(!i)v.set(0,1,0);if(i===nb)v.set(0,-1,0);N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}
  // Ohren
  const L=[g],fein=na>60;for(const k of[-1,1]){const o=(q,x,y,z)=>{q.scale(.9,.9,.9);q.rotateY(k*(PI/2-.24));q.rotateX(-.12);q.translate(k*(.0752+x*.7),y-.002,z-.014);L.push(q)};o(new T.SphereGeometry(1,fein?16:8,fein?12:6).scale(.0145,.027,.0045),.003,-.012,0);if(fein){const h=new T.TorusGeometry(.0145,.0032,7,20,PI*1.45).rotateZ(-.75).scale(k>0?-1:1,1.45,1);if(k>0){const J=h.index.array;for(let i=0;i<J.length;i+=3){const t=J[i];J[i]=J[i+1];J[i+1]=t}}h.computeVertexNormals();o(h,.0055,-.0085,0);o(new T.SphereGeometry(.0052,10,8).scale(1,1.2,.6),.0035,-.031,.001)}}
  for(const q of L){q.scale(KS,KS,KS);q.translate(0,KY,KZ)}return teile(L.map(q=>[q]))}

/* ---------- Körper aus einem Guss: Abstandsfelder, daraus ein glattes Netz ---------- */
const sanft=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const schnitt=(a,b,k)=>-sanft(-a,-b,k);
const strecke=(x,y,z,a,b,r1,r2)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],t=klemm(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz),0,1);return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t,z-a[2]-dz*t)-r1-(r2-r1)*t};
const ei=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k=Math.hypot(a,b,d);return(k-1)*Math.min(...r)*Math.min(1.6,Math.max(.6,k))};
const rumpfD=(Q,x,y,z)=>{const q=tab(Q,klemm(y,Q[Q.length-1][0],Q[0][0])),a=x/q[1],b=(z-q[3])/q[2];return(Math.hypot(a,b)-1)*Math.min(q[1],q[2])};
function netzAus(f,lo,hi,h,gw){const n=[0,1,2].map(k=>Math.ceil((hi[k]-lo[k])/h)+1),[nx,ny,nz]=n,D=new Float32Array(nx*ny*nz),ix=(i,j,k)=>i+nx*(j+ny*k),id=new Int32Array(nx*ny*nz).fill(-1),P=[],N=[],G=[],I=[];
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)D[ix(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
  const E=[];for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b))E.push([a,a|b]);const e=h*.3,gr=(x,y,z)=>{const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l,l/(2*e)]};
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;const d=[];for(let c=0;c<8;c++){const v=D[ix(i+(c&1),j+(c>>1&1),k+(c>>2))];d.push(v);if(v<0)m++}if(!m||m===8)continue;let X=0,Y=0,Z=0,q=0;for(const[a,b]of E)if(d[a]<0!==d[b]<0){const t=d[a]/(d[a]-d[b]);X+=(a&1)+((b&1)-(a&1))*t;Y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;Z+=(a>>2)+((b>>2)-(a>>2))*t;q++}
    let x=lo[0]+(i+X/q)*h,y=lo[1]+(j+Y/q)*h,z=lo[2]+(k+Z/q)*h,g;for(let s=0;s<2;s++){g=gr(x,y,z);const v=klemm(f(x,y,z)/Math.max(.4,g[3]),-h*.4,h*.4);x-=g[0]*v;y-=g[1]*v;z-=g[2]*v}g=gr(x,y,z);id[ix(i,j,k)]=P.length/3;P.push(x,y,z);N.push(g[0],g[1],g[2]);G.push(...gw(x,y,z))}
  const S=[1,nx,nx*ny];for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=ix(i,j,k);for(let a=0;a<3;a++){const A=D[o]<0,B=D[o+S[a]]<0;if(A===B)continue;const u=S[(a+1)%3],v=S[(a+2)%3],q=[id[o],id[o-u],id[o-u-v],id[o-v]];if(q.some(t=>t<0))continue;A?I.push(q[0],q[1],q[2],q[0],q[2],q[3]):I.push(q[0],q[2],q[1],q[0],q[3],q[2])}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('gl3',new T.Float32BufferAttribute(G,3));g.setIndex(I);return g}
// Geometrien verbinden; zweiter Eintrag: feste Gelenkwerte [Glied, oben, unten]
function teile(L){let n=0,m=0;for(const[g]of L){n+=g.attributes.position.count;m+=g.index.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),G=new Float32Array(n*3),I=new Uint32Array(m);let a=0,b=0;for(const[g,w]of L){const c=g.attributes.position.count;P.set(g.attributes.position.array,a*3);N.set(g.attributes.normal.array,a*3);if(g.attributes.gl3)G.set(g.attributes.gl3.array,a*3);else if(w)for(let i=0;i<c;i++)G.set(w,(a+i)*3);const J=g.index.array;for(let i=0;i<J.length;i++)I[b+i]=J[i]+a;a+=c;b+=J.length}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('gl3',new T.BufferAttribute(G,3));g.setIndex(new T.BufferAttribute(I,1));return g}
function spiegel(g){const q=g.clone(),p=q.attributes.position,n=q.attributes.normal,w=q.attributes.gl3,I=q.index.array;for(let i=0;i<p.count;i++){p.setX(i,-p.getX(i));n.setX(i,-n.getX(i));if(w&&w.getX(i))w.setX(i,w.getX(i)-1)}for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}return q}
const AW=.244,ARM=[Math.sin(AW),-Math.cos(AW)];
const TORSO={1:[[1.462,.06,.057,-.012],[1.446,.072,.063,-.012],[1.42,.101,.071,-.012],[1.385,.134,.083,-.008],[1.335,.15,.1,0],[1.27,.149,.108,.006],[1.2,.143,.106,.005],[1.1,.136,.1,0],[1.03,.146,.107,-.002],[.95,.165,.123,-.004],[.875,.181,.141,-.007]],0:[[1.464,.066,.061,-.012],[1.447,.08,.068,-.012],[1.42,.115,.077,-.012],[1.385,.152,.09,-.008],[1.335,.17,.108,0],[1.27,.172,.118,.005],[1.2,.165,.116,.004],[1.1,.158,.112,.002],[1.03,.158,.113,.002],[.95,.165,.122,-.002],[.875,.175,.137,-.006]]};
const HUEFTE={1:[[1.0,.142,.103,-.002],[.95,.153,.111,-.004],[.89,.163,.119,-.006],[.83,.163,.113,-.004],[.78,.155,.1,0]],0:[[1.0,.146,.104,0],[.95,.151,.109,-.002],[.89,.156,.113,-.004],[.83,.156,.108,-.003],[.78,.15,.098,0]]};
const LEIB={};
// s: 0 = eigene Figur, 1 = Gast nah, 2 = Gast fern
function leib(fem,s){fem=fem?1:0;const K=fem+'.'+s;if(LEIB[K])return LEIB[K];const SX=fem?.146:.168,S=[SX,1.36,-.004],d=ARM,E=[SX+d[0]*.272,1.36+d[1]*.272,-.002],H=[E[0]+d[0]*.245,E[1]+d[1]*.245,.012],wahlS=(a,b,c)=>[a,b,c][s],Q=TORSO[fem],b=(v,a,c)=>glatt(a,c,v);
  const ae=[S[0]+d[0]*.195,S[1]+d[1]*.195,-.003],ra=fem?.048:.057,rb=fem?.056:.064,kr0=[.014,.022,.05][s],armD=(x,y,z)=>schnitt(strecke(x,y,z,S,[ae[0]+d[0]*.05,ae[1]+d[1]*.05,-.003],ra,rb),(x-ae[0])*d[0]+(y-ae[1])*d[1],kr0);
  const nk=fem?.88:1.06,busen=(ax,y,z,r)=>fem?sanft(sanft(r,ei(ax,y,z,[.056,1.236,.052],[.064,.068,.055]),.075),ei(ax,y,z,[0,1.24,.058],[.055,.05,.045]),.06):r;
  // Haut am Hals und Dekolleté; das Shirt liegt mit 6 mm Abstand; den Ausschnitt schneidet der Shader darüber
  const brust=(x,y,z)=>{const ax=Math.abs(x);let r=sanft(rumpfD(Q,x,y,z)+Math.max(0,y-1.44)*.6,strecke(ax,y,z,[0,1.4,-.034],[0,1.61,.0],.057*nk,.0525*nk),.055);r=busen(ax,y,z,r);return r+.004};
  const zier=(x,y,z)=>{const ax=Math.abs(x);let r=sanft(brust(x,y,z),strecke(ax,y,z,[.046*nk,1.535,-.018],[.011,1.402,.05],.0105,.008),.024);r=sanft(r,strecke(ax,y,z,[.016,1.4,.056],[.082,1.41,.026],.005,.004),.014);return fem?r:sanft(r,ei(x,y,z,[0,1.497,.034],[.012,.016,.012]),.016)};
  const shirt=(x,y,z)=>{const ax=Math.abs(x);let r=brust(x,y,z)-.0062;r=schnitt(r,.872-y,kr0);r=sanft(r,armD(ax,y,z),.07);return Math.max(r,y-1.49)};
  const hs=wahlS(.0115,.016,.038),B=SX+.135;const oben=netzAus(shirt,[-B,.86,-.165],[B,1.5,.17],hs,(x,y,z)=>{const ax=Math.abs(x),w=b(rumpfD(Q,x,y,z)-armD(ax,y,z),-.035,.03);return[w>.001?(x>0?2:1):0,w,0]});
  const HQ=HUEFTE[fem],hx=.086,rz=1.07,bein=(x,y,z)=>{const q=z/rz;return sanft(strecke(x,y,q,[hx,.88,-.004],[hx+.004,.49,.006],fem?.086:.084,.06),strecke(x,y,q,[hx+.004,.49,.006],[hx+.006,.06,-.008],.06,.0485),.006)};
  const hose=(x,y,z)=>{const ax=Math.abs(x);let r=schnitt(rumpfD(HQ,x,y,z),.812-y,.09);r=sanft(r,ei(ax,y,z,[.066,.875,-.062],[.072,.078,.062]),.05);r=Math.max(sanft(r,bein(ax,y,z),.055),y-.932,.052-y);return r+.021*glatt(.862,.915,y)};
  const unten=netzAus(hose,[-.2,.03,-.165],[.2,1.02,.15],wahlS(.0125,.018,.036),(x,y)=>[x>0?4:3,b(y,.95,.81)*b(Math.abs(x),-.004,.03),b(y,.575,.42)]);
  // Arme und Hände
  const f=fem?.9:1.06,handP=(l,x,z)=>[H[0]+d[0]*l-d[1]*x*1,H[1]+d[1]*l+d[0]*x,H[2]+z],haut=(x,y,z)=>{let r=strecke(x,y,z,S,E,.044*f,.0365*f);r=sanft(r,strecke(x,y,z,E,[E[0]+d[0]*.07,E[1]+d[1]*.07,.002],.0355*f,.0368*f),.006);const zq=(z-H[2])*.86+H[2],l=(x-H[0])*d[0]+(y-H[1])*d[1],q0=-(x-H[0])*d[1]+(y-H[1])*d[0],w0=z-H[2],q=q0*.82+w0*.57,w=w0*.82-q0*.57;return sanft(sanft(r,strecke(x,y,zq,[E[0]+d[0]*.07,E[1]+d[1]*.07,.002],H,.0365*f,.0235*f),.008),Math.hypot(Math.max(Math.abs(l-.045)-.033,0),Math.max(Math.abs(q)-.004,0),Math.max(Math.abs(w)-.027,0))-.0105,.018)};
  const hand=(x,y,z)=>{const rx=x-H[0],ry=y-H[1],l=rx*d[0]+ry*d[1],q0=-rx*d[1]+ry*d[0],w0=z-H[2],q=q0*.82+w0*.57,w=w0*.82-q0*.57,bx=(a,m)=>Math.max(Math.abs(a)-m,0);let r=Math.hypot(bx(l-.045,.033),bx(q,.004),bx(w,.027))-.0105;if(s<2){for(let i=0;i<4;i++){const o=.0265-i*.0177,ln=[.036,.042,.039,.03][i],kr=.006+i*.0025;r=sanft(r,Math.min(strecke(l,q,w,[.082,-.001,o],[.082+ln,-kr,o*.96],.0092,.0083),strecke(l,q,w,[.082+ln,-kr,o*.96],[.082+ln*1.72,-kr-.018,o*.9],.0083,.0068)),.006)}r=sanft(r,Math.min(strecke(l,q,w,[.016,-.004,.024],[.052,-.012,.047],.0125,.0105),strecke(l,q,w,[.052,-.012,.047],[.08,-.02,.05],.01,.0078)),.012)}else r=sanft(r,strecke(l,q,w,[.08,0,0],[.14,-.012,0],.02,.014),.02);return sanft(r*1,strecke(l,q,w*.86,[-.04,0,0],[.012,0,0],.0252*f,.0232*f),.018)};
  const wa=(x,y,z)=>{const l=(x-E[0])*d[0]+(y-E[1])*d[1];return[2,1,b(l,-.045,.05)]};
  const A=netzAus((x,y,z)=>Math.max(haut(x,y,z),(x-H[0])*d[0]+(y-H[1])*d[1]-.002,.14-(x-S[0])*d[0]-(y-S[1])*d[1]),[SX-.07,H[1]-.02,-.07],[H[0]+.06,1.44,.07],wahlS(.0085,.013,.032),wa),HD=netzAus((x,y,z)=>Math.max(hand(x,y,z),-((x-H[0])*d[0]+(y-H[1])*d[1])-.012),[H[0]-.065,H[1]-.18,H[2]-.055],[H[0]+.1,H[1]+.035,H[2]+.07],wahlS(.0044,.0062,.022),()=>[2,1,1]);
  const hals=netzAus((x,y,z)=>Math.max(zier(x,y,z),1.34-y,y-1.6,Math.hypot(x,z)-.125),[-.14,1.32,-.13],[.14,1.62,.13],wahlS(.0075,.012,.026),()=>[0,0,0]);
  const Bn=netzAus((x,y,z)=>Math.max(sanft(sanft(strecke(x,y,z,[hx,.85,-.004],[hx+.004,.5,.004],.07,.05),strecke(x,y,z,[hx+.004,.5,.004],[hx+.006,.07,-.01],.046,.032),.02),ei(x,y,z,[hx+.006,.36,-.02],[.043,.11,.045]),.03),y-.7),[hx-.075,.03,-.09],[hx+.085,.73,.09],wahlS(.012,.016,.04),(x,y)=>[4,b(y,.95,.81),b(y,.575,.42)]);
  const hautG=teile([[A],[spiegel(A)],[HD],[spiegel(HD)],[hals,[0,0,0]],[Bn],[spiegel(Bn)]]);
  // Schuhe
  const SL=[],kk=s>1?10:24;for(const k of[-1,1]){const o=(g)=>{g.rotateY(k*.13);g.translate(k*(hx+.006),.052,-.006);SL.push([g,[k>0?4:3,1,1]])};o(loft([[-.03,.044,.118,0,.045],[-.012,.0455,.119,0,.045],[.004,.042,.108,0,.036],[.02,.038,.082,0,.012],[.036,.036,.06,0,-.008],[.056,.037,.05,0,-.014],[.07,.036,.049,0,-.016],[.066,.026,.038,0,-.016]],{n:s>1?14:44,k:kk}))}
  const SO=[];for(const k of[-1,1]){const g=loft([[-.052,0,0,0,.045],[-.052,.045,.12,0,.045],[-.046,.0485,.1245,0,.045],[-.028,.048,.1235,0,.045],[-.024,.043,.117,0,.045]],{n:s>1?8:24,k:kk});g.rotateY(k*.13);g.translate(k*(hx+.006),.052,-.006);SO.push([g,[k>0?4:3,1,1]])}
  return LEIB[K]={oben,unten,haut:hautG,schuh:teile(SL),sohle:teile(SO),kopf:s===0?kopfNetz(fem):s===1?kopfNetz(fem,84,60):kopfNetz(fem,22,18)}}

/* ---------- Materialien der Menschen ---------- */
const LEBEN={ze:{value:0}};
const POSE_VS=`attribute vec3 gl3;
#ifdef USE_INSTANCING
attribute vec4 iPose;attribute vec4 iArt;
#else
uniform vec4 iPose,iArt;
#endif
varying vec4 vArt;
vec3 dreX(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z);}vec3 dreZ(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
void gelenk(inout vec3 p,inout vec3 n){float L=gl3.x;if(L<.5)return;float si=(L>1.5&&L<2.5)||L>3.5?1.:-1.,A=iPose.y,S=sin(iPose.x)*si,C=cos(iPose.x)*si,sitz=min(iPose.z,1.),lenk=max(iPose.z-1.,0.),o,u,z=0.;vec3 J,K;float ruh=(1.-A)*(1.-sitz),sw=fract(iArt.z*7.31+.2)>.5?1.:-1.,vor=si*sw>0.?1.:0.;
 if(L<2.5){J=vec3(si*.157,1.36,-.004);K=vec3(si*.2226,1.096,0.);o=A*.5*S-sitz*.5-lenk*.55;u=-.16-A*(.22-.2*S)-sitz*.75+lenk*.45;z=-si*.135;o+=ruh*(vor>.5?-.09:.05);u-=ruh*(vor>.5?.17:.06);if(si>0.&&iPose.w>.01){float w=min(iPose.w,1.);z=mix(z,.72,w);u=mix(u,-.25,w);o=mix(o,-.12,w);float h=w*w*2.2*gl3.z;p=K+dreZ(p-K,h);n=dreZ(n,h);}}
 else{J=vec3(si*.086,.89,-.004);K=vec3(si*.09,.49,.004);o=-A*.46*S-sitz*1.42;u=A*(.12+.95*max(0.,C))+sitz*1.36+ruh*vor*.24;o-=ruh*vor*.15;z=ruh*si*(.012+.03*vor);}
 float a=u*gl3.z;p=K+dreX(p-K,a);n=dreX(n,a);a=o*gl3.y;p=J+dreZ(dreX(p-J,a),z*gl3.y);n=dreZ(dreX(n,a),z*gl3.y);}
`;
const MENSCH_FS=`varying vec4 vArt;
vec3 beule(vec3 P,vec3 n,float h){vec3 a=dFdx(P),b=dFdy(P),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);return normalize(abs(d)*n-sign(d)*(dFdx(h)*r1+dFdy(h)*r2)+n*1e-12);}
float lin1(float a,float b,float x){return smoothstep(b,a,abs(x));}
`;
function menschVS(s,m){const u=m.userData;Object.assign(s.uniforms,NUTZ,{iPose:u.pose||{value:new T.Vector4(0,0,0,0)},iArt:u.art||{value:new T.Vector4(0,0,0,0)}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+GEB_VS+POSE_VS).replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;vec3 pP=position;gelenk(pP,objectNormal);vArt=iArt;').replace('#include <begin_vertex>','vec3 transformed=pP;').replace('#include <project_vertex>',GEB_VM)}
const HAUTLICHT=`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{float nl=dot(geometry.normal,directionalLights[0].direction);float b=exp(-pow((nl-.06)/.26,2.));reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*vec3(.2,.065,.038)*b;}
#endif`;
// Haut an Armen, Beinen, Hals
function hautShader(s){menschVS(s,this);Object.assign(s.uniforms,{tD:{value:TN.fein}});
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tD;'+GEB_FS+MENSCH_FS).replace('#include <color_fragment>',`#include <color_fragment>
 if(vArt.x<.5&&vO.y<.8&&abs(vO.x)<.2)discard; // Beine nur bei kurzer Hose
 vec4 rA=texture2D(tR,vec2(vO.x+vO.z,vO.y)*3.1),rB=texture2D(tR,vec2(vO.x-vO.z,vO.y)*13.);diffuseColor.rgb*=1.-.3*smoothstep(1.45,1.52,vO.y)*smoothstep(-.03,.03,vO.z);
 diffuseColor.rgb*=mix(vec3(.93,.86,.83),vec3(1.05,1.03,1.02),rA.r)*(.95+.1*rB.g);
 float knie=exp(-pow((vO.y-.505)/.04,2.))*step(0.,vO.z)+exp(-pow((vO.y-1.11)/.028,2.))*step(vO.z,0.);diffuseColor.rgb*=mix(vec3(1.),vec3(.95,.8,.76),.55*knie+.35*smoothstep(.79,.72,vO.y)*step(.2,abs(vO.x)));`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*(.86+.3*rB.r),.3,1.);')
   .replace('#include <normal_fragment_maps>','{vec2 dU=vec2(vO.x+vO.z,vO.y)*7.;vec4 rel=texture2D(tD,dU);normal=relief(-vViewPosition,normal,dU,(rel.xy*2.-1.)*.13);}')
   .replace('#include <lights_fragment_end>',HAUTLICHT)}
// Bartflächen, einmal für den Shader und gleich noch einmal für die Härchen. art: 1 Dreitage, 2 Schnurrbart, 3 Kinnbart, 4 Vollbart
const BART_FS=`float bartM(vec3 p,float art){float ax=abs(p.x),v=smoothstep(-.012,.012,p.z);
 float sn=smoothstep(-.0445,-.0475,p.y+ax*.12)*smoothstep(-.0615,-.0585,p.y+ax*.32)*smoothstep(.033,.027,ax)*smoothstep(.0008,.0022,ax);
 float ki=smoothstep(-.0795,-.083,p.y)*smoothstep(.027,.021,ax)*smoothstep(-.126,-.118,p.y);
 float ri=smoothstep(.0255,.0275,ax)*smoothstep(.036,.0325,ax)*smoothstep(-.050,-.056,p.y)*smoothstep(-.105,-.095,p.y);
 float li=mix(-.057,-.012,smoothstep(.03,.069,ax)),ba=smoothstep(li+.007,li-.009,p.y)*smoothstep(-.128,-.118,p.y);
 float mu=smoothstep(.0305,.026,ax)*smoothstep(-.0805,-.0775,p.y);ba*=1.-mu;
 return v*clamp(art<1.5?max(ba,sn):art<2.5?sn:art<3.5?max(max(ki,sn),ri):max(ba,sn),0.,1.);}\n`;
function bartM(x,y,z,art){const g=(a,b,v)=>{const t=klemm((v-a)/(b-a),0,1);return t*t*(3-2*t)},ax=Math.abs(x),v=g(-.012,.012,z),sn=g(-.0445,-.0475,y+ax*.12)*g(-.0615,-.0585,y+ax*.32)*g(.033,.027,ax)*g(.0008,.0022,ax),ki=g(-.0795,-.083,y)*g(.027,.021,ax)*g(-.126,-.118,y),ri=g(.0255,.0275,ax)*g(.036,.0325,ax)*g(-.05,-.056,y)*g(-.105,-.095,y),li=-.057+.045*g(.03,.069,ax),ba=g(li+.007,li-.009,y)*g(-.128,-.118,y)*(1-g(.0305,.026,ax)*g(-.0805,-.0775,y));return v*(art===2?sn:art===3?Math.max(ki,sn,ri):Math.max(ba,sn))}
// Härchen auf der Gesichtsfläche verteilen, nach unten gekämmt, Schnurrbart zur Seite
function bartHaare(h,geo,art,farbe){if(art<2)return;const P=geo.attributes.position,I=geo.index?geo.index.array:null,n=I?I.length:P.count,D=[],a=V(0,0,0),b=V(0,0,0),c=V(0,0,0),pt=(v,i)=>v.set(P.getX(i)/KS,(P.getY(i)-KY)/KS,(P.getZ(i)-KZ)/KS);let sum=0;
  for(let i=0;i<n;i+=3){const q=I?[I[i],I[i+1],I[i+2]]:[i,i+1,i+2];pt(a,q[0]);pt(b,q[1]);pt(c,q[2]);const y=(a.y+b.y+c.y)/3,z=(a.z+b.z+c.z)/3;if(y>.005||y<-.14||z<-.03)continue;const nn=b.clone().sub(a).cross(c.clone().sub(a)),f=nn.length();if(!f)continue;sum+=f;D.push([sum,a.clone(),b.clone(),c.clone(),nn.divideScalar(f)])}
  if(!D.length)return;const sv=seed;seed=815;const L=[],soll={2:420,3:900,4:2300}[art];for(let k=0;k<60000&&L.length<soll;k++){const w=rnd()*sum;let u=0,o=D.length-1;while(u<o){const m=u+o>>1;D[m][0]<w?u=m+1:o=m}const[,A,B,C,N]=D[u];let r=rnd(),s=rnd();if(r+s>1){r=1-r;s=1-s}const p=A.clone().addScaledVector(B.clone().sub(A),r).addScaledVector(C.clone().sub(A),s);if(bartM(p.x,p.y,p.z,art)<rnd(.25,.9))continue;
    const no=N.clone();if(no.dot(V(p.x,p.y+.02,p.z+.02))<0)no.negate();const si=p.x<0?-1:1,ob=p.y>-.063&&Math.abs(p.x)<.034,kinn=klemm((-.075-p.y)/.03,0,1)*klemm(1-Math.abs(p.x)/.05,0,1),d=(ob?V(si*.95,-.55-Math.abs(p.x)*12,.1):V(si*.12+rnd(-.2,.2),-1,.12+.25*kinn)).addScaledVector(no,.12);d.addScaledVector(no,-d.dot(no)*.75).normalize();
    const l=(ob?.0085:art===4?.0085+.011*kinn:.008+.007*kinn)*rnd(.75,1.2),hh=ob?.0016:.0016+.002*kinn;L.push({p:[p.clone().addScaledVector(no,-.0005),p.clone().addScaledVector(no,hh).addScaledVector(d,l*.4),p.clone().addScaledVector(no,hh*.9).addScaledVector(d,l*.75),p.clone().addScaledVector(no,hh*.3).addScaledVector(d,l)],w:rnd(.0008,.0014),n:3,d:rnd(.72,1),no:()=>no})}
  seed=sv;if(L.length)add(h,straehnen(L),menschMat('haar',farbe))}
// Gesicht: alles je Bildpunkt gerechnet, Augen als echte Kugeln hinter den Lidern
function kopfShader(s){const u=this.userData;menschVS(s,this);Object.assign(s.uniforms,{tD:{value:TN.fein},cHaar:{value:u.haar||new T.Color(0,0,0)},cIris:{value:u.iris||new T.Color(0,0,0)},fem:{value:u.fem?1:0},eigen:{value:u.haar?1:0},bart:{value:u.bart||0},ze:LEBEN.ze});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 aX,aY;').replace('vec3 transformed=pP;','vec3 transformed=pP;{mat3 m=mat3(modelViewMatrix);\n#ifdef USE_INSTANCING\nm=m*mat3(instanceMatrix);\n#endif\naX=normalize(m[0]);aY=normalize(m[1]);}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D tD;uniform vec3 cHaar,cIris;uniform float fem,eigen,ze,bart;varying vec3 aX,aY;`+GEB_FS+MENSCH_FS+BART_FS+`float gA=0.,gL=0.;vec3 gN;`).replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=(vO-vec3(0.,${KY},${KZ}))/${KS};float ax=abs(p.x),si=p.x<0.?-1.:1.;vec3 hf=diffuseColor.rgb;float hell=dot(hf,vec3(.3,.6,.1));
 float aw=atan(p.x,p.z)*.085;vec4 rA=texture2D(tR,vec2(aw,p.y)*4.1),rB=texture2D(tR,vec2(aw,p.y)*17.);
 vec3 c=hf*mix(vec3(.93,.86,.83),vec3(1.05,1.03,1.02),rA.r)*(.95+.1*rB.g);
 float vo=smoothstep(.015,.05,p.z);
 {float sp=smoothstep(.70,.80,texture2D(tR,p.xy*21.).b)*vo*exp(-pow((p.y+.018)/.02,2.))*smoothstep(.07,.03,ax)*smoothstep(.35,.6,hell)*step(.45,fract(hell*91.3+vArt.z*3.1));c*=mix(vec3(1.),vec3(.80,.66,.56),sp*.6);}
 c*=1.-.34*smoothstep(.25,.85,-vON.y)*smoothstep(-.05,-.09,p.y);
 // Durchblutung an Wangen, Nase, Ohren
 float ro=.75*exp(-pow((ax-.043)/.017,2.)-pow((p.y+.024)/.014,2.))+.7*exp(-pow(p.x/.014,2.)-pow((p.y+.034)/.011,2.))+.35*exp(-pow(p.x/.018,2.)-pow((p.y+.097)/.012,2.));ro=ro*vo*(.65+.5*rA.g)+.6*(1.-vo)*smoothstep(.074,.08,ax);
 c*=mix(vec3(1.),vec3(1.0,.82,.78),ro*(fem>.5?.8:.62));
 // Schatten in Augenhöhle und Falten
 c*=1.-vo*(.2*exp(-pow((ax-.018)/.006,2.)-pow((p.y-.004)/.009,2.))+.16*exp(-pow((ax-.03)/.013,2.)-pow((p.y+.0085)/.0032,2.)));
 c*=1.-vo*.16*exp(-pow((ax-.0205-(-.04-p.y)*.45)/.0016,2.)-pow((p.y+.05)/.009,2.));
 // Bartschatten
 float ba=(1.-fem)*vo*smoothstep(-.038,-.052,p.y)*smoothstep(.066,.05,ax);ba=max(ba,(1.-fem)*smoothstep(-.03,-.05,p.y)*smoothstep(-.02,.03,p.z)*.7);c*=mix(vec3(1.),vec3(.7,.71,.74),ba*(.35+.5*texture2D(tR,p.xy*62.).g)*.8);
 // Bart: dunkler Grund unter den Härchen, bei Dreitagebart einzelne Stoppeln
 {float art=eigen>.5?bart:(fem<.5&&fract(vArt.z*5.31)>.62?1.:0.);if(art>.5){float m=bartM(p,art),st=texture2D(tR,vec2(aw,p.y)*96.).g*.6+texture2D(tR,vec2(aw,p.y)*41.+.3).b*.4;vec3 bf=eigen>.5?cHaar*.5:hf*vec3(.2,.15,.12);c=mix(c,mix(hf*.62,bf,.72),m*(art<1.5?smoothstep(.3,.7,st)*.34+.3:.8));}}
 // Nasenlöcher
 c*=1.-.82*vo*exp(-pow((ax-.0068)/.0029,2.)-pow((p.y+.0418)/.0017,2.));
 // Lippen
 {float q=ax/.0243,q2=q*q,ym=-.0665+.0046*q2-.0006*exp(-pow(p.x/.004,2.));float bo=max(0.,1.-q2),up=.0088*pow(bo,.8)*(1.-.17*exp(-pow(p.x/.0032,2.))),lo=(fem>.5?.0112:.0098)*pow(bo,.62),dy=p.y-ym,l=(dy>0.?smoothstep(up+.0006,up-.0009,dy):smoothstep(lo+.0008,lo-.0012,-dy))*vo*step(q,1.);
  float ri=texture2D(tR,vec2(p.x*24.,p.y*2.)).a;vec3 lf=hf*mix(vec3(.88,.55,.53),fem>.5?vec3(.80,.46,.47):vec3(.84,.55,.52),smoothstep(.1,.45,hell));lf*=.84+.3*ri;if(dy>0.)lf*=.86;c=mix(c,lf,l*(fem>.5?.88:.66));gL=l;
  c*=1.-.72*vo*exp(-pow(dy/.00075,2.))*smoothstep(1.05,.85,q);c*=1.-.3*vo*exp(-pow((ax-.0252)/.0022,2.)-pow((dy)/.0026,2.));}
 // Auge
 {float bl=0.,ph=fract(hell*37.7+vArt.z*.37),t=fract(ze*.21+ph);bl=smoothstep(0.,.018,t)*smoothstep(.052,.026,t);
  float ex=ax-${EX},ey=p.y-${EY}-ex*.06,w=ex/.0156,o2=max(0.,1.-w*w),ob=.0056*pow(o2,.58)*(1.+.12*w)*(1.-1.35*bl)-.0008*bl,un=-.0046*pow(o2,.8)*(1.+.12*w);float ds=min(ob-ey,ey-un);float kante=max(fwidth(ey),.00018);float mA=smoothstep(-kante,kante,ds)*step(abs(w),1.)*vo;
  // Lidfalte und Lidrand
  float fa=ey-(.0056*pow(o2,.5)+.0034);c*=1.-vo*.34*exp(-pow(fa/.0009,2.))*smoothstep(1.15,.8,abs(w));c*=1.-vo*.12*smoothstep(0.,.0036,ey-ob)*smoothstep(.0075,.0036,ey-ob)*step(abs(w),1.);
  float wi=fem>.5?.00125:.0008,li=exp(-pow((ey-ob-wi*.5)/wi,2.))*smoothstep(1.16,.95,abs(w));float zick=.6+.6*texture2D(tR,vec2(ex*30.,.3)).g;float hz=smoothstep(.0,.001,ey-ob)*smoothstep((fem>.5?.0042:.0022)*zick*(.55+.6*smoothstep(-.6,1.,w)),.0,ey-ob)*step(.52,texture2D(tR,vec2(ex*52.+ey*18.*si*si,ey*6.)).r)*step(abs(w),1.12);
  c=mix(c,vec3(.018,.012,.01),vo*clamp(li*.92+hz*.55,0.,1.)*(1.-mA*.0));c*=1.-vo*.35*exp(-pow((ey-un+.0004)/.0006,2.))*step(abs(w),1.);
  if(mA>.001){vec3 Vw=normalize(vViewPosition),aZ=cross(aX,aY),v=vec3(dot(Vw,aX),dot(Vw,aY),dot(Vw,aZ)),C=vec3(si*${EX},${EY},${AUGE_Z.toFixed(5)}),q=p-C;float b=dot(q,v),h=b*b-dot(q,q)+${(ERAD*ERAD).toExponential(4)};vec3 n=h>0.?normalize(q+v*(-b+sqrt(h))):normalize(q);
   vec2 bz=vec2(.03*sin(floor(ze*.37+ph*9.)*2.4),.018*sin(floor(ze*.29+ph*5.)*3.1));vec2 g=n.xy-bz-vec2(-si*.012,.085);float r=length(g),an=atan(g.y,g.x);
   vec3 iF=eigen>.5?cIris*.42:mix(vec3(.10,.045,.02),vec3(.16,.13,.07),step(.72,fract(vArt.z*.731)));float fi=texture2D(tR,vec2(an*1.27,r*.45)).g;vec3 ir=iF*(.55+1.1*fi)*(1.25-.5*smoothstep(.2,.5,r));ir=mix(ir,iF*1.7+.02,.45*exp(-pow((r-.23)/.05,2.)));
   vec3 sk=vec3(.62,.57,.53)*(1.-.22*smoothstep(.55,.95,abs(w)));sk=mix(sk,vec3(.55,.24,.2),.6*smoothstep(-.78,-.98,w)+.08*texture2D(tR,n.xy*3.).r);
   vec3 au=mix(ir,sk,smoothstep(.505,.55,r));au*=1.-.6*exp(-pow((r-.515)/.035,2.));au=mix(vec3(.006),au,smoothstep(.165,.195,r));
   au*=mix(.34,1.,smoothstep(.0,.0036,ob-ey))*mix(.7,1.,smoothstep(0.,.0014,ey-un));float gz=smoothstep(.062,.04,length(g-vec2(-.13,.17)));c=mix(c,au+gz*.55,mA);gA=mA;gN=normalize(aX*n.x+aY*n.y+aZ*n.z);gL=max(gL,0.);}}
 // Augenbrauen aus einzelnen Härchen
 {float t=(ax-.0125)/.0385,ym=.0205+.0056*sin(clamp(t,0.,1.)*2.0)-.0042*t*t,di=(p.y-ym),hw=(fem>.5?.0030:.0042)*smoothstep(-.06,.12,t)*(1.-.62*smoothstep(.35,1.,t));float sch=mix(1.1,.28,clamp(t,0.,1.));float ha=texture2D(tR,vec2((ax-di*sch)*34.,di*5.+ax*2.)).g;float m=smoothstep(hw,hw*.35,abs(di))*step(-.06,t)*smoothstep(1.03,.9,t)*vo;m*=smoothstep(.30,.56,ha+.3*smoothstep(hw,0.,abs(di)));vec3 bf=eigen>.5?cHaar*.42:hf*vec3(.12,.085,.065);c=mix(c,bf,m*.88);}
 diffuseColor.rgb=c;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*(.84+.3*rB.r)-.1*ro,.3,1.);roughnessFactor=mix(roughnessFactor,.36,gL*.75);roughnessFactor=mix(roughnessFactor,.07,gA);')
   .replace('#include <normal_fragment_maps>','{vec2 dU=vec2(aw,p.y)*8.;vec4 rel=texture2D(tD,dU);normal=relief(-vViewPosition,normal,dU,(rel.xy*2.-1.)*.2);if(gA>.01)normal=normalize(mix(normal,gN,gA));}')
   .replace('#include <lights_fragment_end>',HAUTLICHT)}
const WEBEN=`vec3 aN=abs(vON);vec2 dU=(aN.y>aN.x&&aN.y>aN.z?vO.xz:aN.x>aN.z?vO.zy:vO.xy)*6.;vec4 rel=texture2D(tD,dU);float we=texture2D(tF,dU).g;`;
// Oberteil: Falten, Säume, Streifen, Latz
function obenShader(s){const u=this.userData;menschVS(s,this);Object.assign(s.uniforms,{tD:{value:TN.stoff},tF:{value:TX.stoff},cStr:{value:u.streif||new T.Color(1,1,1)},cLatz:{value:u.latz||new T.Color(1,1,1)},latz:{value:u.latz?1:0}});
  const L=`float latzM(vec3 p){float a=smoothstep(1.035,1.029,p.y),f=smoothstep(.0,.02,p.z)*smoothstep(1.262,1.257,p.y)*smoothstep(.1,.095,abs(p.x)+max(0.,p.y-1.1)*.12),t=p.z>0.?abs(p.x)-.077-.032*smoothstep(1.25,1.4,p.y):abs(p.x)-.109+smoothstep(1.42,1.05,p.y)*.08;t=smoothstep(.0165,.0125,abs(t))*step(1.03,p.y)*step(abs(p.x),.135);if(p.z>0.)t*=step(1.2,p.y);return max(a,max(f,t));}\n`;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float latz;'+L).replace('gelenk(pP,objectNormal);','pP+=normal*latz*latzM(position)*.0045;gelenk(pP,objectNormal);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tD,tF;uniform vec3 cStr,cLatz;uniform float latz;float gH=0.;'+GEB_FS+MENSCH_FS+L).replace('#include <color_fragment>','#include <color_fragment>\n'+`float eh=length(vec2(vO.x/.086,(vO.z+.002)/.08));if(eh<1.&&vO.y>1.3)discard;`+WEBEN+`
 vec3 c=diffuseColor.rgb;float arm=abs(vO.x)*.2416-vO.y*.9704,aer=arm+1.36*.9704-.157*.2416;
 // Streifen
 if(vArt.y>.5){float pe=.05,sy=abs(vO.x)>.185?abs(vO.x)*.2416-vO.y*.9704+1.3359:1.42-vO.y;float st=smoothstep(.33,.35,abs(fract(sy/pe)-.5)*1.);c=mix(c,cStr,st);}
 // Falten: lange weiche Züge, stärker an Achsel und Bauch
 float f1=texture2D(tR,vec2((vO.x+vO.z)*2.1+vO.y*.9,vO.y*.75)).r,f2=texture2D(tR,vec2((vO.x-vO.z)*2.3-vO.y*1.1,vO.y*.7+.4)).g,f3=texture2D(tR,vec2((vO.x+vO.z*.6)*1.1,vO.y*2.7)).b;
 float zug=1.-abs(2.*f1-1.)*1.4,zu2=1.-abs(2.*f2-1.)*1.4,qu=1.-abs(2.*f3-1.)*1.5;float bauch=smoothstep(1.16,.95,vO.y),achs=exp(-pow((abs(vO.x)-.14)/.06,2.)-pow((vO.y-1.29)/.09,2.));gH=(max(zug,0.)*(.5+.8*achs)+max(zu2,0.)*(.45+.8*achs))*.0042+max(qu,0.)*.0028*bauch+.0022*smoothstep(1.2,1.16,eh)*step(1.3,vO.y);
 c*=.8+.28*clamp(gH*150.,0.,1.);c*=.72+.5*we;c*=.96+.08*f1;
 float lm=latz>.5?latzM(vO):0.;
 // Säume und Bündchen
 float sa=lin1(.0008,.0016,vO.y-.9)*(1.-lm)+(lin1(.0008,.0016,aer-.177))*step(.17,abs(vO.x));c*=1.-.32*sa*(.6+.4*step(.4,fract((vO.x+vO.z)*190.)));
 float kb=step(1.3,vO.y);c*=1.-.45*kb*smoothstep(1.03,1.0,eh);c*=1.-.14*kb*smoothstep(1.2,1.19,eh)*step(.5,fract(atan(vO.x,vO.z+.002)*24.));c*=1.-.35*lin1(.012,.03,eh-1.2)*kb;
 if(lm>.001){vec3 j=cLatz*(.62+.7*we)*(.86+.3*f2)*(.9+.2*step(.5,fract((vO.x+vO.z+vO.y)*330.)));float n=lin1(.0006,.0014,vO.y-1.248)+lin1(.0006,.0014,vO.y-1.012)+(lin1(.0006,.0014,abs(vO.x)-.052)*step(vO.y,1.2)+lin1(.0006,.0014,vO.y-1.2)*step(abs(vO.x),.052)+lin1(.0006,.0014,vO.y-1.105)*step(abs(vO.x),.052))*step(1.1,vO.y)*step(0.,vO.z);j=mix(j,vec3(.55,.36,.13),clamp(n,0.,1.)*.75*step(.3,fract((vO.x+vO.y)*210.)));float kn=smoothstep(.0098,.0086,length(vec2(abs(vO.x)-.077,vO.y-1.236)))*step(0.,vO.z);j=mix(j,vec3(.5,.36,.16),kn);c=mix(c,j,lm);}
 diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*(.85+.25*rel.b),.4,1.);')
   .replace('#include <normal_fragment_maps>','normal=beule(-vViewPosition,normal,gH);normal=relief(-vViewPosition,normal,dU,(rel.xy*2.-1.)*.42);')}
// Hose: Jeans oder Shorts mit Nähten, ausgewaschenen Stellen, Knie- und Saumfalten
function hoseShader(s){const u=this.userData;menschVS(s,this);Object.assign(s.uniforms,{tD:{value:TN.stoff},tF:{value:TX.stoff}});
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tD,tF;float gH=0.;'+GEB_FS+MENSCH_FS).replace('#include <color_fragment>','#include <color_fragment>\nif(vArt.x>.5&&vO.y<.545+.004*sin(vO.x*60.))discard;\n'+WEBEN+`
 vec3 c=diffuseColor.rgb;float ax=abs(vO.x),lx=ax-.09;float f1=texture2D(tR,vec2((vO.x+vO.z)*1.1+vO.y*.9,vO.y*1.9)).r,f2=texture2D(tR,vec2((vO.x-vO.z)*1.2-vO.y*1.1,vO.y*2.1+.3)).g,f3=texture2D(tR,vec2((vO.x+vO.z)*2.,vO.y*.6)).b;
 float k1=smoothstep(.35,1.,1.-abs(2.*f1-1.)),k2=smoothstep(.35,1.,1.-abs(2.*f2-1.)),k3=smoothstep(.2,1.,1.-abs(2.*f3-1.)),kn=exp(-pow((vO.y-.47)/.1,2.))*smoothstep(.03,-.05,vO.z),sm=exp(-pow((vO.y-.1)/.08,2.)),sch=exp(-pow((vO.y-.83)/.06,2.))*smoothstep(.06,.0,abs(lx+.02));gH=(k1+k2)*.0075*(.1+kn*.8+sm*.8+sch*.8)+k3*.0042;
 // ausgewaschen auf Oberschenkel und Knie
 float aus=smoothstep(.02,.07,vO.z)*(smoothstep(.36,.6,vO.y)*smoothstep(.93,.74,vO.y))*smoothstep(.07,.02,abs(lx));c=mix(c,c*1.3+.035,aus*.55);
 c*=.8+.3*clamp(gH*130.,0.,1.);c*=.64+.66*we;c*=.92+.16*step(.5,fract((vO.x+vO.z+vO.y)*300.))*smoothstep(3.,.8,length(vViewPosition));
 // Nähte: Seite, Hosenstall, Taschen, Saum
 float se=lin1(.0008,.002,vO.z+.002)*step(.02,abs(lx));float ta=lin1(.0007,.0016,length(vec2(ax-.15,(vO.y-.962)*.85))-.062)*step(0.,vO.z)*step(vO.y,.965);float st=lin1(.0007,.0016,vO.x-.016)*step(.87,vO.y)*step(0.,vO.z)+lin1(.0007,.0016,vO.y-(vArt.x>.5?.565:.072));
 c*=1.-.4*clamp(se+ta,0.,1.);c=mix(c,c*1.55+.03,clamp(st+ta*.6,0.,1.)*.5*step(.35,fract((vO.x+vO.y+vO.z)*200.)));diffuseColor.rgb=c;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*(.85+.25*rel.b),.4,1.);')
   .replace('#include <normal_fragment_maps>','normal=beule(-vViewPosition,normal,gH);normal=relief(-vViewPosition,normal,dU,(rel.xy*2.-1.)*.4);')}
// Schuhe mit Schnürung
function schuhShader(s){menschVS(s,this);Object.assign(s.uniforms,{tD:{value:TN.stoff},tF:{value:TX.stoff}});
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tD,tF;'+GEB_FS+MENSCH_FS).replace('#include <color_fragment>','#include <color_fragment>\n'+WEBEN+`
 float lx=abs(vO.x)-.092-(vO.z)*.13;vec3 c=diffuseColor.rgb*(.7+.5*we);float zu=smoothstep(.0,.012,vO.z-.02)*smoothstep(.095,.08,vO.z);float se=step(abs(lx),.017)*step(.35,fract(vO.z*78.))*zu*step(.5,vON.y);c=mix(c,vec3(.62,.6,.56),se);c*=1.-.45*lin1(.001,.0022,abs(lx)-.021)*zu;c*=1.-.35*smoothstep(.085,.112,vO.y);c*=1.-.35*lin1(.001,.002,vO.z-.098+lx*lx*9.);diffuseColor.rgb=c;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*(.85+.25*rel.b),.3,1.);').replace('#include <normal_fragment_maps>','normal=relief(-vViewPosition,normal,dU,(rel.xy*2.-1.)*.35);')}
function sohleShader(s){menschVS(s,this);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GEB_FS+MENSCH_FS).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=(.7+.4*texture2D(tR,vO.xz*4.).r)*(vO.y<.012?.45:1.)*(1.-.25*step(.6,fract(vO.y*180.)));')}
// Haar: feine Strähnen je Bildpunkt, ausgefranste Spitzen, Glanz quer zur Haarrichtung
function haarShader(s){Object.assign(s.uniforms,NUTZ);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 hu;varying vec3 vH;').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=hu;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vH;uniform sampler2D tR;float gS;vec3 gT;').replace('#include <color_fragment>',`#include <color_fragment>
 {float karte=step(-.5,vH.z);vec2 q=vec2(vH.x*.24+vH.z*.371,vH.y*.05+vH.z*.113);gS=texture2D(tR,q,-1.5).r;float fe=texture2D(tR,q*vec2(2.7,1.6)+.31,-1.5).g;float al=texture2D(tR,vec2(vH.x*.62+vH.z*.71,vH.y*.035+vH.z*.29),-3.).b;
 float cut=karte*(smoothstep(.45,1.,abs(vH.x*2.-1.))*.62+smoothstep(.62,1.,vH.y)*.72+smoothstep(.09,0.,vH.y)*.8)+(1.-karte)*(smoothstep(.7,1.,vH.y)*1.05+(-1.-vH.z)*.34);if(al<cut)discard;
 diffuseColor.rgb*=(.36+.8*gS)*(.62+.75*fe)*mix(.72,1.08,smoothstep(0.,.5,vH.y));}`)
   .replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing\s*\?\s*1\.0\s*:\s*-\s*1\.0/g,'1.0'))
   .replace('#include <normal_fragment_maps>','{vec3 P=-vViewPosition,a=dFdx(P),b=dFdy(P);vec2 s1=dFdx(vH.xy),t1=dFdy(vH.xy);vec3 q1=cross(b,normal),q0=cross(normal,a),Y=q1*s1.y+q0*t1.y,X=q1*s1.x+q0*t1.x;gT=normalize(Y+vec3(1e-9));normal=normalize(normal+normalize(X+vec3(1e-9))*(gS-.5)*.7);}')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{vec3 L=directionalLights[0].direction,H=normalize(L+geometry.viewDir);float sh=(gS-.5)*.35;vec3 t1=normalize(gT+normal*(sh-.08)),t2=normalize(gT+normal*(sh+.14));float d1=dot(t1,H),d2=dot(t2,H),a1=pow(max(0.,1.-d1*d1),60.),a2=pow(max(0.,1.-d2*d2),16.);float nl=smoothstep(-.25,.5,dot(normal,L));reflectedLight.directSpecular+=directLight.color*nl*(vec3(.022)*a1+material.diffuseColor*.5*a2);}
#endif`)}
const MF={kopf:[kopfShader,.6],haut:[hautShader,.6],oben:[obenShader,.95],unten:[hoseShader,.92],schuh:[schuhShader,.75],sohle:[sohleShader,.7],haar:[haarShader,.62]};
function menschMat(art,farbe,u={}){const[f,r]=MF[art],m=new T.MeshStandardMaterial({color:farbe?col(farbe):new T.Color(1,1,1),roughness:r,envMapIntensity:art==='haar'?.6:.85});if(art==='haar'||art==='oben')m.side=T.DoubleSide;if(art==='haar')m.vertexColors=true;m.userData=u;m.onBeforeCompile=f;return m}

/* ---------- Frisuren ---------- */
function straehnen(L){const P=[],N=[],C=[],U=[],I=[],m=3;let nr=0;for(const l of L){nr++;const cv=new T.CatmullRomCurve3(l.p),n=l.n||6,b0=P.length/3,al=cv.getLength();for(let i=0;i<=n;i++){const t=i/n,p=cv.getPoint(t),tg=cv.getTangent(t),no=(l.no?l.no(p):V(p.x,p.y,p.z).normalize()),s=tg.clone().cross(no).normalize(),q=s.clone().cross(tg).normalize();if(q.dot(no)<0)q.negate();const w=l.w*(1-.35*Math.pow(t,3));for(let j=0;j<m;j++){const x=j-1,v=p.clone().addScaledVector(s,x*w).addScaledVector(q,-(x*x)*w*(l.fl||.38));P.push(v.x,v.y,v.z);const nn=q.clone().multiplyScalar(.45).addScaledVector(no,.75).addScaledVector(s,x*.3).normalize();N.push(nn.x,nn.y,nn.z);const d=l.d;C.push(d,d,d);U.push(j/2,t,nr%97)}}for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=b0+i*m+j,b=a+m;I.push(a,a+1,b,b,a+1,b+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('hu',new T.Float32BufferAttribute(U,3));g.setIndex(I);return g}
// Haaransatz: größter Winkel vom Scheitel je Blickrichtung (0 = vorn, PI = hinten)
const ansatz=az=>{const a=Math.abs(Math.atan2(Math.sin(az),Math.cos(az)));return .97+.05*Math.cos(a*3)*glatt(1,.2,a)+.5*glatt(.72,1.2,a)+.5*glatt(1.75,2.5,a)};
// Haarkappe in mehreren Schalen: hu.z = -1 dicht, kleiner = lichter
function kappe(k0,schalen=1,n=16,m=64,lang=0){const P=[],I=[],C=[],U=[];for(let s=0;s<schalen;s++){const o=P.length/3;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const az=j/m*PI*2,a=Math.abs(Math.atan2(Math.sin(az),Math.cos(az))),t=i/n,hin=glatt(1.12,1.75,a),k=k0+s*.028*glatt(1.02,.55,t);let p;if(lang&&t>.6){const e=KO(ansatz(az)*.96,az,k+.03),u=(t-.6)/.4;p=hin>0?V(e.x*(1+.12*Math.sin(u*2.6)),e.y-u*lang*hin*(1+.06*Math.sin(j*1.7)),e.z*(1-.1*u)-.012*u):KO(ansatz(az)*(.96+.05*u),az,k)}else p=KO(ansatz(az)*(lang?t/.6*.96:t*1.02),az,k+(lang?.03*glatt(0,.6,t):0));P.push(p.x,p.y,p.z);const d=.96+.05*Math.sin(j*2.3+s);C.push(d,d,d);U.push(j/m*(m>40?15:11),t*(lang&&hin<=0?1:lang?.97:1),-1-s*.55)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=o+i*(m+1)+j,b=a+m+1;I.push(a,b,a+1,b,b+1,a+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('hu',new T.Float32BufferAttribute(U,3));g.setIndex(I);g.computeVertexNormals();return g}
// Alle Strähnen einer Frisur; dichte < 1 sät dünner und dafür breiter
function straehnenListe(st,dichte=1){const L=[],W=Math.pow(dichte,-.6),D=()=>rnd(.88,1.08),nk=(v)=>V(v.x/.08,v.y/.118,v.z/.098).normalize(),auf=(v,k)=>KO(Math.acos(klemm(v.y,-1,1)),Math.atan2(v.x,v.z),k);
  if(st==='lang'){const zuL=(q,k,schicht)=>{const u=rnd(),vorn=q%5<3,th0=.03+.9*u,a0=vorn?.012:1.5+rnd(1.5),a1=vorn?1.16+(1-u)*.8:1.7+rnd(1.4),sch=1.03+schicht*rnd(.03,.075),p=[];for(let i=0;i<=6;i++){const t=i/6;p.push(KO(th0+(1.5-th0)*Math.pow(t,1.05),(a0+(a1-a0)*Math.pow(t,.6))*k,1.01+(sch-1)*Math.sin(Math.min(1,t*1.5)*PI/2)))}const e=p[6],le=rnd(.16,.225),f=rnd(6),wl=rnd(.002,.006);for(let i=1;i<=5;i++){const t=i/5;p.push(V(e.x*(1+.1*Math.sin(t*2.8))+Math.sin(t*7+f)*wl,e.y-le*t,e.z*(1-.1*t)-.01*t+Math.cos(t*6+f)*wl+(a1<1.45?.012*t:0)))}L.push({p,w:rnd(.009,.015)*W,n:14,d:D(),no:v=>V(v.x,Math.max(0,v.y),v.z).normalize()})};for(let q=0;q<420*dichte;q++)zuL(q,q%2?1:-1,q%3/2)}
  if(st==='kurz')for(let q=0;q<2100*dichte;q++){const az=rnd(PI*2),a=Math.abs(Math.atan2(Math.sin(az),Math.cos(az))),th=ansatz(az)*Math.sqrt(rnd(0,1)),oben=glatt(1.12,.5,th),p0=KO(th,az,1.0),nn=nk(p0);const d=V(rnd(-.12,.12),-1,-.45).lerp(V(.55+rnd(-.3,.3),.15,.65+rnd(-.3,.3)),glatt(.05,.7,oben));if(a<.9)d.add(V(.5,0,.25).multiplyScalar(1-oben));d.addScaledVector(nn,-d.dot(nn)).normalize();const l=.024+oben*rnd(.014,.03),hh=.004+oben*rnd(.005,.016),dd=rnd(.86,1.1);L.push({p:[p0,p0.clone().addScaledVector(nn,hh*.8).addScaledVector(d,l*.35),p0.clone().addScaledVector(nn,hh).addScaledVector(d,l*.8),p0.clone().addScaledVector(nn,hh*.65).addScaledVector(d,l*1.25)],w:rnd(.0026,.0048)*W,n:4,d:dd})}
  if(st==='dutt'||st==='zopf'){const zi=st==='dutt'?V(0,.1,-.07):V(0,.05,-.106),zn=nk(zi);for(let q=0;q<340*dichte;q++){const az=rnd(PI*2),A=nk(KO(ansatz(az)*rnd(.8,1.0),az,1)),p=[],k=rnd(1.012,1.05);for(let i=0;i<=7;i++){const t=i/7;p.push(auf(A.clone().lerp(zn,t).normalize(),1.013+(k-1.0)*Math.sin(t*PI*.7)))}L.push({p,w:rnd(.008,.013)*W,n:9,d:D(),fl:.1})}
    if(st==='dutt')for(let q=0;q<150*dichte;q++){const c=zi.clone().multiplyScalar(1.27),a=rnd(6),r=rnd(.026,.037),e=zuf(),f=e.clone().cross(zuf()).normalize(),p=[];for(let i=0;i<6;i++){const t=a+i*.45;p.push(c.clone().addScaledVector(e,Math.cos(t)*r).addScaledVector(f,Math.sin(t)*r))}L.push({p,w:rnd(.006,.01),n:7,d:D(),no:v=>v.clone().sub(c).normalize()})}
    else{for(let q=0;q<130*dichte;q++){const a=rnd(6),r=rnd(.024),x=Math.cos(a)*r,y=Math.sin(a)*r,l=rnd(.19,.28),f=rnd(6);L.push({p:[V(x*.35,.05+y*.4,-.106),V(x*.9,.056+y,-.14),V(x*1.3,.015+y,-.162-y*.3),V(x*1.4+.004*Math.sin(f),-.065,-.158+y),V(x+.008*Math.sin(f+1),-l+.02,-.14+y*.6)],w:rnd(.006,.01),n:10,d:D(),no:v=>V(v.x,.1,v.z+.14).normalize()})}}}
  if(st==='locken')for(let q=0;q<900*dichte;q++){const az=rnd(PI*2),th=ansatz(az)*1.03*Math.sqrt(rnd()),k=rnd(1.02,1.3),c=KO(th,az,k),nn=nk(c),e=zuf(),f=e.clone().cross(nn).normalize(),r=rnd(.008,.0135),p=[],a=rnd(6),zg=rnd(.0025,.005);for(let i=0;i<8;i++){const t=a+i*.95;p.push(c.clone().addScaledVector(nn.clone().cross(f),Math.cos(t)*r).addScaledVector(f,Math.sin(t)*r).add(V(0,-(i-4)*zg,0)))}L.push({p,w:rnd(.002,.0036)*W,n:9,d:D()*(.55+.5*(k-1)/.3)})}
  return L}
function haare(h,o){const sv=seed;seed=4711;const hm=menschMat('haar',o.hair),st=o.style;
  const kp=kappe(1.004,1,16,72),ku=kp.attributes.hu;for(let i=0;i<ku.count;i++)ku.setY(i,ku.getY(i)*.82);add(h,kp,hm);
  if(st==='zopf')add(h,new T.TorusGeometry(.015,.005,10,24),mt('#3a3230',.8),0,.05,-.113,.3);
  add(h,straehnen(straehnenListe(st)),hm);
  if(o.accent&&st==='lang'){const p=[];for(let i=0;i<=24;i++){const a=-1.4+i/24*2.8;p.push(KO(.32,0,1).set(Math.sin(a)*.0862,Math.cos(a)*.1235,.022-.012*Math.cos(a)))}const g=new T.TubeGeometry(new T.CatmullRomCurve3(p),48,.0042,10);add(h,g,mt('#a8823e',.5))}
  seed=sv}
// Frisuren der Gäste: wenige Schalen statt einzelner Strähnen
function frisurGast(art,s){const nah=s===1,sv=seed;seed=99;let g;if(nah){const k=kappe(1.004,1,12,48),u=k.attributes.hu;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)*.82);g=k}else if(art==='lang')g=kappe(1.012,nah?3:1,nah?20:9,nah?64:22,.17);else if(art==='kurz')g=kappe(1.012,nah?4:2,nah?14:7,nah?64:22);else g=kappe(1.006,nah?2:1,nah?14:7,nah?64:22);
  const L=[g];if(nah)L.push(straehnen(straehnenListe(art==='glatt'?'locken':art,{lang:.42,kurz:.36,dutt:.45,glatt:.36}[art])));else if(art==='dutt'){const c=V(0,.128,-.082),b=new T.SphereGeometry(.036,nah?20:8,nah?14:6);const p=b.attributes.position,k=p.count,C=new Float32Array(k*3).fill(.95),U=new Float32Array(k*3);for(let i=0;i<k;i++)U.set([b.attributes.uv.getX(i)*6,b.attributes.uv.getY(i)*.8,-1],i*3);b.setAttribute('color',new T.BufferAttribute(C,3));b.setAttribute('hu',new T.BufferAttribute(U,3));b.translate(c.x,c.y,c.z);L.push(b)}
  let n=0,m=0;for(const q of L){n+=q.attributes.position.count;m+=q.index.count}const aus=new T.BufferGeometry(),I=[];for(const a of['position','normal','color','hu']){const F=new Float32Array(n*3);let o=0;for(const q of L){F.set(q.attributes[a].array,o);o+=q.attributes[a].array.length}aus.setAttribute(a,new T.BufferAttribute(F,3))}let o=0;for(const q of L){for(const v of q.index.array)I.push(v+o);o+=q.attributes.position.count}aus.setIndex(I);aus.scale(KS,KS,KS);aus.translate(0,KY,KZ);seed=sv;return aus}
// Personal: Arbeitskleidung, Werkzeug und Einsatzorte je Beruf
const DIENST={reinigung:{oben:'#5f9ea6',unten:'#39434d',ding:'besen',orte:null},gaertner:{oben:'#55733f',unten:'#5d5340',ding:'kanne',hut:1,orte:['blumen','palme','baum','brunnen']},rezeption:{oben:'#26364d',unten:'#22272e',fest:1,wink:1,orte:['hotel','anlage','haus','huette']},koch:{oben:'#efede6',unten:'#2b2d31',ding:'haube',fest:1,orte:['restaurant','bar','eis']},rettung:{oben:'#c23a2c',unten:'#b8352a',kurz:1,ding:'boje',orte:['rettung','pool','liege','tauchen']},animation:{oben:'#e39a2d',unten:'#e8e2d2',kurz:1,ding:'schlaeger',orte:['tennis','minigolf','spielplatz','pool','riesenrad']},technik:{oben:'#38506e',unten:'#38506e',ding:'kiste',helm:1,orte:['windrad','solar','akku','diesel','wasserwerk','recycling']},leitung:{oben:'#dfe3e6',unten:'#2c3442',ding:'mappe',orte:null}};
const TEAMNAMEN=['Karim','Rosa','Anton','Leyla','Piet','Greta','Marco','Aylin','Henry','Svea','Tarek','Jule','Finn','Carla','Davide','Noemi','Kurt','Amara','Lasse','Pia','Elias','Dunja','Ole','Vera','Samir','Thea','Ivo','Mona','Bela','Zoe','Nils','Rania','Joost','Hanna','Arne','Selma'];
const _pa={};function personalArt(r,j){const k=r+j;if(_pa[k])return _pa[k];let n=j;for(const q in REGELN.PERSONAL){if(q===r)break;n+=REGELN.PERSONAL[q].max}const A=gastArt(200+n),D=DIENST[r];return _pa[k]={...A,k,r,n,name:TEAMNAMEN[n],streif:0,kurz:D.kurz||0,hut:!!D.hut,f:{...A.f,oben:col(D.oben),unten:col(D.unten),schuh:col('#2f2d2c'),hut:col('#cdbb95')}}}
function werkzeuge(){const teil=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const f=col(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([f.r,f.g,f.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return[g,new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z)]},Zy=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),K=(a,b,c)=>new T.BoxGeometry(a,b,c),Ri=(r,d,w=PI*2)=>new T.TorusGeometry(r,d,8,24,w),f=l=>verschmelzen(l,true);
  const kopf=l=>{const g=f(l);g.rotateX(-.1);g.translate(0,1.69,-.008);return g};
  return{besen:f([teil(Zy(.012,.012,1.3),'#a9804f',0,.03),teil(K(.3,.05,.055),'#8a2f28',0,-.63),teil(K(.29,.1,.04),'#c9ad6a',0,-.69)]),
   kanne:f([teil(Zy(.085,.1,.19,20),'#3f7d5b',0,-.19),teil(Zy(.012,.02,.26),'#3f7d5b',0,-.17,.17,.95),teil(Zy(.035,.014,.03),'#3f7d5b',0,-.09,.285,.95),teil(Ri(.085,.011,PI),'#356b4e',0,-.09,0,0,PI/2)]),
   boje:f([teil(new T.SphereGeometry(.075,18,12).scale(1,3.2,.75),'#d8402c',0,-.27),teil(Zy(.077,.077,.03,18).scale(1,1,.77),'#f1ede2',0,-.27),teil(Ri(.035,.009),'#26282b',0,-.02)]),
   schlaeger:f([teil(Zy(.014,.014,.2),'#33302e',0,-.02),teil(Ri(.125,.011).scale(1,1.2,1),'#d9dfe2',0,-.31),teil(new T.PlaneGeometry(.21,.26,1,1),'#cfd3c8',0,-.31,.001),teil(new T.PlaneGeometry(.21,.26,1,1),'#cfd3c8',0,-.31,-.001,0,PI)]),
   kiste:f([teil(K(.17,.15,.36),'#a83227',0,-.16),teil(K(.175,.02,.365),'#d9d4c8',0,-.1),teil(Ri(.07,.01,PI),'#26282b',0,-.075,0,0,PI/2)]),
   mappe:f([teil(K(.06,.25,.35),'#5b3a26',0,-.18),teil(K(.065,.02,.355),'#c2a35c',0,-.12),teil(Ri(.045,.009,PI),'#3a2519',0,-.05,0,0,PI/2)]),
   haube:kopf([teil(Zy(.113,.108,.085,28).scale(1,1,1.14),'#f4f2ec',0,.02),teil(new T.SphereGeometry(.142,26,14).scale(1,.62,1.1),'#f7f5f0',0,.115)]),
   helm:kopf([teil(new T.SphereGeometry(.128,28,14,0,PI*2,0,PI/2).scale(1,.95,1.16),'#e2ab22',0,-.012),teil(Zy(.142,.146,.012,30).scale(1,1,1.16),'#e2ab22',0,-.012,.014),teil(K(.026,.016,.13),'#c9951a',0,.106)])}}
// Wo ist die rechte Hand? Gleiche Rechnung wie gelenk() im Shader
const _hm=[0,1,2,3].map(()=>new T.Matrix4());function handOrt(v,ph,A,saat){const si=-1,S=Math.sin(ph)*si,r=1-A,sw=(saat*7.31+.2)%1>.5?1:-1,vor=si*sw>0,o=A*.5*S+r*(vor?-.09:.05),u=-.16-A*(.22-.2*S)-r*(vor?.17:.06),z=.135;v.set(-.0865,-.36,0).applyMatrix4(_hm[0].makeRotationX(u));v.x-=.0656;v.y-=.264;v.applyMatrix4(_hm[1].makeRotationX(o)).applyMatrix4(_hm[2].makeRotationZ(z));v.x-=.157;v.y+=1.36;return v}
const _ga=[];function gastArt(i){if(_ga[i])return _ga[i];const h=k=>{let v=(i*374761393+k*668265263+77)|0;v=Math.imul(v^(v>>>13),1274126177);return((v^(v>>>16))>>>0)/4294967296},w=(l,k)=>l[Math.floor(h(k)*l.length)],fem=i%2;
  // Haarfarben passend zum Hautton
  const z=(i*7+3)%6,haut=col(FARBE.haut[z]),haar=col(z>3?['#2a1c15','#3a271c'][i%2]:w([0,1,2,3,0,4,1].map(q=>FARBE.haar[q]),7));
  return _ga[i]={fem,gr:(fem?.92:.985)+h(1)*.07,kurz:h(2)<.45?1:0,streif:h(3)<.25?1:0,saat:h(4),hut:h(5)<.27,frisur:h(6)<.4?1:0,f:{haut,kopf:haut,haar,haar2:haar,sohle:new T.Color(1,1,1),oben:col(w(['#8f4a3e','#3c566c','#b39a62','#4e6b5e','#cfc8b8','#6a5266','#3b444c','#a9797f','#dedad0','#7f8a91'],8)),unten:col(w(['#9c8d70','#343c47','#4a5f78','#b8b09f','#64503f','#2d3a4d'],9)),schuh:col(w(['#d8d3c6','#3a3230','#6b4a35','#4a5563'],10)),hut:col(w(['#d9c48f','#cdbb95','#bfa676'],11))}}}
function avatar(p,o,x=0,z=0,ry=0,s=1,y=0){const g=grp(p,x,y,z,ry,s*.95),fem=!!o.fem,B=leib(fem,0),pose={value:new T.Vector4(0,0,0,0)},art={value:new T.Vector4(0,o.stripe?1:0,.5,0)},u={pose,art},M=(a,c,e)=>menschMat(a,c,{...u,...e});
  add(g,B.haut,M('haut',o.skin));add(g,B.oben,M('oben',o.top,{streif:o.stripe?col(o.stripe):null,latz:o.bib?col(o.bib):null}));add(g,B.unten,M('unten',o.legs));add(g,B.schuh,M('schuh',o.shoes));add(g,B.sohle,M('sohle','#d9d4c8'));
  add(g,B.kopf,M('kopf',o.skin,{fem,bart:o.bart||0,haar:col(o.hair),iris:col(o.auge||'#6b4a2c')}));
  const h=grp(g,0,KY,KZ,0,KS);haare(h,o);bartHaare(h,B.kopf,o.bart||0,o.hair);g.userData.pose=pose.value;g.traverse(q=>{if(q.isMesh)q.castShadow=false});return g}

const FRISUR=['lang','kurz','dutt','zopf','locken'];
const FARBE={haar:['#4a3021','#7a4a2c','#a5633a','#cfa968','#c9c9cc','#a8506c','#4a6f96','#6b5590'],haut:['#f4d0b8','#efaf96','#dc9a7c','#b97b57','#8a5a3c','#5a3826'],auge:['#7a4f2a','#6f8a4a','#4f83a8','#5a5f66'],stoff:['#dcd5c6','#4a6b5e','#8d4439','#46617f','#b5924f','#5d5175','#a97a85','#343c46']};
const VORGABE={style:0,hair:1,skin:1,auge:1,fem:1,top:0,streifen:1,latz:1,legs:3,shoes:4,reif:1,bart:0};
// So startet ein Mann: kurze Haare, schlichte Kleidung, Dreitagebart
const VORGABE_MANN={fem:0,style:1,top:3,streifen:0,latz:0,legs:7,shoes:4,reif:0,bart:1};
const wahl=(l,i)=>l[Math.min(l.length-1,Math.max(0,i|0))];
// Aus der gespeicherten Auswahl (nur Zahlen) eine Figur bauen
function figurBauen(p,f){f={...VORGABE,...(f||{})};const legs=wahl(FARBE.stoff,f.legs);const g=avatar(p,{fem:f.fem?1:0,bart:f.fem?0:wahl([0,1,2,3,4],f.bart),style:wahl(FRISUR,f.style),hair:wahl(FARBE.haar,f.hair),skin:wahl(FARBE.haut,f.skin),auge:wahl(FARBE.auge,f.auge),top:wahl(FARBE.stoff,f.top),stripe:f.streifen?(f.top===2?'#dcd5c6':'#8d4439'):null,bib:f.latz?legs:null,legs,shoes:wahl(FARBE.stoff,f.shoes),accent:f.reif?'#cfa650':null,armL:[0,.12],armR:[0,.12]});g.traverse(o=>{if(o.isMesh)o.frustumCulled=false});return g}
