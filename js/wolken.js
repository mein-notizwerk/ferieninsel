// Himmel: Lufthülle (Rayleigh, Mie, Ozon) und Wolken als echtes Volumen, Strahl für Strahl durchwandert.
// Das Himmelsbild entsteht streifenweise im Hintergrund (halbkugelig abgelegt) und wird weich überblendet,
// daraus leben auch Spiegelungen, Dunst und Umgebungslicht.
const HIM_GL=`
uniform sampler2D s0,s1;uniform float sm,neb;
vec4 himmel(vec3 d){d.y=max(d.y,0.);vec2 p=d.xz/(abs(d.x)+d.y+abs(d.z));vec2 u=vec2(p.x+p.y,p.x-p.y)*.4985+.5;vec4 c=mix(texture2D(s0,u),texture2D(s1,u),sm);return vec4(c.rgb*c.rgb*4.,c.a);}
vec4 dunst(vec3 v,float r,float y){vec3 a=vec3(v.x,max(v.y,0.)+.035,v.z);vec3 c=himmel(normalize(a)).rgb*.5+.25*(himmel(normalize(a+vec3(a.z,.07,-a.x)*.25)).rgb+himmel(normalize(a+vec3(-a.z,.07,a.x)*.25)).rgb);float q=r/(1900.-1250.*neb);return vec4(c,1.-exp(-r*.00038*(1.+5.*neb)-q*q));}
`;
// Gleiche Bildstimmung wie alle Materialien (ACES plus etwas Kontrast), Ergebnis linear
const TON_GL=`
vec3 bildton(vec3 c){vec3 q=clamp(toneMapping(c),0.,1.);q=mix(q,q*q*(3.-2.*q),.16);return max(mix(vec3(dot(q,vec3(.2126,.7152,.0722))),q,1.04),0.);}
`;
const LUFT_GL=`
const float RE=6360e3;const vec3 BR=vec3(5.8e-6,13.5e-6,33.1e-6),OZ=vec3(.65e-6,1.88e-6,.085e-6);
float weglang(float mu){mu=max(mu,-.02);return 1./(mu+.15*pow(93.885-degrees(acos(mu)),-1.253));}
vec3 luft(vec3 d,vec3 S,float mie,out vec3 T1){float mu=dot(d,S),H=8000.,HM=1300.;float b=(RE+60.)*d.y,R1=RE+60e3,tm=-b+sqrt(b*b+R1*R1-(RE+60.)*(RE+60.));float pr=.0597*(1.+mu*mu),g=.78,pm=.1194*(1.-g*g)*(1.+mu*mu)/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
 vec3 L=vec3(0.),od=vec3(0.),M=vec3(0.);float t0=0.;for(int i=0;i<18;i++){float a=(float(i)+1.)/18.,t1=tm*a*a*a,dt=t1-t0,t=(t0+t1)*.5;t0=t1;vec3 p=vec3(0.,RE+60.,0.)+d*t;float h=length(p)-RE,rr=exp(-h/H)*dt,rm=exp(-h/HM)*dt,ro=max(0.,1.-abs(h-25e3)/15e3)*dt;vec3 e=BR*rr+mie*1.1*rm+OZ*ro;od+=e;vec3 up=p/length(p);float ls=weglang(dot(up,S));vec3 os=BR*H*exp(-h/H)*ls+mie*1.1*HM*exp(-h/HM)*ls+OZ*15e3*ls;vec3 tr=exp(-od-os);L+=(BR*rr*pr+mie*rm*pm)*tr;M+=(BR*rr+mie*rm)*exp(-od)*exp(-os*.5);}
 T1=exp(-od);return L*19.+M*vec3(.42,.5,.62);}
`;
const Himmel={uni:{s0:{value:null},s1:{value:null},sm:{value:1},neb:{value:0}},K:72,nr:0,fertig:0,an:false,
 // Kachelbare 3D-Wolkenstruktur: R = bauschige Grundform, G = feine Zerfaserung
 rausch3(){const W=64,D=new Uint8Array(W*W*W*2);let s=99;const z=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const worley=n=>{const p=new Float32Array(n*n*n*3);for(let i=0;i<p.length;i++)p[i]=z();const o=new Float32Array(W*W*W),q=n/W;let k=0;for(let c=0;c<W;c++)for(let b=0;b<W;b++)for(let a=0;a<W;a++){const x=a*q,y=b*q,w=c*q,X=x|0,Y=y|0,Z0=w|0;let m=9;for(let l=-1;l<2;l++){const zc=(Z0+l+n)%n*n*n,ez=Z0+l-w;for(let j=-1;j<2;j++){const yc=zc+(Y+j+n)%n*n,ey=Y+j-y;for(let i=-1;i<2;i++){const e=(yc+(X+i+n)%n)*3,dx=X+i+p[e]-x,dy=ey+p[e+1],dz=ez+p[e+2],d=dx*dx+dy*dy+dz*dz;if(d<m)m=d}}}o[k++]=1-Math.min(1,Math.sqrt(m))}return o};
  const wert=n=>{const p=new Float32Array(n*n*n);for(let i=0;i<p.length;i++)p[i]=z();const o=new Float32Array(W*W*W),q=n/W,f=t=>t*t*(3-2*t);let k=0;for(let c=0;c<W;c++)for(let b=0;b<W;b++)for(let a=0;a<W;a++){const x=a*q,y=b*q,w=c*q,X=x|0,Y=y|0,Z0=w|0,u=f(x-X),v=f(y-Y),h=f(w-Z0),X1=(X+1)%n,Y1=(Y+1)%n,Z1=(Z0+1)%n,g=(i,j,l)=>p[(l*n+j)*n+i];const e=l=>(g(X,Y,l)*(1-u)+g(X1,Y,l)*u)*(1-v)+(g(X,Y1,l)*(1-u)+g(X1,Y1,l)*u)*v;o[k++]=e(Z0)*(1-h)+e(Z1)*h}return o};
  const a=worley(3),b=worley(6),c=worley(10),e=worley(13),f=wert(4),g=wert(8),h=wert(13);for(let i=0;i<W*W*W;i++){const pe=f[i]*.55+g[i]*.3+h[i]*.15,wo=a[i]*.6+b[i]*.28+c[i]*.12,m=(pe-(wo*.9-.9))/(1.9-wo*.9);D[i*2]=klemm((m-.28)*1.75*255,0,255);D[i*2+1]=klemm((b[i]*.3+c[i]*.45+e[i]*.35-.2)*1.35*255,0,255)}
  const A=new Uint8Array(W*W*W*4);for(let i=0;i<W*W*W;i++){A[i*4]=D[i*2];A[i*4+1]=D[i*2+1];A[i*4+3]=255}const t=new T.DataTexture3D(A,W,W,W);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t},
 bereit(R){if(this.mat||!R.capabilities.isWebGL2)return;Optik.bereit(R);const W=this.W=Math.max(screen.width,screen.height)>1000?1024:896,n=()=>new T.WebGLRenderTarget(W,W,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,depthBuffer:false,stencilBuffer:false});this.z=[n(),n(),n()];
  this.mat=new T.ShaderMaterial({toneMapped:false,depthTest:false,depthWrite:false,uniforms:{t3:{value:this.rausch3()},tR:{value:RAUSCHBILD},S:{value:SONNE},wo:{value:0},ze:{value:0},du:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;precision highp sampler3D;varying vec2 u;uniform sampler3D t3;uniform sampler2D tR;uniform vec3 S;uniform float wo,ze,du;${LUFT_GL}
const float U0=1350.,O0=3700.;
float deck(vec2 p){p+=ze*vec2(7.,-4.5);float a=textureLod(tR,p/41000.,0.).r,b=textureLod(tR,p/13500.+.37,0.).g;return clamp(a*.62+b*.38,0.,1.);}
float dicht(vec3 p,float h,float fein){float c=deck(p.xz);c=smoothstep(.60-.52*wo,.80-.34*wo,c);if(c<.01)return 0.;vec3 q=p+vec3(ze*9.,0.,-ze*6.);float pr=smoothstep(0.,.09,h)*smoothstep(1.,.22+.5*wo,h);float n=textureLod(t3,q/4700.,0.).r*.8+textureLod(t3,q.zxy/1900.,0.).r*.2;float d=clamp((n*pr-(1.-c*.92))/(c*.92+.001),0.,1.);if(d<=0.)return 0.;
 if(fein>.5){float e=textureLod(t3,q/1900.+vec3(0.,ze*.0016,0.),0.).g*.58+textureLod(t3,q.yzx/620.,0.).g*.42;e=mix(e,1.-e,smoothstep(.25,.0,h)*.7);d=clamp((d-e*.62*(1.-d*.55))/(1.-.62*e),0.,1.);d=min(d*1.7,1.);}return d*mix(.75,1.15,h);}
void main(){vec2 a=(u-.5)/.4985*.5*2.;vec3 d=vec3((a.x+a.y)*.5,0.,(a.x-a.y)*.5);d.y=1.-abs(d.x)-abs(d.z);d.y=max(d.y,.0012);d=normalize(d);vec3 T1;vec3 c=luft(d,S,1.7e-6*(1.+6.*wo),T1);
 // dünne hohe Schleier
 {float t=(-RE*d.y+sqrt(RE*d.y*RE*d.y+2.*RE*8600.));vec2 p=(d.xz*t+ze*vec2(16.,-6.))/31000.;float k=texture(tR,vec2(p.x*.55+texture(tR,p*1.7).a*.16,p.y*1.5)).b*.65+texture(tR,p*vec2(2.1,5.)).a*.35;k=smoothstep(.50,.92,k)*.5*(1.-wo);c=mix(c,vec3(1.35,1.28,1.2)*.95,k*exp(-t*1.8e-5)*.8);}
 float mu=dot(d,S);vec3 sl=exp(-(BR*8000.+6e-6*1300.+OZ*15e3)*weglang(S.y))*vec3(1.,.97,.93);
 float ph=mix(.0796*(1.-.5625)/pow(1.5625-1.5*mu,1.5),.0796*(1.-.04)/pow(1.04+.4*mu,1.5),.42)*12.566;
 float B=RE*d.y,ta=-B+sqrt(B*B+2.*RE*U0),tb=-B+sqrt(B*B+2.*RE*O0);tb=min(tb,ta+17000.);float gr=(tb-ta)/54.,fe=max(gr/7.,ta*.0016),t=ta,tf=ta,tr=1.,zt=0.,zw=0.;vec3 L=vec3(0.);int leer=9;
 vec3 amb=mix(vec3(.30,.42,.62),vec3(.44,.47,.52),wo)*mix(1.,.42,wo);
 // große Schritte durch freie Luft; trifft der Strahl eine Wolke, geht es einen Schritt zurück und fein weiter
 if(ta<90000.)for(int i=0;i<230;i++){if(t>tb||tr<.02)break;vec3 p=d*t;float h=(length(p+vec3(0.,RE,0.))-RE-U0)/(O0-U0);bool grob=leer>8;float q=dicht(p,h,grob?0.:1.);
  if(grob){if(q>0.){leer=0;t=max(tf,t-gr);}else t+=gr;continue;}
  if(q>.003){leer=0;float ls=0.,sd=60.;vec3 l=p;for(int k=0;k<5;k++){l+=S*sd;ls+=dicht(l,(length(l+vec3(0.,RE,0.))-RE-U0)/(O0-U0),step(float(k),1.5))*sd;sd*=1.8;}
   float e=.0085*ls;float li=exp(-e)*.72+exp(-e*.25)*.28;float pu=1.-.5*exp(-(q*fe*.01+ls*.012));vec3 k=sl*ph*li*pu*3.3*mix(1.,.34,wo)+amb*(.42+.75*clamp(h,0.,1.))*.72;float ab=exp(-q*fe*.011);L+=k*tr*(1.-ab);zt+=t*tr*(1.-ab);zw+=tr*(1.-ab);tr*=ab;}else leer++;t+=fe;tf=t;}
 float w=1.-tr;if(w>.001){float q=zt/max(zw,1e-4);vec3 dn=exp(-vec3(.9,1.15,1.6)*1.9e-5*q);L=L*dn+c*w*(1.-dn);}c=c*tr+L;
 c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.9,1.,1.1),.35*wo);c*=mix(1.,.9,wo);float de=fract(52.9829189*fract(dot(gl_FragCoord.yx+7.,vec2(.06711056,.00583715))))-.5;gl_FragColor=vec4(sqrt(clamp(c*.25,0.,1.))+de/255.,tr*tr);}`});
  this.an=true},
 streifen(R,z,i,K){const h=Math.ceil(this.W/K);z.scissorTest=true;z.scissor.set(0,i*h,this.W,Math.min(h,this.W-i*h));const ac=R.autoClear;R.autoClear=false;Optik.lauf(this.mat,z,{});R.autoClear=ac},
 // Ein Bild komplett rechnen (beim Laden und bei schlagartigem Wetterwechsel)
 ganz(R,wo){this.bereit(R);if(!this.an)return;const U=this.mat.uniforms;U.wo.value=this.wo=wo;U.ze.value=(Date.now()/1000)%20000;for(const k of[0,1])this.streifen(R,this.z[k],0,1);R.setRenderTarget(null);this.nr=0;this.uni.s0.value=this.z[0].texture;this.uni.s1.value=this.z[1].texture;this.uni.sm.value=0;this.neuBild(wo)},
 neuBild(wo){this.nr=0;const U=this.mat.uniforms;this.woN=wo;U.wo.value=wo;U.ze.value=(Date.now()/1000)%20000},
 takt(R,wo,neb){if(!this.an)return;this.uni.neb.value=neb;if(Math.abs(wo-(this.wo===undefined?wo:this.wo))>.7){this.ganz(R,wo);return}
  // z[0] -> z[1] wird überblendet, z[2] entsteht gerade
  const K=Optik.stufe>1?this.K:this.K*2;if(this.nr>=K){this.z.push(this.z.shift());this.wo=this.woN;this.uni.s0.value=this.z[0].texture;this.uni.s1.value=this.z[1].texture;this.neuBild(wo)}this.streifen(R,this.z[2],this.nr++,K);this.uni.sm.value=this.nr/K},
 // Himmelskuppel: das Himmelsbild plus Sonnenscheibe; boden = Kuppel für das Umgebungslicht mit angestrahltem Boden
 kuppel(hell,boden){return new T.Mesh(new T.SphereGeometry(1500,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{S:{value:SONNE},he:{value:hell},bl:{value:0},wo:{value:0},bo:{value:boden},...this.uni},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform vec3 S;uniform float he,bl,wo,bo;'+HIM_GL+`
void main(){vec3 n=normalize(d);vec3 m=normalize(vec3(n.x,max(n.y,.0015),n.z)),hx=normalize(cross(m,vec3(.31,.9,.2)))*.0011,hy=cross(m,hx);vec4 h=(himmel(m+hx)+himmel(m-hx)+himmel(m+hy)+himmel(m-hy))*.25;vec3 c=h.rgb;float s=max(dot(n,S),0.);if(bo<.5)c+=h.a*(1.-.9*wo)*vec3(1.,.83,.6)*(smoothstep(.99992,.99997,s)*40.+pow(s,2600.)*1.6+pow(s,220.)*.16);
 if(n.y<0.){if(bo>.5){float k=smoothstep(0.,-.35,n.y);c=mix(c*.8,mix(vec3(.30,.29,.17),vec3(.10,.17,.2),smoothstep(-.2,.0,n.y))*(1.-.7*wo),k);}else c=mix(c,vec3(.02,.1,.16)*(1.-.5*wo),smoothstep(0.,-.18,n.y));}
 c=min(c,vec3(bo>.5?4.:60.));gl_FragColor=vec4(c*he+bl*vec3(.35,.38,.5),1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`}))}
};
