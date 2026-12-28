// ======== rendering core: linear colour, generated surfaces, HDR picture with glow, depth shading and light in the air
{const C=THREE.Color.prototype;if(!C.linear_){C.linear_=1;for(const k of['setStyle','setHSL']){const f=C[k];C[k]=function(...a){f.apply(this,a);return this.convertSRGBToLinear()}}}}
// q: 0 plain, 1 low, 2 high, 3 ultra
const GX={ok:false,q:2,time:{value:0},surf:{},all:[],slow:0,fast:0,fps:60,note:''};
const QNAME=['Lowest','Low','High','Ultra'];
const NOISE=`
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+71.7));}
float n2(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(h1(mod(i,per)),h1(mod(i+vec2(1,0),per)),f.x),mix(h1(mod(i+vec2(0,1),per)),h1(mod(i+vec2(1,1),per)),f.x),f.y);}
float fbm(vec2 p,float per){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p,per);p*=2.;per*=2.;a*=.5;}return s;}
float ridge(vec2 p,float per){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*(1.-abs(n2(p,per)*2.-1.));p*=2.;per*=2.;a*=.5;}return s;}`;
// surfaces are written to two pictures: colour + glow, then slope + roughness + height
const SURF_KIND=['coast','forest','marble','basalt','dune','throne','ice','void','brick','rock','bark','carved','metal','leather','cloth','skin','bone','chitin','wood','stone'];
const SURF_FS=`precision highp float;varying vec2 vUv;uniform int kind;uniform float pass_;`+NOISE+`
vec4 voro(vec2 p,float per){vec2 n=floor(p),f=fract(p),mg=vec2(0),mr=vec2(0);float md=8.;
for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=h2(mod(n+g,per))*.8+.1,r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
float e=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(float(i),float(j)),o=h2(mod(n+g,per))*.8+.1,r=g+o-f;if(dot(mr-r,mr-r)>.0001)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}
return vec4(sqrt(md),e,mod(n+mg,per));}
float crack(vec2 p,float per){float w=n2(p*.5,per*.5)*2.;return smoothstep(.035,.0,abs(n2(p+w,per)-.5))*smoothstep(.45,.62,n2(p*.5+7.,per*.5));}
vec3 C;float H,RO,G;
// a rounded block edge: 0 in the joint, 1 on the face
float face(vec2 f,vec2 size,float b){vec2 d=min(f,1.-f)*size;float e=min(d.x,d.y);return smoothstep(0.,b,e);}
void S(vec2 u){C=vec3(.7);H=.5;RO=.8;G=0.;float fine=fbm(u*32.,32.),mid=fbm(u*8.,8.),big=fbm(u*3.,3.);
if(kind==0){vec2 p=u*6.;p+=(vec2(n2(u*12.,12.),n2(u*12.+5.,12.))-.5)*.35;vec4 v=voro(p,6.);float m=smoothstep(.02,.13,v.y),t=h1(v.zw+3.);float c=crack(u*14.,14.)*m;
float pit=smoothstep(.62,.8,n2(u*64.,64.));H=m*(.55+t*.2+mid*.22+fine*.12)-c*.25-pit*.06+(1.-m)*fine*.18;vec3 st=mix(vec3(.62,.66,.68),vec3(.92,.86,.76),t)*(.55+mid*.55+fine*.25);
C=mix(vec3(.72,.62,.46)*(.55+fine*.6),st,m)*(1.-c*.5)*(1.-pit*.25);C=mix(C,vec3(.38,.52,.36)*(.6+fine),smoothstep(.55,.75,big)*.45*(1.-m*.5));RO=.82-m*.15+pit*.1;}
else if(kind==1){float moss=smoothstep(.42,.62,big+.25*(mid-.5));C=mix(vec3(1.15,.86,.62)*(.35+mid*.65),vec3(.62,.95,.42)*(.4+fine*.75),moss);H=mid*.35+fine*.2+moss*.14;RO=.95;
float r=ridge(u*4.+n2(u*7.,7.)*.6,4.);float root=smoothstep(.78,.9,r)*(1.-moss*.6);H+=root*.3;C=mix(C,vec3(.72,.5,.34)*(.5+fine*.6),root);
for(int l=0;l<3;l++){float k=float(l),sc=16.+k*5.;vec2 q=u*sc,i=floor(q),f=fract(q)-.5;vec2 id=mod(i,sc)+k*19.;float a=h1(id)*6.283;vec2 o=(h2(id+4.)-.5)*.36;f-=o;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;float lf=1.-smoothstep(.0,.05,length(f*vec2(1.,2.3+f.x*2.))-.24);lf*=step(.45,h1(id+9.));float vein=smoothstep(.02,.0,abs(f.y))*.25;
vec3 lc=mix(vec3(1.35,.95,.32),mix(vec3(1.25,.5,.22),vec3(.75,.9,.35),step(.6,h1(id+2.))),step(.4,h1(id+6.)))*(.55+h1(id+8.)*.5)*(1.-vein);C=mix(C,lc,lf);H=mix(H,.62+k*.08+f.x*.25,lf);RO=mix(RO,.6,lf);}}
else if(kind==2){vec2 q=u*4.,i=floor(q),f=fract(q);float t=h1(mod(i,4.)),alt=mod(i.x+i.y,2.);float m=face(f,vec2(1),.035);vec2 vp=u*6.+t*3.;float ve=ridge(vp+fbm(u*6.,6.)*1.5,6.);float vein=smoothstep(.74,.92,ve);
C=mix(vec3(.92,.95,.93),vec3(.42,.6,.6),alt)*(.72+mid*.35);C=mix(C,mix(vec3(.45,.55,.55),vec3(.85,.9,.85),alt),vein*.7);vec2 d=abs(f-.5);float sq=max(d.x,d.y);float gold=smoothstep(.012,.0,abs(sq-.4));float ro=length(f-.5);gold=max(gold,alt*smoothstep(.012,.0,abs(ro-.27)));gold=max(gold,alt*smoothstep(.012,.0,abs(d.x+d.y-.27)));
C=mix(C,vec3(1.35,1.02,.5),gold*.85);float c=crack(u*10.,10.);C*=1.-c*.6;C=mix(vec3(.16,.22,.22),C,m);H=m*.7-gold*.1-c*.3+fine*.03;RO=mix(.9,.28+fine*.2,m)+c*.4;C=mix(C,vec3(.3,.42,.3)*(.6+fine),smoothstep(.6,.8,big)*.5);}
else if(kind==3){vec2 p=u*5.+(vec2(n2(u*10.,10.),n2(u*10.+5.,10.))-.5)*.5;vec4 v=voro(p,5.);float t=h1(v.zw+1.);float m=smoothstep(.03,.12,v.y);float hot=smoothstep(.46,.62,fbm(u*3.+3.,3.));H=m*(.5+t*.3+mid*.3+fine*.15);
C=vec3(.62,.55,.53)*(.4+mid*.55+fine*.3)*mix(.7,1.15,t);C=mix(vec3(.12,.08,.07),C,m);G=(1.-smoothstep(.0,.1,v.y))*hot;float sm=crack(u*16.,16.)*m;G=max(G,sm*hot*.55);H-=sm*.2;C*=1.-sm*.5;RO=.85-t*.25;}
else if(kind==4){float w=u.y*6.2832,b=u.x*6.2832;float a=sin(w*11.+sin(b)*2.+sin(b*2.+w)*1.1+(big-.5)*5.);float a2=sin(w*23.+sin(b*3.)*1.3+mid*5.);H=.5+a*.2+a2*.05+fine*.08;C=vec3(1.05,.95,.8)*(.72+a*.1+fine*.28);RO=.93;float gl=smoothstep(.93,.97,h1(floor(u*220.)));C+=gl*vec3(.5,.5,.42);RO-=gl*.5;float sh=smoothstep(.72,.78,n2(u*18.,18.))*smoothstep(.55,.7,big);C=mix(C,vec3(.72,.55,.42)*(.7+fine*.5),sh);H+=sh*.2;}
else if(kind==5){vec2 q=u*4.,i=floor(q),f=fract(q);float alt=mod(i.x+i.y,2.),t=h1(mod(i,4.)+2.);float m=face(f,vec2(1),.05);float c=crack(u*9.,9.);float chip=smoothstep(.62,.7,n2(u*20.,20.))*(1.-face(f,vec2(1),.16));m*=1.-chip*.8;
C=mix(vec3(.3,.28,.36),vec3(.98,.92,.9),alt)*(.6+mid*.45+fine*.2)*mix(.85,1.1,t);float vein=smoothstep(.8,.95,ridge(u*7.+mid*1.4,7.));C=mix(C,C*1.7+.04,vein*(1.-alt)*.6);C=mix(vec3(.1,.085,.1)*(.6+fine),C,m)*(1.-c*.6);H=m*(.62+t*.07)+fine*.05-c*.3;RO=mix(.95,.32+mid*.3,m)+c*.3;}
else if(kind==6){float sn=smoothstep(.45,.62,big*.7+mid*.35);float c1=smoothstep(.05,.0,abs(fbm(u*5.+3.,5.)-.5)),c2=smoothstep(.03,.0,abs(fbm(u*9.+6.,9.)-.48));C=vec3(.42,.66,.86)*(.55+mid*.5);C+=vec3(.5,.62,.7)*(c1*.55+c2*.35);float bub=smoothstep(.8,.9,n2(u*70.,70.));C+=bub*.18;H=.4-c1*.12-c2*.08;RO=.14+c1*.2+fine*.08;
C=mix(C,vec3(1.15,1.2,1.28)*(.75+fine*.3),sn);H=mix(H,.55+mid*.4+fine*.15,sn);RO=mix(RO,.88,sn);}
else if(kind==7){vec2 q=u*vec2(4.,4.);float col=floor(q.y);q.x+=mod(col,2.)*.5;vec2 s=vec2(1.,1.);vec4 v;vec2 p=u*vec2(5.,6.);
vec2 r=vec2(1.,1.7320508);vec2 g=u*vec2(5.,3.*1.7320508);vec2 a=mod(g,r)-r*.5,b=mod(g-r*.5,r)-r*.5;vec2 gv=dot(a,a)<dot(b,b)?a:b;vec2 id=floor(mod(g-gv+.25,vec2(5.,3.*1.7320508))*2.);vec2 ag=abs(gv);float hd=max(dot(ag,vec2(.5,.8660254)),ag.x);float e=.5-hd;float t=h1(id+3.);float m=smoothstep(.015,.055,e);
C=mix(vec3(.55,.5,.75),vec3(.95,.8,1.1),t)*(.4+mid*.5+fine*.25);C=mix(vec3(.08,.05,.13),C,m);H=m*(.5+t*.25)+fine*.07;RO=.5-t*.2+fine*.2;float on=step(.78,h1(id+11.));float rr=length(gv),an=atan(gv.y,gv.x);float ln=smoothstep(.014,.0,abs(rr-.3))+smoothstep(.012,.0,abs(rr-.2))+smoothstep(.012,.0,abs(cos(an*1.5+t*6.)*rr-.1))*step(rr,.3);G=clamp(ln,0.,1.)*on;G=max(G,(1.-smoothstep(.0,.02,e))*smoothstep(.55,.7,big)*.5);}
else if(kind==8||kind==11){float rows=kind==8?6.:4.;vec2 q=u*vec2(kind==8?4.:3.,rows);float row=floor(q.y);q.x+=mod(row,2.)*.5+h1(vec2(row,3.))*.2;vec2 i=vec2(mod(floor(q.x),kind==8?4.:3.),row),f=fract(q);float t=h1(i+5.);float m=face(f+(n2(u*24.,24.)-.5)*.03,vec2(1.6,1.),.09);float c=crack(u*11.,11.);
C=vec3(.86,.83,.8)*mix(.62,1.12,t)*(.55+mid*.5+fine*.3);C=mix(vec3(.3,.27,.25)*(.6+fine),C,m)*(1.-c*.5);H=m*(.6+t*.2)+fine*.12+mid*.1-c*.3;RO=.88;
if(kind==11){C*=vec3(1.1,1.,.85);if(mod(row,2.)>.5){vec2 g=vec2(fract(u.x*8.),f.y)-.5;float k=h1(vec2(floor(u.x*8.),row));float gl=k<.25?abs(length(g)-.22):k<.5?min(abs(g.x)+step(.3,abs(g.y)),abs(abs(g.y)-.18)+step(.25,abs(g.x))):k<.75?abs(max(abs(g.x),abs(g.y))-.22):abs(abs(g.x)+g.y*.6-.05)+step(.28,abs(g.y));float cut=smoothstep(.055,.02,gl);H-=cut*.4;C*=1.-cut*.55;}}
C=mix(C,vec3(.42,.5,.34)*(.5+fine),smoothstep(.6,.78,big)*.35);}
else if(kind==9){float s1=ridge(u*3.+mid*.5,3.),s2=ridge(u*9.,9.);float st=n2(vec2(u.x*2.,u.y*14.+mid*4.),2.);H=s1*.55+s2*.25+fine*.18;float c=smoothstep(.84,.96,ridge(u*5.+big,5.));H-=c*.3;C=vec3(.86,.84,.82)*(.3+H*.95)*(1.-c*.45);C=mix(C,C*vec3(1.15,1.02,.85),mid);RO=.9-s2*.12;}
else if(kind==10){float w=n2(vec2(u.x*6.,u.y*4.),4.)*.5;float rx=u.x*14.+w*2.;float r=abs(fract(rx)-.5)*2.;float brk=smoothstep(.55,.7,n2(vec2(floor(rx)*1.7,u.y*10.),10.));H=smoothstep(.05,.7,r)*(1.-brk*.4)*.7+fine*.25;C=vec3(1.,.82,.64)*(.22+H*.9);C=mix(C,vec3(.55,.8,.4)*(.4+fine),smoothstep(.55,.72,big)*.55);RO=.95;}
else if(kind==12){float d=n2(u*10.,10.)*.6+n2(u*20.,20.)*.4;float a=n2(vec2(u.x*6.,u.y*180.),6.),b=n2(vec2(u.x*150.,u.y*8.),8.);float sc=smoothstep(.8,.95,a)*smoothstep(.4,.7,mid)+smoothstep(.85,.96,b)*smoothstep(.5,.7,big);H=.5+d*.22-sc*.1;C=vec3(.9)*(.78+d*.28)+sc*.12;float dirt=smoothstep(.5,.75,mid);C*=1.-dirt*.38;RO=.42+dirt*.42+fine*.18-sc*.1;}
else if(kind==13){vec4 v=voro(u*26.+mid,26.);H=smoothstep(.0,.18,v.y)*.55+mid*.3;float cr=smoothstep(.8,.95,ridge(u*5.,5.));H-=cr*.2;C=vec3(.92,.9,.88)*(.45+H*.65)*(1.-cr*.2);RO=.72-H*.2;}
else if(kind==14){vec2 q=u*44.;float a=abs(sin(q.x*3.14159)),b=abs(sin(q.y*3.14159));float over=mod(floor(q.x)+floor(q.y),2.);float th=mix(a,b,over);H=.25+th*.5+mid*.15;C=vec3(.95)*(.5+th*.35+mid*.3);float wear=smoothstep(.58,.8,big);C*=1.-wear*.22;RO=.95;}
else if(kind==15){vec4 v=voro(u*34.,34.);H=.5+mid*.28+fine*.2-smoothstep(.12,.0,v.x)*.2;C=vec3(.96,.92,.9)*(.66+mid*.32+fine*.16);C=mix(C,C*vec3(1.12,.84,.82),smoothstep(.5,.7,big)*.6);float vn=smoothstep(.82,.95,ridge(u*5.+3.,5.));C*=1.-vn*.16;H+=vn*.1;RO=.6+fine*.2;}
else if(kind==16){float st=n2(vec2(u.x*30.,u.y*4.),4.);float c=crack(u*9.,9.);float pit=smoothstep(.66,.85,n2(u*40.,40.));H=.55+st*.16+mid*.14-c*.35-pit*.2;C=vec3(1.,.95,.85)*(.62+mid*.38)*(1.-c*.55)*(1.-pit*.35);C=mix(C,vec3(.6,.46,.3)*(.7+fine*.4),smoothstep(.55,.8,big)*.55);RO=.62+pit*.2;}
else if(kind==17){vec4 v=voro(u*9.+mid*.4,9.);float m=smoothstep(.0,.16,v.y);H=m*.5+(1.-v.x)*.3+fine*.08;C=vec3(.95)*(.42+m*.4+fine*.2)*mix(.85,1.15,h1(v.zw));RO=.28+(1.-m)*.4+fine*.15;}
else if(kind==18){float w=n2(vec2(u.x*5.,u.y*2.),1.+4.)*.8;float g=sin((u.x*26.+w*7.+mid*1.5)*3.14159);float gr=n2(vec2(u.x*90.,u.y*6.),6.);H=.5+g*.14+gr*.2;C=vec3(1.,.9,.78)*(.48+g*.12+gr*.36+mid*.15);float c=smoothstep(.86,.97,n2(vec2(u.x*20.,u.y*2.5),5.));H-=c*.3;C*=1.-c*.5;RO=.82;}
else{float s1=ridge(u*5.,5.);float c=crack(u*8.,8.);H=.45+s1*.2+fine*.22+mid*.15-c*.35;C=vec3(.92,.91,.88)*(.45+H*.62)*(1.-c*.35);C=mix(C,vec3(.55,.62,.45)*(.5+fine*.6),smoothstep(.6,.78,big)*.4);RO=.9;}}
void main(){S(vUv);if(pass_<.5){gl_FragColor=vec4(sqrt(clamp(C*.6,0.,1.)),G);return;}
float h0=H,ro=RO;const float e=1./1024.;S(vUv+vec2(e,0));float hx=H;S(vUv+vec2(0,e));float hy=H;vec2 s=(vec2(h0-hx,h0-hy))*22.;s/=sqrt(1.+dot(s,s));gl_FragColor=vec4(s*.5+.5,clamp(ro,0.,1.),clamp(h0,0.,1.));}`;
const QUAD_VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
function pass(fs,uniforms,extra={}){return new THREE.ShaderMaterial({vertexShader:QUAD_VS,fragmentShader:fs,uniforms,depthTest:false,depthWrite:false,toneMapped:false,...extra})}
function runPass(mat_,target){const r=W3?W3.r:GX.r;GX.quad.material=mat_;r.setRenderTarget(target);r.render(GX.qs,GX.qc);r.setRenderTarget(null)}
// paint a surface once, on the graphics card
function surface(kind){if(!GX.gen)return null;return GX.surf[kind]??=(()=>{const n=GX.q>1?1024:512,make=p=>{const t=new THREE.WebGLRenderTarget(n,n,{depthBuffer:false,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,generateMipmaps:true});t.texture.anisotropy=8;
GX.gen.uniforms.kind.value=SURF_KIND.indexOf(kind);GX.gen.uniforms.pass_.value=p;runPass(GX.gen,t);return t.texture};return{a:make(0),n:make(1)}})()}
// wrap a generated surface around any shape, without stretched or repeating seams
function dress(m,kind,o={}){const sf=surface(kind);if(!sf)return m;const key='d'+(o.world?'w':'o')+(o.flat?'f':'')+(o.glow?'g':'')+(o.wet?'p':'')+(o.rim?'r':'')+(o.ice?'i':'');
m.userData.dress=1;const own={sA:{value:sf.a},sN:{value:sf.n},sS:{value:o.scale||.5},sB:{value:o.bump??1},sG:{value:new THREE.Color(o.glow||'#000')},sW:{value:o.wet||0},sR:{value:new THREE.Color(o.rim||'#000')}};m.own=own;
m.customProgramCacheKey=()=>key;
m.onBeforeCompile=s=>{Object.assign(s.uniforms,own,{gT:GX.time});
s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSp;varying vec3 vSn;').replace('#include <project_vertex>',`#include <project_vertex>
{vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
#ifdef USE_INSTANCING
mat3 im=mat3(instanceMatrix);wp=instanceMatrix*wp;wn=im*(wn/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
#endif
${o.world?'wp=modelMatrix*wp;wn=mat3(modelMatrix)*wn;':''}vSp=wp.xyz;vSn=wn;}`);
const tri=o.flat?`vec2 uvF=vSp.xz*sS;vec4 tA=texture2D(sA,uvF),tN=texture2D(sN,uvF);vec3 dN=vec3(tN.x*2.-1.,0.,tN.y*2.-1.);`:
`vec3 bw=abs(normalize(vSn));bw=pow(bw,vec3(5.));bw/=bw.x+bw.y+bw.z;vec2 ux=vSp.zy*sS,uy=vSp.xz*sS+.37,uz=vSp.xy*sS+.71;vec4 tA=texture2D(sA,ux)*bw.x+texture2D(sA,uy)*bw.y+texture2D(sA,uz)*bw.z;vec4 nx=texture2D(sN,ux),ny=texture2D(sN,uy),nz=texture2D(sN,uz);vec4 tN=nx*bw.x+ny*bw.y+nz*bw.z;vec3 dN=vec3(0.,nx.y*2.-1.,nx.x*2.-1.)*bw.x+vec3(ny.x*2.-1.,0.,ny.y*2.-1.)*bw.y+vec3(nz.x*2.-1.,nz.y*2.-1.,0.)*bw.z;`;
s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vSp;varying vec3 vSn;uniform sampler2D sA,sN;uniform float sS,sB,sW,gT;uniform vec3 sG,sR;${o.world?'':'\nuniform mat3 normalMatrix;'}`)
.replace('#include <map_fragment>',`${tri}
vec3 tc=tA.rgb*tA.rgb*1.667;${o.world?'float mac=texture2D(sN,vSp.xz*sS*.137+.2).a*.6+texture2D(sN,vSp.xz*sS*.061+.6).a*.4;tc*=mix(.62,1.3,smoothstep(.25,.75,mac));':'float mac=.5;'}
${o.wet?'float pud=smoothstep(.5,.64,texture2D(sN,vSp.zx*sS*.093+.13).a+(.5-tN.a)*.35)*sW;tc*=1.-pud*.45;dN*=1.-pud*.92;':''}
diffuseColor.rgb*=tc*mix(.5,1.12,smoothstep(.05,.7,tN.a));`)
.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor*mix(.45,1.45,tN.b),.04,1.);${o.wet?'roughnessFactor=mix(roughnessFactor,.05,pud);':''}`)
.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
normal=normalize(normal+${o.world?'(viewMatrix*vec4(dN*sB,0.)).xyz':'normalize(normalMatrix*(dN+1e-5))*length(dN)*sB'});`)
.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
${o.glow?'totalEmissiveRadiance+=sG*tA.a*(.75+.35*sin(gT*1.3+vSp.x*.7+vSp.z*.9));':''}
${o.rim?'{float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=sR*fr*fr*fr*(.35+.65*clamp(normal.y,0.,1.));}':''}
${o.ice?'{float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=diffuse*(.1+.75*fr*fr)*(.6+tN.a*.7);}':''}`)};return m}
// ---- the picture: scene, then depth shading with light shafts, glow, colour and edges
const AIR_FS=`precision highp float;varying vec2 vUv;uniform sampler2D tD;uniform mat4 iP,iV;uniform vec2 px;uniform float nf0,nf1,rad,gT,aoOn,mistA;uniform vec3 eye,mistC;uniform vec4 Lp[6];uniform vec3 Lc[6];`+NOISE+`
float dz(vec2 u){float z=texture2D(tD,u).x*2.-1.;return 2.*nf0*nf1/(nf1+nf0-z*(nf1-nf0));}
vec3 vp(vec2 u){float d=dz(u);vec4 c=iP*vec4(u*2.-1.,-1.,1.);vec3 r=c.xyz/c.w;return r*(d/-r.z);}
void main(){float d=dz(vUv);vec3 p=vp(vUv);float ao=1.;
if(aoOn>.5&&d<nf1*.9){vec3 r=vp(vUv+vec2(px.x,0)),l=vp(vUv-vec2(px.x,0)),u=vp(vUv+vec2(0,px.y)),b=vp(vUv-vec2(0,px.y));vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(u.z-p.z)<abs(p.z-b.z)?u-p:p-b;vec3 n=normalize(cross(dx,dy));
float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.;float sr=rad/d;
for(int i=0;i<12;i++){float k=(float(i)+.5)/12.;float a=an+float(i)*2.3999632;vec2 q=vUv+vec2(cos(a),sin(a)*px.y/px.x)*sr*sqrt(k);vec3 v=vp(q)-p;float len=length(v);o+=max(0.,dot(n,v)/(len+.001)-.12)*smoothstep(1.7,.25,len);}
ao=clamp(1.-o/12.*2.1,0.,1.);}
vec3 wd=normalize((iV*vec4(normalize(p),0.)).xyz);float t=min(length(p),60.);vec3 s=vec3(0);
for(int i=0;i<6;i++){if(Lp[i].w<=0.)continue;vec3 q=eye-Lp[i].xyz;float b=dot(wd,q),c=dot(q,q),k=1./sqrt(max(c-b*b,0.)+.12);float l=k*(atan((t+b)*k)-atan(b*k));s+=Lc[i]*l*Lp[i].w;}
vec3 w=eye+wd*t;vec2 m=w.xz*.35;float mist=fbm(m+vec2(gT*.05,gT*.03),64.)*fbm(m*1.7-vec2(gT*.04,0.)+9.,64.)*3.2;s+=mistC*mist*exp(-max(w.y,0.)*1.1)*mistA*smoothstep(4.,14.,t);
gl_FragColor=vec4(s,ao);}`;
const DOWN_FS=`precision highp float;varying vec2 vUv;uniform sampler2D t0;uniform vec2 px;uniform float first;
vec3 g(vec2 o){vec3 c=min(texture2D(t0,vUv+o*px).rgb,vec3(24.));if(first>.5){float b=max(c.r,max(c.g,c.b));c*=smoothstep(.9,2.4,b);c/=1.+b*.04;}return c;}
void main(){vec3 c=g(vec2(0))*.25;c+=(g(vec2(1,1))+g(vec2(-1,1))+g(vec2(1,-1))+g(vec2(-1,-1)))*.125;c+=(g(vec2(2,0))+g(vec2(-2,0))+g(vec2(0,2))+g(vec2(0,-2)))*.0625;gl_FragColor=vec4(c,1.);}`;
const UP_FS=`precision highp float;varying vec2 vUv;uniform sampler2D t0,t1;uniform vec2 px;uniform float k;
void main(){vec3 c=texture2D(t0,vUv).rgb*4.;c+=(texture2D(t0,vUv+vec2(px.x,0)).rgb+texture2D(t0,vUv-vec2(px.x,0)).rgb+texture2D(t0,vUv+vec2(0,px.y)).rgb+texture2D(t0,vUv-vec2(0,px.y)).rgb)*2.;c+=texture2D(t0,vUv+px).rgb+texture2D(t0,vUv-px).rgb+texture2D(t0,vUv+vec2(px.x,-px.y)).rgb+texture2D(t0,vUv+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(texture2D(t1,vUv).rgb+c/16.*k,1.);}`;
const FIN_FS=`precision highp float;varying vec2 vUv;uniform sampler2D tS,tA,tB,tD;uniform vec2 px,ax;uniform float expo,bloom,gT,nf0,nf1,hurt;uniform vec3 gLow,gHigh;
vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return a/b;}
vec3 aces(vec3 c){c*=expo/.6;c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=fit(c);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
float dz(vec2 u){float z=texture2D(tD,u).x*2.-1.;return 2.*nf0*nf1/(nf1+nf0-z*(nf1-nf0));}
void main(){vec3 c=texture2D(tS,vUv).rgb;float d=dz(vUv),ws=0.;vec4 a=vec4(0);
for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*ax,u=vUv+o;float w=1./(.02+abs(dz(u)-d)*3.);a+=texture2D(tA,u)*w;ws+=w;}a/=ws;
c*=mix(1.,a.a,.92);c+=a.rgb;c+=texture2D(tB,vUv).rgb*bloom;
c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c*gHigh,c*gHigh+gLow*(1.-l)*(1.-l),1.);c=mix(vec3(l),c,.97);
vec2 v=vUv-.5;c*=1.-smoothstep(.28,.95,length(v*vec2(1.,1.05)))*.62;c=mix(c,vec3(.45,.02,.01),hurt*smoothstep(.2,.8,length(v)));
c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));c+=(h_(gl_FragCoord.xy+gT*60.)-.5)*.018;gl_FragColor=vec4(c,dot(c,vec3(.299,.587,.114)));}`.replace('vec3 fit(','float h_(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\nvec3 fit(');
const AA_FS=`precision highp float;varying vec2 vUv;uniform sampler2D t0;uniform vec2 px;
void main(){vec4 m=texture2D(t0,vUv);float nw=texture2D(t0,vUv+vec2(-1,-1)*px).a,ne=texture2D(t0,vUv+vec2(1,-1)*px).a,sw=texture2D(t0,vUv+vec2(-1,1)*px).a,se=texture2D(t0,vUv+vec2(1,1)*px).a;
float lo=min(m.a,min(min(nw,ne),min(sw,se))),hi=max(m.a,max(max(nw,ne),max(sw,se)));if(hi-lo<max(.035,hi*.1)){gl_FragColor=vec4(m.rgb,1.);return;}
vec2 dir=vec2((sw+se)-(nw+ne),(nw+sw)-(ne+se));float r=max((nw+ne+sw+se)*.03125,.0078125);dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+r),-8.,8.)*px;
vec3 A=.5*(texture2D(t0,vUv+dir*(1./3.-.5)).rgb+texture2D(t0,vUv+dir*(2./3.-.5)).rgb);vec3 B=A*.5+.25*(texture2D(t0,vUv-dir*.5).rgb+texture2D(t0,vUv+dir*.5).rgb);float lb=dot(B,vec3(.299,.587,.114));gl_FragColor=vec4(lb<lo||lb>hi?A:B,1.);}`;
function gxInit(r){GX.r=r;GX.qs=new THREE.Scene();GX.qc=new THREE.Camera();GX.quad=new THREE.Mesh(new THREE.PlaneBufferGeometry(2,2),null);GX.quad.frustumCulled=false;GX.qs.add(GX.quad);
if(!r.capabilities)return;const gl=r.getContext();GX.gen=pass(SURF_FS,{kind:{value:0},pass_:{value:0}});
if(!r.capabilities.isWebGL2||!r.extensions.get('EXT_color_buffer_float'))return;
const v2=()=>({value:new THREE.Vector2()}),nil=()=>({value:null}),f=(v=0)=>({value:v});
GX.air=pass(AIR_FS,{tD:nil(),iP:{value:new THREE.Matrix4()},iV:{value:new THREE.Matrix4()},px:v2(),nf0:f(),nf1:f(),rad:f(.9),gT:GX.time,aoOn:f(1),mistA:f(1),eye:{value:new THREE.Vector3()},mistC:{value:new THREE.Color()},Lp:{value:Array.from({length:6},()=>new THREE.Vector4())},Lc:{value:Array.from({length:6},()=>new THREE.Color())}});
GX.down=pass(DOWN_FS,{t0:nil(),px:v2(),first:f()});GX.up=pass(UP_FS,{t0:nil(),t1:nil(),px:v2(),k:f(1)});
GX.fin=pass(FIN_FS,{tS:nil(),tA:nil(),tB:nil(),tD:nil(),px:v2(),ax:v2(),expo:f(1),bloom:f(.55),gT:GX.time,nf0:f(),nf1:f(),hurt:f(),gLow:{value:new THREE.Color()},gHigh:{value:new THREE.Color(1,1,1)}});
GX.aa=pass(AA_FS,{t0:nil(),px:v2()});
// make sure this device can really draw to such a picture before relying on it
const t=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType});r.setRenderTarget(t);const good=gl.checkFramebufferStatus(gl.FRAMEBUFFER)==gl.FRAMEBUFFER_COMPLETE;r.setRenderTarget(null);t.dispose();GX.ok=good}
function gxSize(w,h){const hf={type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:false},R_=(a,b,o)=>new THREE.WebGLRenderTarget(Math.max(1,a|0),Math.max(1,b|0),{...hf,...o});GX.rts?.forEach(t=>{t.depthTexture?.dispose();t.dispose()});
GX.w=w;GX.h=h;GX.s=R_(w,h,{depthBuffer:true});GX.s.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);GX.s.stencilBuffer=false;GX.half=R_(w/2,h/2);GX.d=[];GX.u=[];for(let i=0,a=w/2,b=h/2;i<6;i++,a/=2,b/=2){GX.d.push(R_(a,b));if(i<5)GX.u.push(R_(a,b))}GX.l=R_(w,h,{type:THREE.UnsignedByteType});GX.rts=[GX.s,GX.half,...GX.d,...GX.u,GX.l]}
const EXPO=.95;
function gxRender(){const{r,sc,cam}=W3,post=GX.ok&&GX.q>0;
if(GX.mode!==post){GX.mode=post;r.toneMapping=post?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;r.toneMappingExposure=EXPO;r.outputEncoding=post?THREE.LinearEncoding:THREE.sRGBEncoding;const redo=m=>{if(m)for(const q of[].concat(m))q.needsUpdate=true};sc.traverse(o=>redo(o.material));for(const k in MM_)redo(MM_[k]);for(const k in MELT)redo(MELT[k])}
if(!post){r.setRenderTarget?.(null);r.render(sc,cam);return}
const w=r.domElement.width,h=r.domElement.height;if(GX.w!=w||GX.h!=h)gxSize(w,h);
r.setRenderTarget(GX.s);r.clear();r.render(sc,cam);const L=LOOK[W3.realm??0],A=GX.air.uniforms;
A.tD.value=GX.s.depthTexture;A.iP.value.copy(cam.projectionMatrixInverse);A.iV.value.copy(cam.matrixWorld);A.px.value.set(2/w,2/h);A.nf0.value=cam.near;A.nf1.value=cam.far;A.aoOn.value=GX.q>1?1:0;A.rad.value=.62*h/w/Math.tan(cam.fov*Math.PI/360);A.eye.value.copy(cam.position);A.mistC.value.set(L.mote).lerp(new THREE.Color(L.sky),.5);A.mistA.value=L.mist??.09;
[...W3.fires,...W3.flash].forEach((l,i)=>{A.Lp.value[i]?.set(l.position.x,l.position.y,l.position.z,l.intensity*.0105);A.Lc.value[i]?.copy(l.color)});runPass(GX.air,GX.half);
let src=GX.s;GX.d.forEach((t,i)=>{const u=GX.down.uniforms;u.t0.value=src.texture;u.px.value.set(1/src.width,1/src.height);u.first.value=i?0:1;runPass(GX.down,t);src=t});
for(let i=4;i>=0;i--){const u=GX.up.uniforms;u.t0.value=src.texture;u.t1.value=GX.d[i].texture;u.px.value.set(1/src.width,1/src.height);u.k.value=.95;runPass(GX.up,GX.u[i]);src=GX.u[i]}
const F=GX.fin.uniforms;F.tS.value=GX.s.texture;F.tA.value=GX.half.texture;F.tB.value=src.texture;F.tD.value=GX.s.depthTexture;F.ax.value.set(1/w,1/h);F.expo.value=EXPO*(L.expo||1);F.bloom.value=.075;F.nf0.value=cam.near;F.nf1.value=cam.far;F.hurt.value=Math.max(0,hurt)*.2;F.gLow.value.set(L.shade||L.fog).multiplyScalar(.4);F.gHigh.value.setRGB(1,1,1);runPass(GX.fin,GX.l);
GX.aa.uniforms.t0.value=GX.l.texture;GX.aa.uniforms.px.value.set(1/w,1/h);runPass(GX.aa,null)}
// ---- how much detail this device can take. Auto starts high and settles where the game stays smooth
const gfxAuto=()=>S.gfx==null;
function setQuality(q){GX.q=Math.max(0,Math.min(3,q));if(W3){W3.w=0;const n=GX.q>1?2048:1024;if(W3.sun.shadow.mapSize.x!=n){W3.sun.shadow.mapSize.set(n,n);W3.sun.shadow.map?.dispose();W3.sun.shadow.map=null}}dirty=true}
const pixels=q=>Math.min(q,[1,1,1.5,2][GX.q])*(GX.shrink||1);
function gxPace(ms){if(!gfxAuto()||document.hidden||ms>400)return;GX.fps+=(1000/Math.max(4,ms)-GX.fps)*.04;GX.age=(GX.age||0)+1;if(GX.age<150)return;
if(GX.fps<(GX.q>1?40:28)){GX.age=0;GX.fps=60;if((GX.shrink||1)>.8&&GX.q>1){GX.shrink=.75;W3.w=0}else if(GX.q>0){GX.shrink=1;S.gfxQ=GX.q-1;setQuality(GX.q-1)}}}
