// ======== effects: everything is drawn in the scene, so it glows, lights the room and passes behind things
// additive energy goes in one mesh, smoke and marks in another. Both are refilled every frame
const FXV='attribute vec4 tint;attribute vec4 info;varying vec4 c;varying vec4 i;varying float d;void main(){c=tint;i=info;vec4 v=viewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}';
const FXF=NOISE+`
varying vec4 c;varying vec4 i;varying float d;uniform float T;
void main(){float k=floor(i.z+.5),s=i.w;vec2 u=i.xy;vec3 o=c.rgb;float a=0.;
if(k<.5){float x=abs(u.x),n=.75+.5*n2(vec2(u.y*9.-T*7.,x*2.+s*17.),512.);a=exp(-x*x*9.)*.7*n+exp(-x*x*70.)*1.6;o=mix(o,vec3(1.)*max(o.r,max(o.g,o.b)),exp(-x*x*90.)*.75);a*=1.-smoothstep(.8,1.,x);}
else if(k<1.5){float r=length(u);a=pow(max(0.,1.-r),2.6)+exp(-r*r*40.)*1.2;o=mix(o,vec3(1.)*max(o.r,max(o.g,o.b)),exp(-r*r*60.)*.7);}
else if(k<2.5){float r=length(u),q=atan(u.y,u.x),n=fbm(vec2(q*3.+s*9.,r*5.-T*1.6)+50.,512.),e=(r-.88+n*.1-.05)*19.;a=exp(-e*e)*(.9+n)+smoothstep(.35,.9,r)*smoothstep(.95,.86,r)*(.02+.34*n*n);a*=step(r,1.);}
else if(k<3.5){vec2 q=u;q.y=q.y*.5+.5;float n=fbm(vec2(q.x*1.6+s*11.,q.y*1.5-T*1.9)+40.,512.),n1=fbm(vec2(q.x*3.4+s*5.,q.y*3.-T*3.2)+70.,512.);q.x+=(n-.5)*.75*q.y;float w=mix(.55,.05,pow(q.y,.8));float f=1.-smoothstep(w*.25,w,abs(q.x));f*=smoothstep(0.,.1,q.y)*smoothstep(1.02,.3,q.y+n1*.45);a=f*1.5;o=mix(o*vec3(.9,.35,.3),mix(o,vec3(1.6,1.45,1.)*max(o.r,max(o.g,o.b)),.55),smoothstep(.25,.95,f*(1.1-q.y*.5)));}
else if(k<4.5){vec2 q=abs(u);float x=max(0.,1.-q.x),y=max(0.,1.-q.y);a=pow(x,3.)*exp(-q.y*q.y*300.)+pow(y,3.)*exp(-q.x*q.x*300.)+pow(max(0.,1.-length(u)),4.)*1.4;}
else if(k<5.5){float e=(u.x+1.)*.5,n=n2(vec2(e*16.,u.y*2.5-T*2.+s*9.),512.);a=pow(e,2.4)*(.45+n*.9)+exp(-pow((e-.93)*26.,2.))*2.4;a*=smoothstep(1.,.97,e);o=mix(o,vec3(1.)*max(o.r,max(o.g,o.b)),smoothstep(.86,.95,e)*.7);}
else if(k<6.5){float r=length(u),n=fbm(u*1.5+vec2(s*31.,s*17.-T*.12)+60.,512.);a=smoothstep(1.,.15,r+(n-.5)*1.1)*(.35+n*.8);o*=.55+n*.75+u.y*.18;}
else if(k<7.5){float r=length(u),n=fbm(u*3.+s*23.+60.,512.);a=smoothstep(1.,.2,r+(n-.5)*.9);}
else if(k<9.5){float r=length(u),n=fbm(u*1.8+vec2(s*31.,s*17.-T*.9)+60.,512.),f=smoothstep(1.,.1,r+(n-.5)*1.5);a=f*1.3;o=mix(o*vec3(.8,.22,.16),mix(o,vec3(1.5,1.3,.9)*max(o.r,max(o.g,o.b)),.5),smoothstep(.35,1.,f*(.5+n)));}
else{float r=length(u);a=smoothstep(1.,.6,r);o*=.6+.8*smoothstep(.5,-.6,length(u-vec2(-.3,.4)));}
gl_FragColor=vec4(o*EN,a*c.a);}`;
const FXMAX=3600;
function batch(add_){const g=new THREE.BufferGeometry(),n=FXMAX*4,ix=new Uint16Array(FXMAX*6);for(let i=0;i<FXMAX;i++)ix.set([0,1,2,0,2,3].map(v=>v+i*4),i*6);
const pos=new Float32Array(n*3),tint=new Float32Array(n*4),info=new Float32Array(n*4);for(const[k,a,s]of[['position',pos,3],['tint',tint,4],['info',info,4]]){const b=new THREE.BufferAttribute(a,s);b.setUsage?.(THREE.DynamicDrawUsage);g.setAttribute(k,b)}g.setIndex(new THREE.BufferAttribute(ix,1));
const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{T:GX.time},vertexShader:FXV,fragmentShader:FXF,transparent:true,depthWrite:false,side:THREE.DoubleSide,defines:{EN:add_?'.42':'1.'},blending:add_?THREE.AdditiveBlending:THREE.NormalBlending}));m.frustumCulled=false;m.renderOrder=add_?6:5;return{m,g,pos,tint,info,n:0}}
let BA=null,BN=null,EYE=[0,0,0],RT=[1,0,0],UP=[0,1,0];
const LC={},rgb=c=>LC[c]??=(q=>[q.r,q.g,q.b])(new THREE.Color(c));
// one four-cornered piece. uv runs -1..1 across and along
function quad(b,p,uv,c,e,a,kind,seed){if(b.n>=FXMAX)return;const i=b.n++*4;for(let k=0;k<4;k++){const j=i+k;b.pos[j*3]=p[k][0];b.pos[j*3+1]=p[k][1];b.pos[j*3+2]=p[k][2];b.tint[j*4]=c[0]*e;b.tint[j*4+1]=c[1]*e;b.tint[j*4+2]=c[2]*e;b.tint[j*4+3]=Array.isArray(a)?a[k]:a;b.info[j*4]=uv[k][0];b.info[j*4+1]=uv[k][1];b.info[j*4+2]=kind;b.info[j*4+3]=seed}}
const FULL=[[-1,-1],[1,-1],[1,1],[-1,1]];
function sprite(b,x,y,z,s,c,e,a,kind,seed=0,rot=0,sy=s){const C=Math.cos(rot),S_=Math.sin(rot);if(s>.55&&y<s&&kind!=3)a=FULL.map(([u,v])=>{const q=y+UP[1]*(u*S_+v*C)*sy+RT[1]*(u*C-v*S_)*s;return a*Math.max(0,Math.min(1,(q+s*.12)/(s*.9)))});quad(b,FULL.map(([u,v])=>{const p=(u*C-v*S_)*s,q=(u*S_+v*C)*sy;return[x+RT[0]*p+UP[0]*q,y+RT[1]*p+UP[1]*q,z+RT[2]*p+UP[2]*q]}),FULL,c,e,a,kind,seed)}
const decal=(b,x,z,r,c,e,a,kind,seed=0,y=.06)=>quad(b,[[x-r,y,z-r],[x+r,y,z-r],[x+r,y,z+r],[x-r,y,z+r]],FULL,c,e,a,kind,seed);
// a glowing strip through any points, turned to face the camera, or lying flat
function ribbon(pts,w,c,e,a,flat,seed=0,taper=1){const n=pts.length;if(n<2)return;let L=null,La=0,Lv=0;for(let i=0;i<n;i++){const p=pts[i],q=pts[Math.min(n-1,i+1)],o=pts[Math.max(0,i-1)],d=[q[0]-o[0],q[1]-o[1],q[2]-o[2]],v=flat?[0,1,0]:[EYE[0]-p[0],EYE[1]-p[1],EYE[2]-p[2]];
let s=[d[1]*v[2]-d[2]*v[1],d[2]*v[0]-d[0]*v[2],d[0]*v[1]-d[1]*v[0]];const l=Math.hypot(...s)||1,u=i/(n-1),k=w*(taper==2?u:taper==1?Math.min(1,Math.min(u,1-u)*6+.15):1)/l;s=[s[0]*k,s[1]*k,s[2]*k];const E=[[p[0]-s[0],p[1]-s[1],p[2]-s[2]],[p[0]+s[0],p[1]+s[1],p[2]+s[2]]],A=typeof a=='function'?a(u):a;
if(L)quad(BA,[L[0],L[1],E[1],E[0]],[[-1,Lv],[1,Lv],[1,u],[-1,u]],c,e,[La,La,A,A],0,seed);L=E;La=A;Lv=u}}
// ---- loose bits: sparks, smoke, embers, drops of blood
let SP=[];
function spit(o){if(SP.length<(GX.q>1?700:320))SP.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,drag:0,life:.8,age:0,s:.1,grow:0,c:[1,1,1],e:3,a:1,kind:1,seed:Math.random(),rot:Math.random()*6.28,spin:0,floor:0,...o})}
const rn=(a,b)=>a+Math.random()*(b-a);
function sparks3(x,y,z,n,speed,size,col,o={}){const c=rgb(col);n*=calm()?.45:GX.q>1?1:.6;for(let i=0;i<n;i++){const a=rn(0,6.283),v=speed*rn(.3,1),up=speed*rn(.15,.95);spit({x,y,z,vx:Math.cos(a)*v,vy:up,vz:Math.sin(a)*v,g:12,drag:1.1,life:rn(.35,.95),s:size*rn(.5,1.2),c,e:6,kind:0,...o})}}
function smoke3(x,y,z,n,size,col,o={}){const c=rgb(col);for(let i=0;i<n;i++){const a=rn(0,6.283),v=rn(.3,1)*size;spit({x:x+Math.cos(a)*v*.5,y:y+rn(0,.4),z:z+Math.sin(a)*v*.5,vx:Math.cos(a)*v*1.3,vy:rn(.3,1.2),vz:Math.sin(a)*v*1.3,drag:2.2,life:rn(.7,1.5),s:size*rn(.45,.8),grow:size*.9,c,e:1,a:.42,kind:6,spin:rn(-.6,.6),...o})}}
const embers3=(x,y,z,n,col,o={})=>{const c=rgb(col);for(let i=0;i<n;i++)spit({x:x+rn(-.5,.5),y:y+rn(0,.8),z:z+rn(-.5,.5),vx:rn(-.7,.7),vy:rn(.8,2.6),vz:rn(-.7,.7),g:-.6,drag:.7,life:rn(.7,1.7),s:rn(.035,.085),c,e:9,kind:1,sway:1,...o})};
const burst=(v,c,n)=>{if(W3)sparks3(v.x/30,1.4,v.y/30,n*1.6,5.5,.05,c)};
// blood, dust or sparks, by what was struck
const FLESH={1:'#cbbfa4',3:'#8a8f9c',9:'#8f9c9a',11:'#5a4844',17:'#a8d0e4',35:'#c8bcd4',10:'#58d0e8',19:'#8a4ab8',37:'#6a3aa8',5:'#7a9a30',6:'#4a86a0',13:'#8ab83a',7:'#7a9a3a',8:'#d8c890',14:'#d8c090',16:'#7fb4d0'};
function gore(m,n){const c=FLESH[m.ok]||'#7a0c0a',x=m.x/30,z=m.y/30,dx=x-hx/30,dz=z-hy/30,l=Math.hypot(dx,dz)||1,q=rgb(c);for(let i=0;i<n;i++)spit({x,y:rn(1,1.8),z,vx:dx/l*rn(1,5)+rn(-1.6,1.6),vy:rn(1,4.5),vz:dz/l*rn(1,5)+rn(-1.6,1.6),g:15,drag:.4,life:rn(.4,.8),s:rn(.03,.09),c:q,e:1,a:1,kind:8,floor:1});if(n>4)smoke3(x,1.1,z,2,.5,c,{a:.3,life:.5})}
// ---- light thrown by spells
function light3(x,y,z,col,power,dur=.4){if(!W3?.flash)return;const l=W3.flash.reduce((a,b)=>a.left<b.left?a:b);l.position.set(x,y,z);l.color.set(col);l.pw=power*(calm()?.2:.34);l.dur=l.left=dur}
// ---- spikes of ice and rock: real, lit shapes that burst up and crumble
const SPK={};let spikes=[];
function spikePool(k){return SPK[k]??=(()=>{const m=new THREE.InstancedMesh(k=='ice'?shape('spi',()=>cluster_(4,1.05,2)):shape('spr',()=>cluster_(5,1.5,7)),k=='ice'?M('ice','#5fa8d0'):M('stone','#7a6654'),110);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.count=0;m.o=new THREE.Object3D();W3.sc.add(m);return m})()}
const spike3=(k,x,z,h,w,dur,delay=0,lx=0,lz=0)=>{if(spikes.length<200)spikes.push({k,x,z,h,w,dur,t:-delay,lx,lz,r:rn(0,6.28)})};
function drawSpikes(dt){for(const k in SPK)SPK[k].count=0;spikes=spikes.filter(s=>{s.t+=dt;if(s.t<0)return true;const k=s.t/s.dur;if(k>=1){if(s.k=='ice')sparks3(s.x,s.h*.4,s.z,2,2.5,.035,'#dff6ff',{e:4});return false}const m=spikePool(s.k);if(m.count>=110)return true;const up=Math.min(1,s.t/.09),o=m.o,back=k>.75?(k-.75)*4:0,g=up*(1+.12*Math.sin(up*3.14));o.position.set(s.x,(s.k=='ice'?.42:.36)*s.h*g-back*s.h*1.1-(1-up)*.6,s.z);o.rotation.set(s.lz,s.r,-s.lx);o.scale.set(s.w,s.h*g,s.w);o.updateMatrix();m.setMatrixAt(m.count++,o.matrix);return true});for(const k in SPK){SPK[k].instanceMatrix.needsUpdate=true;SPK[k].visible=SPK[k].count>0}}
// the later a skill unlocks, the bigger its show
const POWER=[1,1.05,1.1,1.45,1.8,2.2,2.7,3.2,3.9];
let FL=[],shake=0,clock=0,lastBig=[],anim=null;
const calm=()=>S.calm??!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const flare=(dur,draw,delay=0)=>{if(FL.length<150)FL.push({t:-delay,dur,draw})};
const ease1=k=>1-(1-k)*(1-k)*(1-k);
const ring3=(x,z,r,col,o={})=>flare(o.dur||.6,k=>decal(BA,x,z,Math.max(.05,r*(o.inward?1-k:ease1(k))),rgb(col),(o.e||3.2)*.8*(1-k*.6),(1-k)*(1-k*.4),2,x*.7+(o.seed||0)),o.delay||0);
const glow3=(x,y,z,s,col,o={})=>flare(o.dur||.3,k=>sprite(BA,x,y,z,s*(.6+.6*ease1(k)),rgb(col),(o.e||6)*(1-k),1-k,o.kind??1,0,o.rot||0),o.delay||0);
const scorch=(x,z,r,col,o={})=>flare(o.dur||2.4,k=>decal(BN,x,z,r,rgb(col),1,(o.a||.62)*(k<.08?k/.08:1-(k-.08)/.92),7,x+z,.045),o.delay||0);
const pillar3=(x,z,h,w,col,o={})=>flare(o.dur||.55,k=>{const t=Math.min(1,k*5);ribbon([[x,0,z],[x,h*t*.35,z],[x,h*t*.7,z],[x,h*t,z]],w*(1-k*.75),rgb(col),(o.e||4)*(1-k*.4),u=>(1-k)*(1-u*u),0,x,0)},o.delay||0);
// a blade's path through the air: bright outer edge, trailing light inside
function slash3(cx,cy,cz,r,from,sweep,col,o={}){const tx=o.tilt||0,ax=o.axis??from+sweep/2,wd=o.w||.62,N_=22;flare(o.dur||.3,k=>{const hd=from+sweep*Math.min(1,k*1.9),tl=from+sweep*Math.max(0,k*1.7-.7),R_=r*(1+k*.08),ca=Math.cos(ax),sa=Math.sin(ax),st=Math.sin(tx),ct=Math.cos(tx);
const at=(a,q)=>{const x=Math.cos(a)*q,z=Math.sin(a)*q,f=x*ca+z*sa,s=-x*sa+z*ca;return[cx+f*ca-s*ct*sa,cy+s*st,cz+f*sa+s*ct*ca]};let P0=null;for(let i=0;i<=N_;i++){const u=i/N_,a=tl+(hd-tl)*u,q=[at(a,R_*(1-wd*Math.sin(u*2.6+.35))),at(a,R_)],al=(1-k*k)*Math.pow(u,1.4);if(P0)quad(BA,[P0.q[0],P0.q[1],q[1],q[0]],[[-1,P0.u],[1,P0.u],[1,u],[-1,u]],rgb(col),o.e||3.6,[P0.al,P0.al,al,al],5,from);P0={q,u,al}}},o.delay||0)}
const jag=(a,b,n,off)=>Array.from({length:n+1},(_,k)=>{const e=k&&k<n?off:0,u=k/n;return[a[0]+(b[0]-a[0])*u+rn(-e,e),a[1]+(b[1]-a[1])*u+rn(-e,e)*.7,a[2]+(b[2]-a[2])*u+rn(-e,e)]});
// lightning: the path jumps a few times before it dies
function bolt3(a,b,w,col,o={}){let pts=null,forks=[],last=-1;const n=o.n||12,off=o.off??.5;flare(o.dur||.34,k=>{const step=k*4|0;if(step!=last){last=step;pts=jag(a,b,n,off);forks=Array.from({length:o.forks??2},()=>{const i=2+R(n-4),p=pts[i];return jag(p,[p[0]+rn(-1.6,1.6),p[1]-rn(.6,2),p[2]+rn(-1.6,1.6)],5,off*.5)})}const f=(1-k)*(step%2?.55:1);ribbon(pts,w,rgb(col),5,f,0,step,0);for(const q of forks)ribbon(q,w*.45,rgb(col),5,u=>f*(1-u),0,step,1)},o.delay||0)}
const crack3=(x,z,r,n,w,col,o={})=>{for(let i=0;i<n;i++){const a=i/n*6.283+rn(-.25,.25),l=r*rn(.55,1),pts=jag([x,.07,z],[x+Math.cos(a)*l,.07,z+Math.sin(a)*l],8,.24).map(p=>[p[0],.07,p[2]]);flare(o.dur||1.1,k=>{const m=Math.max(2,Math.ceil(9*Math.min(1,k*6)));ribbon(pts.slice(0,m),w*(1-k*.5),rgb(col),(o.e||4.5)*(1-k*.6),u=>(1-k)*(1-u*.6),1,i,0)},(o.delay||0)+rn(0,.05))}};
// a bolt of light that flies from the hero to its target, then calls land()
function missile(from,to,size,col,o={}){const c=rgb(col),side=o.side||0,lift=o.lift||0,dx=to[0]-from[0],dz=to[2]-from[2],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,spot=u=>{const q=Math.max(0,Math.min(1,u)),b=Math.sin(q*3.14159);return[from[0]+dx*q+nx*side*b,from[1]+(to[1]-from[1])*q+lift*b,from[2]+dz*q+nz*side*b]};let hit=false;flare(o.dur||.3,k=>{const h=k*1.35,pts=[];for(let i=0;i<12;i++)pts.push(spot(h-(11-i)*(o.tail||.045)));ribbon(pts,size*.9,c,o.e||5,1-Math.max(0,h-1)*2.5,0,side,2);if(h<1){const p=pts[11];sprite(BA,p[0],p[1],p[2],size*2.6,c,3.2,1,1);if(o.head)sprite(BA,p[0],p[1],p[2],size*3.4,c,4,1,4,0,k*6);if(o.trail&&Math.random()<.7)o.trail(p)}else if(!hit){hit=true;o.land?.()}},o.delay||0)}
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),hitFace=m=>Math.atan2(m.x-hx,m.y-hy);
const heart=()=>[hx/30,1.55,hy/30],mark_=m=>[m.x/30,mon.boss?2.1:1.25,m.y/30];
// ---- one effect per skill, on every hit
const FX=[
// Heavy Blow
(m,c)=>{const[x,y,z]=mark_(m),f=Math.atan2(z-hy/30,x-hx/30);slash3(hx/30,1.5,hy/30,2.1,f-1.9,2.7,c,{tilt:1.15,axis:f,w:.5,dur:.26});flare(.02,()=>{ring3(x,z,1.7,c,{dur:.4});sparks3(x,.4,z,9,5,.05,c);smoke3(x,.15,z,2,.55,'#8a7a66')},.09)},
// Rapid Cuts
(m,c)=>{const[x,y,z]=mark_(m),f=Math.atan2(z-hy/30,x-hx/30),e=Math.random()<.5?-1:1;for(const s of[e,-e])slash3(hx/30,1.45,hy/30,2.15,f-s*1.4,s*2.6,c,{tilt:s*.55,axis:f,w:.34,dur:.2,delay:s==e?0:.07});sparks3(x,y,z,6,6,.035,c)},
// Cinder Bolt
(m,c)=>{const t=mark_(m);missile(heart(),t,.2,c,{lift:1.1,dur:.34,tail:.035,trail:p=>{embers3(p[0],p[1]-.4,p[2],1,'#ff7a1a',{s:.05});if(R(2))spit({x:p[0],y:p[1],z:p[2],drag:1,life:.3,s:.2,grow:.3,c:rgb('#ff5a10'),e:3,kind:1})},land(){glow3(...t,1.6,'#ff8a2c',{dur:.35});sparks3(...t,10,6,.05,'#ffb040');smoke3(...t,2,.6,'#3a2a24');light3(...t,'#ff7a20',9,.35)}})},
// Split Arrow
(m,c)=>{const t=mark_(m);for(const s of[-1,0,1])missile(heart(),[t[0]+s*.35,t[1],t[2]+s*.2],.085,c,{side:s*1.1,dur:.24,tail:.06,head:1,land(){if(!s)glow3(...t,.8,c,{kind:4,dur:.22})}})},
// Whirling Steel
(m,c)=>{const q=rn(0,6.28);for(let i=0;i<2;i++)slash3(hx/30,.8+i*.75,hy/30,2.3,q+i*3.14,4.6,i?c:'#9fd8ff',{w:.3,dur:.34,tilt:.12*(i?1:-1)})},
// Frost Nova
(m,c)=>{const[x,,z]=mark_(m);ring3(x,z,2.6,c);for(let i=0;i<5;i++){const a=i*1.257+rn(0,.5);spike3('ice',x+Math.cos(a)*.95,z+Math.sin(a)*.95,rn(.7,1.15),.75,.75,i*.02,Math.cos(a)*.4,Math.sin(a)*.4)}smoke3(x,.2,z,2,.8,'#bfe8ff',{a:.25})},
// Storm Lance
(m,c)=>{const t=mark_(m);bolt3([t[0]+rn(-1,1),9,t[2]-1.5],[t[0],.1,t[2]],.2,c);bolt3(heart(),t,.1,'#e8d8ff',{off:.25,n:8,forks:0,dur:.2});sparks3(t[0],.3,t[2],7,6,.04,c);glow3(...t,1.3,c,{dur:.2});light3(t[0],2,t[2],c,8,.2)},
// Earthshatter
(m,c)=>{const[x,,z]=mark_(m),X=hx/30,Z=hy/30;for(let n=2;n<=6;n++){const u=n/6;spike3('rock',X+(x-X)*u+rn(-.2,.2),Z+(z-Z)*u+rn(-.2,.2),.45+n*.13,.5+n*.07,.6,n*.03,rn(-.3,.3),rn(-.3,.3))}smoke3(x,.2,z,3,.8,'#7a6450');sparks3(x,.3,z,8,6,.05,'#ff9a40')},
// Void Arrow
(m,c)=>{const t=mark_(m);missile(heart(),t,.2,c,{dur:.22,tail:.07,head:1,land(){ring3(t[0],t[2],2.2,c,{inward:1,dur:.35});flare(.35,k=>sprite(BN,t[0],t[1],t[2],1.1*Math.sin(k*3.14),[.004,0,.012],1,.95,7));light3(...t,c,7,.3)}})}];
// ---- and one great show, as often as its size allows
function bigFx(i,m){const soft=calm();if(clock-(lastBig[i]??-9)<.6+POWER[i]*.24)return;lastBig[i]=clock;const c=SKILLS[i][9],busy=FL.length>70,P=POWER[i]*(soft?.6:busy?.72:1),x=m.x/30,z=m.y/30,X=hx/30,Z=hy/30,f=Math.atan2(z-Z,x-X),many=n=>Math.max(1,Math.round(n*(soft?.5:busy?.65:1)));
if(!soft)shake=Math.max(shake,(P-1)*.1);cast(i==4||i==5?X:x,i==4||i==5?Z:z,c,1.1+P*.5);light3(x,2,z,c,7+P*5,.35+P*.08);
if(i==0){slash3(X,1.7,Z,2.9,f-2.1,3.2,c,{tilt:1.2,axis:f,dur:.36,e:5});flare(.02,()=>{ring3(x,z,3.4,c,{e:5});crack3(x,z,2.6,7,.09,c);sparks3(x,.3,z,26,8,.07,c);smoke3(x,.2,z,6,.9,'#8a7a66');scorch(x,z,1.7,'#1a1410')},.12)}
if(i==1){for(let k=0;k<many(6);k++){const a=rn(0,6.28),s=k%2?1:-1;slash3(x+rn(-.4,.4),rn(.9,2),z+rn(-.4,.4),rn(1.3,2.2),a,s*rn(2,3),k%3?c:'#ffffff',{tilt:rn(-1.2,1.2),w:.3,delay:k*.05,dur:.22})}sparks3(x,1.4,z,22,9,.045,c);glow3(x,1.4,z,2,c,{kind:4,delay:.1})}
if(i==2){glow3(x,1.2,z,3.4,'#ff8a2c',{dur:.45,e:8});ring3(x,z,3.6,'#ff6a1a',{e:5});for(let k=0;k<many(9);k++){const a=k*2.4,r=.3+k*.13;spit({x:x+Math.cos(a)*r,y:.7+k*.08,z:z+Math.sin(a)*r,vx:Math.cos(a)*1.6,vy:rn(1.5,3.4),vz:Math.sin(a)*1.6,drag:2.4,life:rn(.45,.8),s:rn(.55,.95),grow:.5,c:rgb(k%3?'#ff5a12':'#ffa030'),e:3.4,kind:9,rot:rn(0,6),spin:rn(-1,1)})}sparks3(x,1,z,34,9,.07,'#ffb040');embers3(x,.8,z,16,'#ff8a2a');smoke3(x,1,z,6,1.1,'#241a18',{vy:2,life:1.5,a:.5});scorch(x,z,1.9,'#0c0605')}
if(i==3){for(let k=0;k<many(13);k++){const a=f+(k-6)*.16,r=rn(7,10);missile([X,1.6,Z],[X+Math.cos(a)*r,.5,Z+Math.sin(a)*r],.09,k%3?c:'#eaffc0',{dur:.36,tail:.05,head:1,delay:Math.abs(k-6)*.012,land(){sparks3(X+Math.cos(a)*r,.4,Z+Math.sin(a)*r,3,4,.04,c)}})}ring3(X,Z,2.4,c);glow3(x,1.3,z,2.2,c,{kind:4,delay:.2})}
if(i==4){for(let k=0;k<many(9);k++)slash3(X,.45+(k%4)*.5,Z,1.7+k*.42,k*2.1,5.4,k%3?c:'#8fd8ff',{w:.2+.02*k,dur:.5,delay:k*.045,tilt:rn(-.14,.14),e:4});ring3(X,Z,6.4,c,{e:3,delay:.08});sparks3(X,1.1,Z,34,11,.05,c);smoke3(X,.2,Z,8,1.3,'#b8b0a4',{a:.24})}
if(i==5){ring3(X,Z,9.5,c,{e:4.5,dur:.8});ring3(X,Z,6.5,'#ffffff',{delay:.1,dur:.7});scorch(X,Z,6.6,'#cfeeff',{a:.5,dur:2.6});const n=many(18);for(let k=0;k<n;k++){const a=k/n*6.283+rn(-.08,.08),r=k%3==0?3.1:k%2?4.6:6.3;spike3('ice',X+Math.cos(a)*r,Z+Math.sin(a)*r,rn(1.1,2)*(k%3==0?.8:1),rn(.85,1.2),rn(1,1.4),r*.028,Math.cos(a)*.42,Math.sin(a)*.42)}smoke3(X,.4,Z,14,1.8,'#d8f2ff',{a:.3,life:1.6});sparks3(X,1,Z,34,11,.05,'#dff8ff',{g:4,e:5})}
if(i==6){const n=many(8);for(let k=0;k<=n;k++){const a=k?X+Math.cos(k*.8)*rn(2.5,7):x,b=k?Z+Math.sin(k*.8)*rn(2.5,7):z,d=k*.05;bolt3([a+rn(-1.5,1.5),13,b-2],[a,.08,b],k?.1:.24,k%2?c:'#cdb8ff',{delay:d,n:14,off:.6,forks:k?1:4,dur:k?.3:.45});flare(.02,()=>{ring3(a,b,k?1.7:4.2,c,{dur:.45,e:4.5});sparks3(a,.2,b,k?6:26,8,.05,c);scorch(a,b,k?.6:1.5,'#0a0612',{a:.7});if(!k)glow3(a,1,b,3,c,{dur:.3,e:5})},d)}crack3(x,z,3.4,7,.06,c)}
if(i==7){crack3(x,z,8.5,14,.15,'#ff7a20',{e:6,dur:1.6});crack3(x,z,5,9,.07,'#ffd060',{dur:1.3});for(const[r,d]of[[4.5,0],[7.5,.12],[10.5,.24]])ring3(x,z,r,c,{delay:d,e:3.6,dur:.75});const n=many(24);for(let k=0;k<n;k++){const a=k*2.4,r=1.4+Math.sqrt(k/n)*5.4;spike3('rock',x+Math.cos(a)*r,z+Math.sin(a)*r,rn(.9,2.1)*(1.25-r*.08),rn(.7,1.25),rn(.9,1.3),r*.035,Math.cos(a)*.35,Math.sin(a)*.35);if(k%3==0)pillar3(x+Math.cos(a)*r,z+Math.sin(a)*r,rn(2,4),.4,'#ff7a20',{delay:r*.04})}smoke3(x,.4,z,18,2,'#6a5644',{a:.45,life:1.8});sparks3(x,.3,z,46,12,.09,'#ffb050');scorch(x,z,3.8,'#120a06');glow3(x,.8,z,4,'#ff9a40',{e:8})}
if(i==8){const dx=Math.cos(f),dz=Math.sin(f),end=[x+dx*13,1.35,z+dz*13],st=[X-dx*.4,1.6,Z-dz*.4];flare(.55,k=>{const w=k<.12?k/.12:1-(k-.12)/.88;ribbon([st,[(st[0]+end[0])/2,1.45,(st[2]+end[2])/2],end],1.15*w,rgb(c),6,w,0,1,0);ribbon([st,[(st[0]+end[0])/2,1.45,(st[2]+end[2])/2],end],.42*w,[1,.85,1],9,w,0,2,0)});for(let k=0;k<many(4);k++)bolt3(st,end,.09,k%2?c:'#e8c8ff',{n:18,off:.6,forks:0,delay:k*.04,dur:.45});
for(let k=0;k<5;k++)ring3(x,z,7-k*.8,k%2?c:'#e0b0ff',{inward:1,delay:k*.06,dur:.4,e:3.4});flare(.5,k=>sprite(BN,x,1.6,z,2.1*Math.sin(Math.min(1,k*1.15)*3.14),[.003,0,.01],1,.97,7));
flare(.02,()=>{ring3(x,z,11,c,{e:6,dur:.9});ring3(x,z,7.5,'#ffffff',{e:3,dur:.6});pillar3(x,z,14,1.5,c,{e:6,dur:.7});sparks3(x,1.4,z,64,15,.07,c,{g:3,life:1.1});embers3(x,1,z,22,'#d08aff');smoke3(x,.8,z,12,1.9,'#1a0c2c',{a:.55,life:1.6});glow3(x,1.5,z,5.5,c,{e:10,dur:.45});light3(x,2.5,z,c,26,.6);scorch(x,z,3.6,'#06020c');if(!soft)shake=Math.max(shake,.4)},.42)}}
// a rune circle that bursts open under a heavy cast
function cast(x,z,col,size){if(!W3||P.length>60)return;const r=rune(col,.1);r.position.set(x,.07,z);P.push({m:r,t:1,rate:1.4,u:k=>{r.scale.setScalar(Math.max(.05,size*ease1(Math.min(1,k*2.2))));r.rotation.z=k*2.4;r.material.opacity=.9*(1-k*k)}})}
let lastBolt=[];
// every hit throws a wisp of light from the hero to the target
function comet(i,m){if(!W3||i<2||i==3||i==8||clock-(lastBolt[i]??-9)<(calm()?.6:.25))return;lastBolt[i]=clock;const c=SKILLS[i][9];missile(heart(),mark_(m),.07+POWER[i]*.018,c,{side:rn(-2.4,2.4),lift:rn(.6,2),dur:.34})}
// orbs circle the hero, one for every skill in use
function aura(){const X=hx/30,Z=hy/30,L=loadout();L.forEach((i,n)=>{const c=rgb(SKILLS[i][9]),spot=t=>{const a=t*(2.1+POWER[i]*.25)+n*6.2832/L.length;return[X+Math.cos(a)*1.5,1.45+Math.sin(t*3+n*2)*.35,Z+Math.sin(a)*1.5]},pts=[];for(let k=0;k<12;k++)pts.push(spot(clock-(11-k)*.034));ribbon(pts,.05+POWER[i]*.012,c,3.6,.85,0,n,2);const p=pts[11],s=.17+POWER[i]*.035;sprite(BA,...p,s*1.5,c,3,.9,1);sprite(BA,...p,s*.55,c,8,1,1)})}
function torches3(now){for(let i=0;i<W3.torches.length;i++){const[x,z]=W3.torches[i],d=Math.hypot(x-W3.cx,z-W3.cz);if(d>22)continue;const c=rgb(LOOK[W3.realm].flame),f=1+Math.sin(now/90+i*5)*.08;for(let k=0;k<3;k++)sprite(BA,x+Math.sin(k*2.1+i)*.07,1.34+.62*f-k*.09,z+Math.cos(k*2.1)*.05,.44-k*.09,c,3.2+k*1.4,.95,3,i*.37+k*.21,Math.sin(now/300+i)*.05,.72*f-k*.13);sprite(BA,x,1.8,z,1.7,c,.42*f,1,1);decal(BA,x,z,2.2,c,.22*f,1,1,0,.05);if(Math.random()<.035)embers3(x,1.5,z,1,LOOK[W3.realm].flame,{s:.045})}}
// all of it, once a frame
function drawFX(dt,now){if(!BA){BA=batch(true);BN=batch(false);W3.sc.add(BN.m,BA.m)}clock+=dt;shake*=Math.exp(-dt*7);const e=W3.cam.matrixWorld.elements;RT=[e[0],e[1],e[2]];UP=[e[4],e[5],e[6]];EYE=[e[12],e[13],e[14]];BA.n=BN.n=0;
torches3(now);if(S.name)aura();
const L_=FL;FL=[];const keep=L_.filter(f=>{f.t+=dt;if(f.t<0)return true;if(f.t>=f.dur&&f.seen)return false;f.seen=1;f.draw(Math.min(.999,f.t/f.dur));return f.t<f.dur});FL=keep.concat(FL);
SP=SP.filter(p=>{p.age+=dt;if(p.age>=p.life)return false;const k=p.age/p.life,q=Math.exp(-p.drag*dt);p.vx*=q;p.vz*=q;p.vy=p.vy*q-p.g*dt;if(p.sway){p.vx+=Math.sin(clock*4+p.seed*30)*dt*2.4;p.vz+=Math.cos(clock*3.4+p.seed*20)*dt*2}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.04){p.y=.04;if(p.floor){p.vx=p.vz=0}else{p.vy*=-.35;p.vx*=.7;p.vz*=.7}}p.rot+=p.spin*dt;const s=p.s+p.grow*k;
if(p.kind==0){const l=.035+.008*Math.hypot(p.vx,p.vy,p.vz);ribbon([[p.x-p.vx*l,p.y-p.vy*l,p.z-p.vz*l],[p.x,p.y,p.z]],s*1.6,p.c,p.e*(1-k*.5),(1-k)*p.a,0,p.seed,2)}else if(p.kind==6||p.kind==8)sprite(BN,p.x,p.y,p.z,s,p.c,1,p.a*(p.kind==6?Math.min(1,k*8)*(1-k):1-k*k*k),p.kind,p.seed,p.rot);else sprite(BA,p.x,p.y,p.z,s*(p.kind==1&&!p.grow?2.4:1),p.c,p.e*(1-k),(1-k)*p.a*Math.min(1,k*12),p.kind,p.seed,p.rot);return true});
drawSpikes(dt);for(const l of W3.flash){l.left=Math.max(0,l.left-dt);const k=l.left/(l.dur||1);l.intensity=l.pw*k*k}
for(const b of[BA,BN]){b.g.setDrawRange(0,b.n*6);for(const k of['position','tint','info']){const a=b.g.attributes[k];a.updateRange={offset:0,count:b.n*4*a.itemSize};a.needsUpdate=true}b.m.visible=b.n>0}}
// what still belongs on the flat overlay: the bar over a boss
function drawFlash(g,w,h){if(!(mon.boss&&V[0]&&V[0].o&&V[0].age>.3))return;const v=new THREE.Vector3(V[0].x/30,6.4,V[0].y/30).project(W3.cam),p=[(v.x+1)*w/2,Math.max(200,(1-v.y)*h/2)],bw=Math.min(150,w*.34),k=Math.max(0,mon.hp/mon.max);g.save();g.fillStyle='#0a0204d8';g.fillRect(p[0]-bw/2-2,p[1]-2,bw+4,12);const f=g.createLinearGradient(0,p[1],0,p[1]+8);f.addColorStop(0,'#ff8a6a');f.addColorStop(.5,'#c62a1c');f.addColorStop(1,'#6a0e0a');g.fillStyle=f;g.fillRect(p[0]-bw/2,p[1],bw*k,8);g.strokeStyle='#d8a85a';g.lineWidth=1.5;g.strokeRect(p[0]-bw/2-2,p[1]-2,bw+4,12);g.restore()}
function hitFx(d,i){const m=V[0];if(!m||T.length>30)return;swing=1;lastSkill=i;T.push({x:m.x/30+R(10)/10-.5,z:m.y/30,t:1,s:fmt(d),c:SKILLS[i][9],big:d>mon.max*.12});
if(!anim||anim.t<.45)anim={i,t:1};if(W3){if(clock-(m.bled||0)>.12){m.bled=clock;gore(m,3)}if(FL.length<110)FX[i](m,SKILLS[i][9]);comet(i,m);bigFx(i,m)}}
