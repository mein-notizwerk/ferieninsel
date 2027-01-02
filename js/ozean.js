// Meer: Seegang aus einem Wellenspektrum (FFT), Brandung, Kielwasser und Schaum aus einer kleinen Strömungsrechnung,
// Spiegelungen per Strahlverfolgung im Bild, Blick durchs Wasser bis aufs Riff. Gezeichnet in optik.js nach allem anderen.
const MEERY=-.62;
// Brandung: Wellenzüge laufen auf den Strand zu. di = Abstand zur Wasserlinie, liefert Höhe und Lage im Zug
const BRAND_GL=`
float brandPh(float di,vec2 w,float t){return di*.36+t*.62+(texture2D(tR,w*.0061).r*2.2+texture2D(tR,w*.021+.4).g*.7)*3.;}
float brandKl(vec2 w,float t){return .35+.9*texture2D(tR,w*.0047+vec2(t*.0021,-t*.0013)).b;}
float brandung(float di,vec2 w,float t){float p=brandPh(di,w,t),s=.5+.5*sin(p+.55*sin(p));return pow(s,2.4)*smoothstep(-.4,4.5,di)*smoothstep(23.,7.,di)*brandKl(w,t);}
float daempf(float di){return .05+.95*smoothstep(2.,27.,di);}
`;
const KUESTE_GL=`
float kueste(vec2 w){vec2 k=w/320.+.5;if(k.x<0.||k.x>1.||k.y<0.||k.y>1.)return 24.4;return mix(texture2D(kf,k).b*40.-10.,30.,smoothstep(.455,.5,max(abs(k.x-.5),abs(k.y-.5))))-5.6;}
`;
const Ozean={N:128,L:84,RA:1.3,RS:.9,hub:1,an:false,bild:0,quellen:[],
 // Spektrum nach Phillips mit Windrichtung; alles über die gemeinsame Uhr, damit beide Geräte dieselben Wellen sehen
 start(){const N=this.N,n2=N*N,L=this.L;this.hr=new Float32Array(n2);this.hi=new Float32Array(n2);this.w=new Float32Array(n2);this.kx=new Float32Array(n2);this.kz=new Float32Array(n2);
  let s=4711;const z=()=>{s=(s*16807)%2147483647;return s/2147483647},ga=()=>Math.sqrt(-2*Math.log(z()+1e-9))*Math.cos(6.2831853*z()),wx=.83,wz=-.55,V2=7.4**2/9.81;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=i<N/2?i:i-N,b=j<N/2?j:j-N,q=j*N+i,kx=a*2*Math.PI/L,kz=b*2*Math.PI/L,k=Math.hypot(kx,kz),g1=ga(),g2=ga();this.kx[q]=k?kx/k:0;this.kz[q]=k?kz/k:0;this.w[q]=Math.sqrt(9.81*k*(1+k*k*.00007));if(!k||a===-N/2||b===-N/2)continue;const c=(kx*wx+kz*wz)/k,P=Math.exp(-1/(k*V2)**2)/k**4*(c*c*.9+.1)*Math.exp(-k*k*.06)*(c<0?.25:1),A=Math.sqrt(P);this.hr[q]=g1*A;this.hi[q]=g2*A}
  const f=n=>new Float32Array(n);this.ar=f(n2);this.ai=f(n2);this.br=f(n2);this.bi=f(n2);this.fo=f(n2);this.re=new Uint16Array(N);const ld=Math.log2(N);for(let i=0;i<N;i++){let r=0;for(let b=0;b<ld;b++)if(i>>b&1)r|=1<<ld-1-b;this.re[i]=r}this.co=f(N/2);this.si=f(N/2);for(let i=0;i<N/2;i++){this.co[i]=Math.cos(2*Math.PI*i/N);this.si[i]=Math.sin(2*Math.PI*i/N)}
  this.sk=1;this.spektrum(0);let v=0;for(const x of this.ar)v+=x*x;this.sk=.19/Math.sqrt(v/n2);
  this.dA=new Uint8Array(n2*4);this.dB=new Uint8Array(n2*4);const t=(d,mip)=>{const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=mip;t.anisotropy=mip?8:1;return t};this.tA=t(this.dA,false);this.tB=t(this.dB,true);this.rechnen(0)},
 fft(R,I){const N=this.N,re=this.re,co=this.co,si=this.si;
  for(let y=0;y<N;y++){const o=y*N;for(let i=0;i<N;i++){const j=re[i];if(j>i){let t=R[o+i];R[o+i]=R[o+j];R[o+j]=t;t=I[o+i];I[o+i]=I[o+j];I[o+j]=t}}for(let h=1,st=N>>1;h<N;h<<=1,st>>=1)for(let a=0;a<N;a+=2*h)for(let k=0;k<h;k++){const c=co[k*st],s=si[k*st],p=o+a+k,q=p+h,x=R[q]*c-I[q]*s,w=R[q]*s+I[q]*c;R[q]=R[p]-x;I[q]=I[p]-w;R[p]+=x;I[p]+=w}}
  for(let i=0;i<N;i++){const j=re[i];if(j>i)for(let x=0;x<N;x++){const p=i*N+x,q=j*N+x;let t=R[p];R[p]=R[q];R[q]=t;t=I[p];I[p]=I[q];I[q]=t}}
  for(let h=1,st=N>>1;h<N;h<<=1,st>>=1)for(let a=0;a<N;a+=2*h)for(let k=0;k<h;k++){const c=co[k*st],s=si[k*st],P=(a+k)*N,Q=P+h*N;for(let x=0;x<N;x++){const p=P+x,q=Q+x,u=R[q]*c-I[q]*s,w=R[q]*s+I[q]*c;R[q]=R[p]-u;I[q]=I[p]-w;R[p]+=u;I[p]+=w}}},
 // a = Höhe + i·Versatz x, b = Versatz z
 spektrum(t){const N=this.N,{hr,hi,w,kx,kz,ar,ai,br,bi,sk}=this;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,m=((N-j)%N)*N+(N-i)%N,c=Math.cos(w[q]*t),s=Math.sin(w[q]*t),x=((hr[q]+hr[m])*c-(hi[q]+hi[m])*s)*sk,y=((hi[q]-hi[m])*c+(hr[q]-hr[m])*s)*sk,X=kx[q],Y=kz[q];/* -i·k·H */const dr=y*X,di=-x*X;ar[q]=x-di;ai[q]=y+dr;br[q]=y*Y;bi[q]=-x*Y}this.fft(ar,ai);this.fft(br,bi)},
 rechnen(t){const N=this.N,d=this.L/N;this.spektrum(t);const{ar:h,ai:X,br:Y,fo,dA,dB,RA,RS}=this,M=N-1,a=127.5/RA,b=127.5/RS,ch=1.15,f2=ch/(2*d);
  for(let j=0;j<N;j++){const o=j*N,u=((j-1)&M)*N,v=((j+1)&M)*N;for(let i=0;i<N;i++){const q=o+i,l=o+((i-1)&M),r=o+((i+1)&M),p=u+i,s=v+i,sx=(h[r]-h[l])/(2*d),sz=(h[s]-h[p])/(2*d),J=(1+(X[r]-X[l])*f2)*(1+(Y[s]-Y[p])*f2)-(X[s]-X[p])*f2*(Y[r]-Y[l])*f2;let F=(.62-J)*1.9;F=F<0?0:F>1?1:F;const g=fo[q]*this.ab;fo[q]=F>g?F:g;const k=q*4;
    dA[k]=klemm(128+X[q]*ch*a,0,255);dA[k+1]=klemm(128+h[q]*a,0,255);dA[k+2]=klemm(128+Y[q]*ch*a,0,255);dA[k+3]=255;dB[k]=klemm(128+sx*b,0,255);dB[k+1]=klemm(128+sz*b,0,255);dB[k+2]=fo[q]*255;dB[k+3]=255}}
  this.tA.needsUpdate=this.tB.needsUpdate=true},ab:.985,
 // Wasserhöhe an einem Ort (für Boote, Bojen, Delfine)
 hoehe(x,z){const N=this.N,M=N-1,u=x/this.L*N,v=z/this.L*N,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,h=this.ar,a=(j&M)*N,b=((j+1)&M)*N,p=i&M,q=(i+1)&M,d=Welt.abst&&Math.abs(x)<158&&Math.abs(z)<158?Welt.sd(x,z)-5.6:30,t=klemm((d-2)/25,0,1);return MEERY+((h[a+p]*(1-f)+h[a+q]*f)*(1-g)+(h[b+p]*(1-f)+h[b+q]*f)*g)*this.hub*(.05+.95*t*t*(3-2*t))},
 /* ---------- Strömungsrechnung: Wellengleichung plus Schaum, der mit der Strömung treibt ---------- */
 SB:560,SN:512,
 simBau(R){const g=R.getContext();g.getExtension('EXT_color_buffer_half_float');const z=()=>new T.WebGLRenderTarget(this.SN,this.SN,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,stencilBuffer:false});this.s0=z();this.s1=z();R.setRenderTarget(this.s0);this.simOk=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;R.setRenderTarget(null);
  this.qv=Array.from({length:14},()=>new T.Vector4()),this.qe=Array.from({length:14},()=>new T.Vector4());
  this.simM=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t0:{value:null},kf:{value:Welt.ftex},tR:{value:RAUSCHBILD},ze:{value:0},dt:{value:0},q:{value:this.qv},e:{value:this.qe},nq:{value:0},hub:{value:1},neu:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;varying vec2 u;uniform sampler2D t0,kf,tR;uniform float ze,dt,hub,neu;uniform int nq;uniform vec4 q[14],e[14];${KUESTE_GL+BRAND_GL}
void main(){if(neu>.5){gl_FragColor=vec4(0.);return;}vec2 px=vec2(1./${512}.),w=(u-.5)*${560}.;float di=kueste(w);
 // Strömung: wirbelig, am Ufer mit den Wellen hin und zurück
 vec2 a=w*.016+ze*.004;float c0=texture2D(tR,a).r;vec2 cu=vec2(texture2D(tR,a+vec2(0.,.01)).r-c0,c0-texture2D(tR,a+vec2(.01,0.)).r)*9.;vec2 v=cu+vec2(.16,-.1);
 vec4 m=texture2D(t0,u);vec4 tr=texture2D(t0,u-v*dt/${560}.);float l=texture2D(t0,u-vec2(px.x,0.)).r,r=texture2D(t0,u+vec2(px.x,0.)).r,o=texture2D(t0,u+vec2(0.,px.y)).r,b=texture2D(t0,u-vec2(0.,px.y)).r;
 float ve=m.g+((l+r+o+b)*.25-m.r)*dt*7.5;ve*=exp(-dt*.5);float h=(m.r+ve*dt)*exp(-dt*.12);float s=tr.b*exp(-dt*(.075+.35*tr.b*tr.b));
 for(int i=0;i<14;i++){if(i>=nq)break;vec2 A=q[i].xy,B=q[i].zw,d=B-A;float k=clamp(dot(w-A,d)/max(dot(d,d),1e-5),0.,1.),f=length(w-A-d*k)/e[i].x;float g=exp(-f*f*1.6);ve+=g*e[i].y*dt;s=max(s,g*e[i].z);}
 float p=brandPh(di,w,ze),kr=smoothstep(.55,1.,.5+.5*sin(p+.55*sin(p)+.75))*smoothstep(6.5,2.,di)*smoothstep(-1.4,.3,di)*(brandKl(w,ze)*1.15-.12);s=max(s,kr*.9);
 float la=smoothstep(-.9,.1,di);h*=la;ve*=la;gl_FragColor=vec4(clamp(h,-2.,2.),clamp(ve,-4.,4.),clamp(s*smoothstep(-1.8,-1.,di),0.,1.),1.);}`});},
 // Wer durchs Wasser fährt, meldet sich hier: Ort, Breite, Hub, Schaum
 spur(k,x,z,r,hub,schaum){this.alt=this.alt||{};const a=this.alt[k]||[x,z];if(Math.hypot(a[0]-x,a[1]-z)>25){a[0]=x;a[1]=z}this.quellen.push([a[0],a[1],x,z,r,hub,schaum]);this.alt[k]=[x,z]},
 simSchritt(R,dt){if(!this.simM)this.simBau(R);if(!this.simOk)return;const U=this.simM.uniforms,n=Math.min(14,this.quellen.length);for(let i=0;i<n;i++){const q=this.quellen[i];this.qv[i].set(q[0],q[1],q[2],q[3]);this.qe[i].set(q[4],q[5],q[6],0)}this.quellen.length=0;U.nq.value=n;U.ze.value=Welt.zeit.value%3000;U.dt.value=Math.min(.05,dt);U.hub.value=this.hub;U.t0.value=this.s0.texture;const ac=R.autoClear;R.autoClear=false;Optik.lauf(this.simM,this.s1,{});if(U.neu.value){Optik.lauf(this.simM,this.s0,{});U.neu.value=0}R.autoClear=ac;const t=this.s0;this.s0=this.s1;this.s1=t;this.mat.uniforms.tS.value=this.s0.texture},
 /* ---------- Oberfläche ---------- */
 // Netz in Ringen um den Blickpunkt: nah fein, weit draußen grob
 netz(){const A=216,K=132,P=[0,0,0],I=[],b=.05;for(let k=1;k<=K;k++){const r=6.2*(Math.exp(b*k)-1);for(let i=0;i<A;i++){const a=(i+(k%2)*.5)/A*2*Math.PI;P.push(Math.cos(a)*r,0,Math.sin(a)*r)}}for(let i=0;i<A;i++)I.push(0,1+(i+1)%A,1+i);for(let k=1;k<K;k++)for(let i=0;i<A;i++){const a=1+(k-1)*A+i,n=1+(k-1)*A+(i+1)%A,c=1+k*A+i,d=1+k*A+(i+1)%A;if(k%2)I.push(a,d,c,a,n,d);else I.push(a,n,c,n,d,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);return g},
 bau(){this.start();this.sc=new T.Scene();
  this.mat=new T.ShaderMaterial({uniforms:{tA:{value:this.tA},tB:{value:this.tB},tS:{value:null},tR:{value:RAUSCHBILD},kf:{value:Welt.ftex},tC:{value:null},tT:{value:null},tN:{value:TN.sand},ze:Welt.zeit,dr:Welt.dreck,hub:{value:1},mi:{value:new T.Vector2()},sk:{value:1},px:{value:new T.Vector2()},na:{value:.1},fe:{value:1000},ta:{value:new T.Vector2()},S:{value:SONNE},li:{value:1},re:{value:0},st:{value:3},bl:{value:0},...Himmel.uni},
   vertexShader:`uniform sampler2D tA,tS,tR,kf;uniform float ze,hub,sk;uniform vec2 mi;varying vec3 vW;varying vec2 vB;varying float vD;varying vec4 vP;${KUESTE_GL+BRAND_GL}
void main(){vec2 w=mi+position.xz*sk;float r=length(position.xz)*sk,di=kueste(w),da=daempf(di)*hub,fern=exp(-r*.0011);vec3 a=(textureLod(tA,w/${84}.,0.).xyz*2.-1.)*${1.3.toFixed(1)}*da*fern;
 float hs=0.;vec2 su=w/560.+.5;if(su.x>0.&&su.x<1.&&su.y>0.&&su.y<1.)hs=textureLod(tS,su,0.).r;
 vec3 p=vec3(w.x+a.x,${MEERY.toFixed(2)}+a.y+brandung(di,w,mod(ze,3000.))*.34*(.7+.3*hub)+hs*.5,w.y+a.z);if(di<-3.5)p.y=-1.6;p.y=min(p.y,mix(-.2,9.,smoothstep(3.,12.,di)));vB=w;vW=p;vD=di;vP=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position=vP;}`,
   fragmentShader:`precision highp float;varying vec3 vW;varying vec2 vB;varying float vD;varying vec4 vP;uniform sampler2D tB,tS,tR,kf,tC,tT,tN;uniform float ze,hub,na,fe,dr,li,re,st,bl;uniform vec2 px,ta;uniform vec3 S;uniform mat4 projectionMatrix;${KUESTE_GL+BRAND_GL+HIM_GL+TON_GL}
float lin(float d){return na*fe/(fe-d*(fe-na));}float ig(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
vec2 ne(vec2 q,float b){return (texture2D(tB,q,b).xy*2.-1.)*${.9.toFixed(1)};}
// Lichtnetz der Wellen auf dem Grund
float netz(vec2 p){vec2 a=texture2D(tB,p/23.+ze*.011).xy+texture2D(tB,p.yx/17.-ze*.013).xy-1.;vec2 q=p+a*1.5;float u=texture2D(tR,q*.21+ze*.011).r,v=texture2D(tR,q*.24-ze*.013+.5).g,w=texture2D(tR,q.yx*.33+ze*.009).b;float k=max(1.-abs(u-v)*4.6,0.),l=max(1.-abs(v-w)*5.,0.);return (k*k*k*.95+l*l*l*.6)*(.08+.92*smoothstep(.1,.9,li));}
void main(){vec2 sc=gl_FragCoord.xy*px;float zw=vP.w,d0=texture2D(tT,sc).r,z0=lin(d0);if(z0<zw-.01*zw*.2-.004)discard;
 vec3 V=vW-cameraPosition;float r=length(V);V/=r;float di=kueste(vB);if(di<-3.4)discard;float da=daempf(di)*hub,t=mod(ze,3000.);
 // Neigung: langer Seegang, Kräuselwellen, Brandung, Kielwasser
 float fs=1./(1.+r*.004);vec2 W=vB;vec2 n=ne(W/84.,0.)*da*1.05;mat2 R1=mat2(.8,.6,-.6,.8),R2=mat2(.28,.96,-.96,.28);float wi=.55+.45*hub;
 n+=R1*ne(R1*W/21.3+vec2(ze*.016,-ze*.011),0.)*.55*wi*mix(.35,1.,smoothstep(0.,16.,di))*fs;n+=R2*ne(R2*W/5.1+vec2(-ze*.05,ze*.034),0.)*.38*wi*fs*fs*mix(.45,1.,smoothstep(0.,9.,di));n+=R1*ne(R1*W/1.63-vec2(ze*.11,ze*.07),0.)*.24*exp(-r*.03)*wi;
 if(re>.05){vec2 g=W*2.6;vec2 c=floor(g);float h=fract(sin(dot(c,vec2(12.9,78.2)))*43758.5),a=fract(ze*1.5+h);vec2 f=fract(g)-.5;float l=length(f);n+=f/max(l,.05)*sin((l-a*.6)*42.)*smoothstep(.12,0.,abs(l-a*.55))*(1.-a)*re*.9*exp(-r*.05);}
 {float e=.35,b0=brandung(di,W,t);vec2 g=vec2(kueste(W+vec2(1.3,0.))-kueste(W-vec2(1.3,0.)),kueste(W+vec2(0.,1.3))-kueste(W-vec2(0.,1.3)))/2.6;n+=g*(brandung(di+e,W,t)-b0)/e*.34*(.7+.3*hub);}
 float sf=0.;vec2 su=W/560.+.5;if(su.x>.001&&su.x<.999&&su.y>.001&&su.y<.999){vec4 s=texture2D(tS,su);sf=s.b;vec2 e=vec2(1./512.,0.);n+=vec2(texture2D(tS,su+e.xy).r-texture2D(tS,su-e.xy).r,texture2D(tS,su+e.yx).r-texture2D(tS,su-e.yx).r)/2.2*.9;}
 vec3 N=normalize(vec3(-n.x,1.,-n.y));float nv=dot(N,-V);if(nv<.02){N=normalize(N-V*(.04-nv));nv=max(dot(N,-V),.02);}
 // Durchsicht: gebrochener Blick auf den Grund, Licht wird mit der Tiefe blauer
 float ds=max(z0-zw,0.)*r/zw;vec3 Nv=(viewMatrix*vec4(N-vec3(0.,1.,0.),0.)).xyz;vec2 q=sc+Nv.xy*min(ds,2.5)*.34/max(zw*ta.yy,vec2(.5))*.5;q=clamp(q,px,1.-px);float z1=lin(texture2D(tT,q).r);if(z1<zw){q=sc;z1=z0;}
 float weg=max(z1-zw,0.)*r/zw;
 // Unter Wasser geht der Blick steil nach unten: Tiefe aus dem Verlauf des Meeresgrunds, sofern nicht schon ein Ding davor liegt
 float gt=clamp((di+4.4)/12.,0.,1.),gu=clamp((di-6.4)/32.,0.,1.),HT=max(3.1*gt*gt*(3.-2.*gt)+7.4*gu*gu*(3.-2.*gu)+vW.y,.0),gw=HT*1.28/sqrt(1.-.565*(1.-V.y*V.y));
 float tief=min(weg*max(-V.y,.05),HT);vec3 ci=vec3(0.);float fg=smoothstep(1.6,3.5,weg/(gw+.15));vec3 P2=vW+vec3(V.x,0.,V.z)*gw*.6;if(fg>0.)ci=vec3(.50,.45,.34)*(.55+.5*li)*(.72+.95*netz(P2.xz)*exp(-HT*.2)/(1.+r*.012))*(.8+.4*texture2D(tR,P2.xz*.03).g);if(fg<1.){vec3 g=texture2D(tC,q).rgb;g*=g;vec3 P=cameraPosition+V*(r+weg);float k=netz(P.xz+S.xz/S.y*(-P.y));g*=mix(1.,.72+.95*k,smoothstep(.05,.7,tief)*exp(-tief*.2)*li*.8/(1.+r*.012));ci=mix(g,ci,fg);}weg=mix(weg,gw,fg);weg=min(weg,gw*1.6+.4);tief=mix(tief,HT,fg);
 float weit=weg+tief*1.1+smoothstep(12.,24.,di)*smoothstep(12.,24.,di)*46.;vec3 T0=exp(-weit*vec3(.40,.064,.05)*(1.+dr*2.2));
 vec3 tk=mix(vec3(.01,.27,.32),vec3(.002,.115,.215),smoothstep(3.,30.,weit));tk=mix(tk,vec3(.004,.09,.18),smoothstep(200.,1400.,r)*.5);tk=mix(tk,vec3(.11,.12,.05),dr*.7);tk*=.25+.75*li;
 float hw=vW.y-(${MEERY.toFixed(2)});tk+=vec3(.0,.16,.15)*max(hw,0.)*pow(max(dot(V,-normalize(vec3(-S.x,.1,-S.z))),0.),2.)*li*.9;
 // Spiegelung: Strahl durchs Bild verfolgen, sonst Himmel mit Wolken
 float F=.018+.9*pow(1.-nv,5.);vec3 R=reflect(V,N);R.y=abs(R.y)+.004;float rau=clamp(.045+r*.00016+hub*.02,.05,.26);vec4 hi=himmel(normalize(vec3(R.x,R.y+rau*.18,R.z)));vec3 sp=bildton(hi.rgb*(1.-.0*bl)+bl*vec3(.35,.38,.5));
 if(st>.5&&F>.035&&r<260.){vec3 p0=(viewMatrix*vec4(vW,1.)).xyz,dv=mat3(viewMatrix)*normalize(vec3(R.x,max(R.y,.02),R.z));float l=.25+zw*.02,w=1.32;l*=.6+.8*ig();vec3 p=p0;float tr=0.;vec2 uu=vec2(0.);int ns=st>2.5?20:12;
  for(int i=0;i<20;i++){if(i>=ns)break;p+=dv*l;if(p.z>-na)break;uu=vec2(projectionMatrix[0][0]*p.x+projectionMatrix[2][0]*p.z,projectionMatrix[1][1]*p.y+projectionMatrix[2][1]*p.z)/-p.z*.5+.5;if(uu.x<0.||uu.x>1.||uu.y>1.||uu.y<0.)break;float zs=lin(texture2D(tT,uu).r),dz=-p.z-zs;if(dz>0.&&dz<l*1.6+.5&&zs>zw*.6){vec3 a=p-dv*l,b=p;for(int k=0;k<4;k++){vec3 m=(a+b)*.5;uu=vec2(projectionMatrix[0][0]*m.x+projectionMatrix[2][0]*m.z,projectionMatrix[1][1]*m.y+projectionMatrix[2][1]*m.z)/-m.z*.5+.5;if(-m.z>lin(texture2D(tT,uu).r))b=m;else a=m;}tr=1.;break;}l*=w;}
  if(tr>.5){float zs=texture2D(tT,uu).r;if(zs<.99999){vec3 c=texture2D(tC,uu).rgb;vec2 ra=smoothstep(vec2(0.),vec2(.07),uu)*smoothstep(vec2(0.),vec2(.07),1.-uu);sp=mix(sp,c*c,ra.x*ra.y*smoothstep(260.,160.,r));}}}
 // Sonnenglitzern
 vec3 H=normalize(S-V);float nh=max(dot(N,H),0.),a2=rau*rau;a2*=a2;a2=max(a2,.00002);float D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.));float gl=min(D*(.02+.98*pow(1.-max(dot(S,H),0.),5.))*.25,60.)*hi.a*li;
 vec3 c=ci*T0+bildton(tk)*(1.-T0);c=mix(c,sp,F);c+=bildton(vec3(1.,.84,.62)*gl*3.2);
 // Schaum: Kämme, Brandung, Kielwasser, Ränder an Steinen und Pfosten
 vec2 wz=W+n*.8;float k1=1.-abs(texture2D(tR,wz*.19+ze*.005).r-.5)*3.4,k2=1.-abs(texture2D(tR,wz*.52-ze*.008).g-.5)*3.2,k3=1.-abs(texture2D(tR,wz*1.7).b-.5)*2.6,sb=clamp(k1*.42+k2*.36+k3*.22,0.,1.);sb=mix(sb,.62,smoothstep(40.,160.,r));float kamm=texture2D(tB,W/84.).b*smoothstep(.55,1.6,hub)*.8*smoothstep(8.,24.,di);
 float ran=smoothstep(.5,0.,(z0-zw)*r/zw*max(-V.y,.16)*1.6)*step(z0,500.)*.75*(.6+.4*sin(t*1.7+W.x+W.y));ran*=mix(.35,1.,smoothstep(.5,2.,di));float so=max(max(sf,kamm),ran);so=smoothstep(.98-so*.62,1.22-so*.55,sb*.8+so*.34);so*=smoothstep(0.,.1,max(max(sf,kamm),ran));
 vec3 sch=bildton(vec3(.86,.9,.92)*(.30+.78*li*(.55+.45*max(dot(N,S),0.))));c=mix(c,sch,so*.93);
 // Dunst bis zum Horizont
 vec4 du=dunst(V,r,vW.y);c=mix(c,bildton(du.rgb),du.a);
 float rd=smoothstep(0.,.16,(z0-zw)*r/zw);gl_FragColor=vec4(sqrt(max(c,0.)),mix(rd,1.,so));}`,transparent:true});
  this.mat.extensions.derivatives=true;const o=this.o=new T.Mesh(this.netz(),this.mat);o.frustumCulled=false;this.sc.add(o)},
 // Jedes Bild: Wellen rechnen, Netz unter den Blick schieben
 takt(R,dt,cam){if(!this.mat)this.bau();const U=this.mat.uniforms,w=Welt.wIst||[0,1,0,0],W=REGELN.WETTER[Welt.wArt||'sonnig'],ziel=.72+klemm(((W&&W.wind)||2)*.085,0,1.5);this.hub+=(ziel-this.hub)*(this.warm?1-Math.exp(-dt*.25):1);this.warm=1;
  if(Optik.stufe>2||++this.bild%2)this.rechnen(Welt.zeit.value);this.simSchritt(R,dt);U.hub.value=this.hub;U.li.value=w[1];U.re.value=w[3];const y=cam.position.y;if(y>8){const d=cam.getWorldDirection(this._d||(this._d=V(0,0,0))),k=Math.min(y/Math.max(.2,-d.y),260);U.mi.value.set(cam.position.x+d.x*k,cam.position.z+d.z*k)}else U.mi.value.set(cam.position.x,cam.position.z);U.sk.value=klemm(y*.05,.55,4)}
};
