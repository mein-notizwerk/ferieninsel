// Kamera-Optik nach dem Zeichnen: Umgebungsverdeckung (AO), Tiefenunschärfe wie bei einer echten Linse, Lichtschein, Filmkorn
// Draußen kommen dazu: zurückgeworfenes Licht, Dunst, Meer (ozean.js) und Sonnenstrahlen durch den Schatten.
// stufe 3 = alles, 2 = ohne Tiefenunschärfe, 1 = ohne Lichtschein und Strahlen, 0 = direkt auf den Schirm. Sinkt von selbst, wenn das Gerät nicht mitkommt.
const Optik={stufe:3,w:0,h:0,
 bereit(R){if(this.R)return;this.R=R;if(!R.capabilities.isWebGL2){this.stufe=0;return}
  this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new T.Scene();this.netz=new T.Mesh(new T.PlaneGeometry(2,2));this.netz.frustumCulled=false;this.sc.add(this.netz);
  const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',kopf='precision highp float;varying vec2 u;uniform vec2 px;uniform float na,fe;float lin(float d){return na*fe/(fe-d*(fe-na));}float ig(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}\n';
  const M=(uni,fs)=>new T.ShaderMaterial({uniforms:Object.assign({px:{value:new T.Vector2()},na:{value:.1},fe:{value:1000}},uni),vertexShader:vs,fragmentShader:kopf+fs,depthTest:false,depthWrite:false});
  // Verdeckung und Licht, das von beleuchteten Flächen nebenan zurückfällt (Farbe in rgb, Verdeckung in a), halbe Auflösung
  this.mAO=M({tT:{value:null},tB:{value:null},ta:{value:new T.Vector2()},ra:{value:1},st:{value:1}},`uniform sampler2D tT,tB;uniform vec2 ta;uniform float ra,st;vec3 P(vec2 q){float z=lin(texture2D(tT,q).r);return vec3((q*2.-1.)*ta*z,-z);}
void main(){float d0=texture2D(tT,u).r;vec3 p=P(u);float z=-p.z;if(d0>.99999||z>500.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 vec3 l=p-P(u-vec2(px.x,0.)),r=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(0.,px.y)),o=P(u+vec2(0.,px.y))-p;vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(o.z)?b:o));
 float R=ra*(1.+z*.012),s=0.,t0=ig()*6.2831853;vec2 as=vec2(px.x/px.y,1.);vec3 gi=vec3(0.);
 // enger Kranz: Kanten und Ecken; weiter Kranz: weiche Verschattung unter Bäumen und Dächern, dazu Farbe der Nachbarflächen
 for(int i=0;i<16;i++){bool w=i>8;float k=w?float(i-9):float(i),m=w?7.:9.,a=(k+.5)/m,t=t0+float(i)*2.399963,Q=w?R*4.5:R;float sr=min(Q/(z*ta.y*2.),w?.22:.12);vec2 q=u+vec2(cos(t),sin(t))*as*sr*a;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;vec3 v=P(q)-p;float vv=dot(v,v),vn=dot(v,n)-.012-z*.0012;float f=max(Q*Q-vv,0.)/(Q*Q);float h=max(vn/(sqrt(vv)+.02),0.);s+=f*f*f*h*(w?.55:1.);
  vec3 c=texture2D(tB,q).rgb;gi+=c*c*f*f*h*(w?1.3:.7);}
 float ao=clamp(1.-s/12.*st*3.1,0.,1.);gl_FragColor=vec4(sqrt(min(gi/16.*2.6,1.)),ao);}`);
  this.mW=M({tA:{value:null},tT:{value:null},ri:{value:new T.Vector2()}},`uniform sampler2D tA,tT;uniform vec2 ri;void main(){vec4 s=texture2D(tA,u)*1.5;float z=lin(texture2D(tT,u).r),g=1.5;for(int i=1;i<=3;i++)for(int k=0;k<2;k++){vec2 q=u+ri*px*(k==0?float(i):-float(i));float w=exp(-float(i*i)*.14)*exp(-abs(lin(texture2D(tT,q).r)-z)/(z*.02+.05));s+=texture2D(tA,q)*w;g+=w;}gl_FragColor=s/g;}`);
  // Zusammensetzen: Bild mal Verdeckung plus Streulicht, draußen Dunst in Himmelsfarbe
  this.mK=M({tB:{value:null},tA:{value:null},tT:{value:null},nat:{value:0},cW:{value:new T.Matrix4()},ta:{value:new T.Vector2()},...Himmel.uni},`uniform sampler2D tB,tA,tT;uniform float nat;uniform mat4 cW;uniform vec2 ta;${HIM_GL+TON_GL}
void main(){vec3 c=texture2D(tB,u).rgb;c*=c;float d=texture2D(tT,u).r;if(d<.99999){vec4 a=texture2D(tA,u);float l=dot(c,vec3(.3,.6,.1));float ao=mix(a.a,1.,smoothstep(.55,1.,l)*.5);c*=mix(vec3(1.),vec3(ao)+(1.-ao)*c*.3,.95);vec3 al=c/(max(c.r,max(c.g,c.b))+.16);c+=a.rgb*a.rgb*al*(1.-l)*.85;
 if(nat>.5){float z=lin(d);vec3 v=mat3(cW)*vec3((u*2.-1.)*ta,-1.);float r=length(v)*z;v=normalize(v);vec4 q=dunst(v,r,0.);if(q.a>.004)c=mix(c,bildton(q.rgb),q.a);}}gl_FragColor=vec4(sqrt(max(c,0.)),1.);}`);
  // Sonnenstrahlen: Blickstrahl durch den Dunst, an jeder Stelle im Schattenbild nachsehen, ob die Sonne hinkommt
  this.mV=M({tT:{value:null},tS:{value:null},tR:{value:RAUSCHBILD},sM:{value:new T.Matrix4()},cW:{value:new T.Matrix4()},ta:{value:new T.Vector2()},S:{value:SONNE},we:{value:60},di:{value:1},ze:{value:0}},`#include <packing>
uniform sampler2D tT,tS,tR;uniform mat4 sM,cW;uniform vec2 ta;uniform vec3 S;uniform float we,di,ze;
void main(){float z=lin(texture2D(tT,u).r);vec3 v=mat3(cW)*vec3((u*2.-1.)*ta,-1.);float f=length(v);v/=f;float L=min(z*f,we);if(v.y<-.001)L=min(L,(cW[3].y+.6)/-v.y);vec3 o=cW[3].xyz;float t0=o.y>14.?max(0.,(o.y-14.)/max(-v.y,.02)):0.;L=max(L-t0,0.);float s=0.,j=ig(),n=18.;
 for(int i=0;i<18;i++){float t=t0+L*(float(i)+j)/n;vec3 p=o+v*t;vec4 q=sM*vec4(p,1.);float h=1.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.)h=step(q.z-.0016,unpackRGBAToDepth(texture2D(tS,q.xy)));float ne=textureLod(tR,p.xz*.018+vec2(ze*.006,ze*.004)+p.y*.03,0.).r;h*=exp(-max(p.y,0.)*.11)*(.25+1.5*ne*ne);s+=h;}
 float mu=dot(v,S);float ph=.1+1.25*(1.-.49)/pow(1.49-1.4*mu,1.5)*.5;gl_FragColor=vec4(min(s/n*L*.0038*ph*di,1.));}`);
  // Zerstreuungskreis nach Linsenformel: |z-f|/z
  const coc='uniform float fo,bl;float C(float z){float c=z<fo?min((fo-z)/z*.22,.8):(z-fo)/z;return clamp((c-.3)*bl,0.,1.);}\n';
  this.mU=M({tB:{value:null},tT:{value:null},fo:{value:10},bl:{value:1},rm:{value:9}},coc+`uniform sampler2D tB,tT;uniform float rm;void main(){float z=lin(texture2D(tT,u).r),c0=C(z)*rm;vec3 s=texture2D(tB,u).rgb;s*=s;float g=1.,cs=c0,r=.7,t=ig()*6.2831853;
 for(int i=0;i<34;i++){t+=2.399963;r+=rm*.0295*(1.+.0*float(i));vec2 q=u+vec2(cos(t),sin(t))*px*r;vec3 k=texture2D(tB,q).rgb;k*=k;float zz=lin(texture2D(tT,q).r),c=C(zz)*rm;if(zz>z)c=min(c,c0*2.);float m=smoothstep(r-.7,r+.7,c);s+=mix(s/g,k,m);cs+=mix(cs/g,c,m);g+=1.;}
 gl_FragColor=vec4(sqrt(s/g),clamp(cs/g/rm,0.,1.));}`);
  this.mG=M({tB:{value:null},ri:{value:new T.Vector2()},an:{value:0}},`uniform sampler2D tB;uniform vec2 ri;uniform float an;vec3 k(vec2 q){vec3 c=texture2D(tB,q).rgb;if(an>.5){c*=c;float l=max(c.r,max(c.g,c.b));c*=smoothstep(.72,1.,l);}return c;}void main(){vec3 s=k(u)*.2;for(int i=1;i<=5;i++){float w=.16*exp(-float(i*i)*.09);s+=(k(u+ri*px*float(i)*1.6)+k(u-ri*px*float(i)*1.6))*w;}gl_FragColor=vec4(s,1.);}`);
  this.mE=M({tB:{value:null},tU:{value:null},tG:{value:null},tV:{value:null},uf:{value:0},gl:{value:0},vo:{value:0},ze:{value:0}},`uniform sampler2D tB,tU,tG,tV;uniform float uf,gl,vo,ze;void main(){vec3 c=texture2D(tB,u).rgb;c*=c;if(uf>.5){vec4 q=texture2D(tU,u);c=mix(c,q.rgb*q.rgb,smoothstep(.06,.3,q.a));}
 if(vo>.5){float v=texture2D(tV,u).r;c=c*(1.-v*.3)+vec3(1.,.74,.42)*v*.8*(1.-c*.75);}if(gl>.5)c+=texture2D(tG,u).rgb*.2;
 vec2 v=u-.5;c*=1.-dot(v,v)*.3;c=sqrt(max(c,0.));c+=(fract(sin(dot(gl_FragCoord.xy+ze,vec2(12.9898,78.233)))*43758.5)-.5)*.012;gl_FragColor=vec4(c,1.);}`);
 },
 groesse(w,h){if(w===this.w&&h===this.h)return;this.w=w;this.h=h;for(const k of['zB','zC','zA','zA2','zU','zG','zG2','zV','zV2'])if(this[k]){this[k].dispose();if(this[k].depthTexture)this[k].depthTexture.dispose()}
  const o={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,depthBuffer:false,stencilBuffer:false},n=(a,b)=>new T.WebGLRenderTarget(Math.max(1,a),Math.max(1,b),o),hw=w>>1,hh=h>>1;
  const B=this.zB=new T.WebGLMultisampleRenderTarget(w,h,{...o,depthBuffer:true});B.samples=4;B.texture.encoding=T.sRGBEncoding;B.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);B.depthTexture.format=T.DepthFormat;
  this.zC=new T.WebGLRenderTarget(w,h,{...o,depthBuffer:true});this.zC.texture.encoding=T.sRGBEncoding;const vw=Math.round(w/3),vh=Math.round(h/3);this.vg=[vw,vh];this.zV=n(vw,vh);this.zV2=n(vw,vh);this.zA=n(hw,hh);this.zA2=n(hw,hh);this.zU=n(hw,hh);this.zG=n(w>>3,h>>3);this.zG2=n(w>>3,h>>3)},
 lauf(m,ziel,f){for(const k in f)if(m.uniforms[k].value&&m.uniforms[k].value.isVector2)m.uniforms[k].value.set(...f[k]);else m.uniforms[k].value=f[k];this.netz.material=m;this.R.setRenderTarget(ziel);this.R.render(this.sc,this.cam)},
 // fokus in Metern, blende = Stärke der Unschärfe (0 = alles scharf), ao = Radius in Metern; natur = Meer, Dunst und Strahlen (nur draußen)
 malen(R,sc,cam,{fokus=10,blende=0,ao=.9,nutz=1,natur=null}={}){this.bereit(R);NUTZ.nutz.value=nutz;if(!this.stufe){R.setRenderTarget(null);R.render(sc,cam);return}
  const v=R.getDrawingBufferSize(this._v||(this._v=new T.Vector2()));this.groesse(v.x,v.y);const w=v.x,h=v.y,na=cam.near,fe=cam.far,ta=Math.tan(cam.fov*PI/360),B=this.zB,tT=B.depthTexture,TA=[ta*cam.aspect,ta];
  const f=natur&&sc.fog,f0=f&&f.near,f1=f&&f.far;if(f){f.near=1e6;f.far=2e6}R.setRenderTarget(B);R.clear();R.render(sc,cam);if(f){f.near=f0;f.far=f1}const au=R.shadowMap.needsUpdate,ac=R.autoClear;R.autoClear=false;const hp=[1/(w>>1),1/(h>>1)],gp=[1/(w>>3),1/(h>>3)];
  this.lauf(this.mAO,this.zA,{tT,tB:B.texture,px:hp,na,fe,ta:TA,ra:ao});this.lauf(this.mW,this.zA2,{tA:this.zA.texture,tT,px:hp,na,fe,ri:[1,0]});this.lauf(this.mW,this.zA,{tA:this.zA2.texture,tT,px:hp,na,fe,ri:[0,1]});
  R.setRenderTarget(this.zC);R.clear(false,true,false);this.mK.uniforms.cW.value.copy(cam.matrixWorld);this.lauf(this.mK,this.zC,{tB:B.texture,tA:this.zA.texture,tT,na,fe,ta:TA,nat:natur?1:0});
  if(natur){const U=natur.mat.uniforms;U.tC.value=B.texture;U.tT.value=tT;U.px.value.set(1/w,1/h);U.na.value=na;U.fe.value=fe;U.ta.value.set(...TA);U.st.value=this.stufe;R.render(natur.sc,cam)}
  const vo=natur&&this.stufe>1&&natur.strahlen>.02&&Welt.sonne.shadow.map;if(vo){const U=this.mV.uniforms,vp=[1/this.vg[0],1/this.vg[1]];U.sM.value.copy(Welt.sonne.shadow.matrix);U.cW.value.copy(cam.matrixWorld);this.lauf(this.mV,this.zV,{tT,tS:Welt.sonne.shadow.map.texture,na,fe,ta:TA,di:natur.strahlen,we:natur.weite,ze:Welt.zeit.value%1000});this.lauf(this.mG,this.zV2,{tB:this.zV.texture,px:vp,ri:[.7,0],an:0});this.lauf(this.mG,this.zV,{tB:this.zV2.texture,px:vp,ri:[0,.7],an:0})}
  const C=this.zC.texture,uf=this.stufe>2&&blende>.01,gl=this.stufe>1;if(uf)this.lauf(this.mU,this.zU,{tB:C,tT,px:hp,na,fe,fo:fokus,bl:blende,rm:Math.max(4,h*.0068)});
  if(gl){this.lauf(this.mG,this.zG,{tB:C,px:gp,ri:[1,0],an:1});this.lauf(this.mG,this.zG2,{tB:this.zG.texture,px:gp,ri:[0,1],an:0})}
  this.lauf(this.mE,null,{tB:C,tU:this.zU.texture,tG:this.zG2.texture,tV:this.zV.texture,uf:uf?1:0,gl:gl?1:0,vo:vo?1:0,ze:performance.now()%97});R.autoClear=ac;R.shadowMap.needsUpdate=au}
};
