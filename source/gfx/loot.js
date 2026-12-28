// what lies on the ground: a small real object, a pool of light and, for the best finds, a beam
Object.assign(PROP,{
lootsword(c){const g=new THREE.Group(),h=pivot(g,0,.1,-.3);W_.sword(h,{len:.85});h.rotation.set(0,0,1.45);add(g,ball(.05,10,8),M('glow',c),[0,.12,-.24]);return g},
lootorb(c){const g=new THREE.Group();add(g,ball(.13,20,14),M('gold','#e0b060'),[0,.16,0]);add(g,band(.17,.022),M('gold','#ffd890'),[0,.16,0],[1.2,.3,0]);add(g,band(.17,.022),M('gold','#ffd890'),[0,.16,0],[.3,1.4,0]);add(g,ball(.065,10,8),M('glow',c),[0,.16,.1]);return g},
lootmat(){const g=new THREE.Group();add(g,cluster_(3,.8,2),M('ice','#c8b088'),[0,.13,0],[0,0,0],[.3,.3,.3]);return g},
lootmap(c){const g=new THREE.Group();add(g,tube_(.075,.075,.5,16),M('bone','#f0e2c0'),[0,.1,0],[0,.5,1.5708]);for(const e of[-1,1])add(g,tube_(.1,.1,.05,16),M('gold','#c9973f'),[Math.cos(.5)*e*.25,.1,-Math.sin(e*.5)*.25],[0,.5,1.5708]);add(g,band(.085,.02),M('glow',c),[0,.1,0],[0,2.07,0]);return g}});
const LOOTC={r0:'#d6d2c8',r1:'#6f8fff',r2:'#ffd23c',orb:'#ffb04a',mat:'#c8b080',map:'#ff4a3a'};let lying=[];
function loot3(dt){for(const d of drops){if(d.t<0)continue;const kind=d.kind,beam=DROP[kind]?.[3],stay=beam?4.6:2.8,fly=Math.min(1,d.t/.4),take=Math.max(0,Math.min(1,(d.t-stay)/.4)),c=LOOTC[kind]||'#ffffff';
let x=(d.x0+(d.x-d.x0)*fly)/30,z=(d.y0+(d.y-d.y0)*fly)/30,y=.02+Math.sin(fly*3.14159)*1.9;if(take){const k=take*take;x+=(hx/30-x)*k;z+=(hy/30-z)*k;y+=k*1.3}
if(!d.o&&lying.length<60){d.o=prop(W3.sc,kind=='map'?'lootmap':kind=='orb'?'lootorb':kind=='mat'?'lootmat':'lootsword',x,z,d.x%6,1.25,c);lying.push(d)}
if(d.o){d.o.position.set(x,y,z);d.o.rotation.set((1-fly)*7,d.x%6+(kind=='orb'?clock*1.6:0)+(1-fly)*6,0);d.o.scale.setScalar(1.25*(1-take*.75))}
const q=rgb(c),a=fly*(1-take);if(!beam){sprite(BA,x,y+.12,z,.3,q,.9,a,1);continue}const s=.85+.15*Math.sin(d.t*5);decal(BA,x,z,.95,q,1.5*s,a,1);decal(BA,x,z,.62+.06*Math.sin(d.t*3),q,1.3,a*.8,2,d.x%7);if(fly==1){ribbon([[x,0,z],[x,1.6,z],[x,3.4,z],[x,5.4,z]],.17*s,q,2.6,u=>a*(1-u)*(1-u*.4),0,d.x%9,0);sprite(BA,x,y+.2,z,.75,q,1.8*s,a,4,0,d.t*.5);if(Math.random()<dt*7)spit({x:x+rn(-.25,.25),y:.1,z:z+rn(-.25,.25),vy:rn(.7,1.6),life:rn(.7,1.3),s:.035,c:q,e:7,kind:1,sway:1})}}
lying=lying.filter(d=>drops.includes(d)||(W3.sc.remove(d.o),false))}
