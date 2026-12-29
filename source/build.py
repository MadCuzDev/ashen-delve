import re
s=open('before-gfx2.html').read();R=lambda n:open('gfx/'+n+'.js').read().rstrip('\n')
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
def cut(a,b,new,inc=False):
    "replace from marker a up to marker b"
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);i=s.index(a);j=s.index(b,i+1);j+=len(b) if inc else 0;s=s[:i]+new+s[j:]
# materials
cut('const MM_={},TX={}','const V2=(x,y)',"const MM_={};\n"+R('mats')+'\n')
sub("function M(kind,c){return MM_[kind+c]??=kind=='glow'?(","function M(kind,c){return MM_[kind+c]??=kind=='glow'?(")
sub("new THREE.MeshBasicMaterial({color:c}):new THREE.MeshStandardMaterial({color:c,roughness:.55,metalness:.3})","(()=>{const m=new THREE.MeshBasicMaterial({color:c});m.color.multiplyScalar(1.8);return m})():new THREE.MeshStandardMaterial({color:c,roughness:.55,metalness:.3})")
cut("// brick walls; floors are fitted","let FLOOR_TEX","")
sub("let FLOOR_TEX,WALL_TEX,GLOW_TEX;","let GLOW_TEX;")
sub("function glow(to,c,size,x=0,y=0,z=0){GM[c]??=new THREE.SpriteMaterial({map:GLOW_TEX,color:c,","function glow(to,c,size,x=0,y=0,z=0){GM[c]??=new THREE.SpriteMaterial({map:GLOW_TEX,color:new THREE.Color(c).multiplyScalar(.6),")
# renderer
sub("const ov=document.createElement('canvas');","// ======== rendering\n"+R('core')+"\nconst ov=document.createElement('canvas');")
sub("r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;","gxInit(r);")
sub("antialias:true})","antialias:false,powerPreference:'high-performance'})")
sub("FLOOR_TEX=stone(false);WALL_TEX=stone(true);","")
cut("try{const room=new THREE.Scene()","sc.fog=","")
sub("size:.09,transparent:true","size:.11,map:GLOW_TEX,transparent:true")
sub("fires=[0,1,2,3].map(()=>{const l=new THREE.PointLight('#ff8a30',1,13);","fires=[0,1,2,3].map(()=>{const l=new THREE.PointLight('#ff8a30',1,12,1.6);")
sub("const key=new THREE.PointLight('#ffd9b0',.55,7);sc.add(key);","const key=new THREE.PointLight('#ffe0c0',.8,8,1.4);sc.add(key);const flash=[0,1].map(()=>{const l=new THREE.PointLight('#ffffff',0,15,1.4);l.left=0;l.dur=1;l.pw=0;sc.add(l);return l});")
sub("key,fires,mark,floor,sun,rim,embers,corpses:[],flames:[],","key,fires,flash,mark,floor,sun,rim,embers,corpses:[],")
# world
cut("// ---- realm surfaces. Each returns","Object.assign(PROP,{\nreef",R('world')+'\n@@')
i=s.index('@@');
w=R('world');
s=s.replace(w+'\n@@','@@W@@')
# shapes first, new props and layout after the older props
cut("// light, fog and weather for this realm","const n_=g=>","")if 0 else None
cut("function build(){const F=W3.floor,L=LOOK[realm()]","// ---- skill animations",'@@B@@')
for n in ['oak','pine','stump','fern','crystal','glass','icicle']:
    a=[m.start() for m in re.finditer(r'\n'+n+r'\(',s)];assert len(a)==1,(n,len(a));i=a[0]+1;j=s.index('return g}',i)+9
    if s[j]==',':j+=1
    s=s[:i]+s[j:].lstrip('\n')
s=re.sub(r',\s*\}\);','});',s)
k=w.index('// ---- realm look');b=w.index('// each realm is lit')
s=s.replace('@@W@@',w[:b]);s=s.replace('@@B@@',w[b:]+'\n')
# effects
cut("var anim=null;","function pose(",'')
cut("// the later a skill unlocks","// name plate text",R('fx')+'\n')
sub("let FL=[],shake=0,clock=0,lastBig=[],anim=null;","let FL=[],shake=0,clock=0,lastBig=[];var anim=null;")
sub("function drawLoot(",R('loot')+"\nfunction drawLoot(")
sub("torches3(now);if(S.name)aura();","torches3(now);if(S.name)aura();loot3(dt);")
cut("if(beam&&fly==1&&!take){const[tx,ty]","if(fly<1||take>.5)continue;","")
# deaths
sub("m.home=pool;m.customProgramCacheKey=()=>'melt';","m.home=pool;const pk_=base.customProgramCacheKey();m.customProgramCacheKey=()=>pk_+'melt';")
sub("m.onBeforeCompile=s=>{s.uniforms.uMelt=u;","m.onBeforeCompile=s=>{base.onBeforeCompile(s);s.uniforms.uMelt=u;")
sub("uEdge*(1.+.9*smoothstep(.05,0.,mE))","uEdge*(1.6+4.*smoothstep(.05,0.,mE))")
sub("burst(m,'#a82a20',boss?16:7);burst(m,col,boss?14:5);","gore(m,boss?26:12);burst(m,col,boss?14:5);if(!boss)smoke3(x,.2,z,2,.6,LOOK[W3.realm??0].sky,{a:.16});")
cut("for(const[r,dl]of[[6,0],[9,.5],[13,1.1]])","const AFTER=2.6;","""for(const[r,dl]of[[6,0],[9,.5],[13,1.1]])ring3(x,z,r,col,{delay:dl,dur:.8,e:dl>1?6:4});
// light breaks out through the cracks
for(let i=0;i<(soft?4:12);i++){const a=i*2.4,up=.5+(i%4)*.5,h=1.6+(i%3)*.8,c=rgb(i%3?col:'#ffffff');flare(.6,k=>ribbon([[x,h,z],[x+Math.cos(a)*7*k,h+up*6*k,z+Math.sin(a)*7*k]],.3*(1-k)+.03,c,7,u=>(1-k)*(1-u),0,i,0),.12+i*.09)}
flare(.02,()=>{sparks3(x,1.6,z,60,13,.08,col);embers3(x,1.2,z,30,col);smoke3(x,.8,z,12,2,'#2a2228',{life:1.8});glow3(x,1.8,z,6,col,{e:9,dur:.6});light3(x,3,z,col,30,.9);scorch(x,z,3.2,'#0a0608',{dur:3});crack3(x,z,5.5,11,.1,col,{dur:1.4})},1.1);light3(x,2.5,z,col,14,.8)}}
""")
cut("w=(c.bits?.3:.9)*S_,x=b.x+","}}\nreturn k<1}","w=(c.bits?.3:.8)*S_;embers3(b.x+rn(-w,w)*.7,.2,b.z+rn(-w,w)*.7,c.boss?3:1,R(3)?LOOK[W3.realm??0].flame:c.col,{s:rn(.04,.09)})")
sub("P.length<150&&k<.9","k<.9")
# frame
sub("function frame(now){requestAnimationFrame(frame);","function frame(now){requestAnimationFrame(frame);gxPace(now-prev);")
sub("r.lid.position.y=1.35;r.lid.rotation.x=-1;burst(","r.lift=1;{const x=r.c[0]*SPAN/30,z=r.c[1]*SPAN/30;glow3(x,1,z,2.6,'#ffc850',{dur:.8,e:7});light3(x,1.8,z,'#ffc04a',10,1);embers3(x,.8,z,14,'#ffd060');pillar3(x,z,5,.6,'#ffd060',{dur:.9,e:2})}burst(")
sub("'#ffd75a',24)}});","'#ffd75a',24)}if(r.lift>0&&r.lid){r.lift=Math.max(0,r.lift-dt*2.4);r.lid.rotation.x=-1.9*(1-r.lift*r.lift)}});")
sub("W3.flames.forEach((f,i)=>{const k=2.2+Math.sin(now/70+i*5)*.2+Math.sin(now/131+i)*.2;f.scale.set(k,k,1)});","")
sub("W3.sun.position.set(W3.cx+5,12,W3.cz+6);W3.sun.target.position.set(W3.cx,0,W3.cz);","{const x=Math.round(W3.cx*2)/2,z=Math.round(W3.cz*2)/2;W3.sun.position.set(x+5,12,z+6);W3.sun.target.position.set(x,0,z)}")
sub("W3.r.setPixelRatio(Math.min(2,q))","W3.r.setPixelRatio(pixels(q))")
sub("l.intensity=1+Math.sin(now/90+i*2)*.2)","l.intensity=2.7+Math.sin(now/90+i*2)*.35+Math.sin(now/37+i)*.2)")
sub("W3.r.render(W3.sc,W3.cam);\n","W3.far_=far;GX.time.value=now/1000%900;GX.foot.value.set(X,0,Z);near_();W3.cam.updateMatrixWorld();drawFX(dt,now);gxRender();\n")
sub("drawFlash(g,w,h,dt);","drawFlash(g,w,h);")
sub("Math.max(w,h)*.72);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.globalCompositeOperation='destination-over';g.fillStyle=vg;g.fillRect(0,0,w,h);","Math.max(w,h)*.72);if(!GX.mode){vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.globalCompositeOperation='destination-over';g.fillStyle=vg;g.fillRect(0,0,w,h)}")
sub("if(hurt>0){g.fillStyle=`rgba(190,30,20,${hurt*.18})`;g.fillRect(0,0,w,h);hurt-=dt*3}","if(hurt>0){if(!GX.mode){g.fillStyle=`rgba(190,30,20,${hurt*.18})`;g.fillRect(0,0,w,h)}hurt-=dt*3}")
cut("T=T.filter(p=>(p.t-=dt*1.4)>0)","const mx=w-68","""// damage numbers pop, then drift up
T=T.filter(p=>(p.t-=dt*1.25)>0);g.lineJoin='round';T.forEach(p=>{const v=new THREE.Vector3(p.x,2.7+(1-p.t)*1.5,p.z).project(W3.cam),x=(v.x+1)*w/2,y=(1-v.y)*h/2,a=1-p.t,k=a<.12?.6+a*6:Math.max(1,1.32-(a-.12)*2.2),z=(p.big?25:17)*k;g.font='800 '+z.toFixed(1)+'px Alegreya,serif';g.globalAlpha=Math.min(1,p.t*2.4);g.lineWidth=p.big?5:4;g.strokeStyle='rgba(12,6,4,.9)';g.strokeText(p.s,x,y);const f=g.createLinearGradient(0,y-z*.75,0,y+2);f.addColorStop(0,'#ffffff');f.addColorStop(.45,p.big?'#ffe9a0':'#fff4dc');f.addColorStop(1,p.c||'#ffc860');g.fillStyle=f;g.fillText(p.s,x,y)});g.globalAlpha=1;
""")
sub("requestAnimationFrame(frame);\nlet last","setQuality(S.gfx??S.gfxQ??(Math.min(globalThis.innerWidth||999,globalThis.innerHeight||999)<560?1:2));\nrequestAnimationFrame(frame);\nlet last")
sub("f.addColorStop(.25,'rgba(255,255,255,.45)')","f.addColorStop(.12,'rgba(255,255,255,.55)');f.addColorStop(.35,'rgba(255,255,255,.14)');f.addColorStop(.65,'rgba(255,255,255,.03)')")
sub("(fight?.75:.3)-c.material.opacity","(fight?.34:.14)-c.material.opacity")
sub("b.material.opacity=.65+Math.sin(clock*4)*.2","b.material.opacity=.5+Math.sin(clock*4)*.15")
sub("const mark=part(sc,'ring','#d3a44a',0,.03,0,.9,.9,.9,1.57,0,true)","const mark=part(sc,'ring','#d3a44a',0,.03,0,.86,.86,.35,1.57,0,true)")
sub("W3.mark.material=mat(mon.boss?'#e0382a':mon.el?'#f2e06a':'#d3a44a',true);","W3.mark.material=mat(mon.boss?'#b02418':mon.el?'#a08a30':'#7a5a24',true);")
sub("mesh.receiveShadow=false;","mesh.receiveShadow=mt.isMeshStandardMaterial;")
# interface
sub("</style>\n<div id=\"create\"",R('ui') if 0 else open('gfx/ui.css').read()+"</style>\n<div id=\"create\"")
sub("requestAnimationFrame(frame);\nlet last","requestAnimationFrame(frame);\nlet last")
sub("let prev=0,hx=0,",R('ui')+"\nlet prev=0,hx=0,")
sub("drawFX(dt,now);gxRender();","drawFX(dt,now);gxRender();nextPic();")
sub("""return`<div class="item ${sel==it.id?'on':''}"><b class="r${it.r}">""","""return`<div class="item it ${sel==it.id?'on':''}"><div class="ibox q${it.r}">${itemPic(it)}</div><div><b class="r${it.r}">""")
sub("""<div class="row">${a}</div></div>`}""","""<div class="row">${a}</div></div></div>`}""")
sub("""`<div class="item d">${s}: empty</div>`).join('')""","""`<div class="item it none d"><div class="ibox q0">${pic((s=='Weapon'?'w:'+ARMS[0][S.cls]:'i:'+s)+':0')}</div><div>${s}: empty</div></div>`).join('')+`<h2>Graphics</h2><div class="row">${['Auto',...QNAME].map((n,i)=>btn('gfx:'+(i-1),n,(S.gfx??-1)==i-1)).join('')}</div><div class="d">Auto lowers the detail by itself if the game runs slowly${S.gfx==null?' (now '+QNAME[GX.q].toLowerCase()+')':''}.</div>`""")
sub("if(a=='calm')S.calm=!calm();","if(a=='calm')S.calm=!calm();if(a=='gfx'){S.gfx=n<0?null:n;delete S.gfxQ;GX.shrink=1;GX.fps=60;GX.age=0;setQuality(n<0?firstQ():n)}")
sub("btn('pick:'+i,`<b>${c[0]}</b><span class=\"d\">","btn('pick:'+i,`<span class=\"boss_\" style=\"--q:${['#c0502a','#b03a30','#4a8a3a','#7a3aa0','#a040c0','#d8a040'][i]}\">${pic('m:hero'+i)}</span><span><b>${c[0]}</b><span class=\"d\">")
sub("${c[6].map(a=>a[0]).join(', ')}</span>`,sel==i","${c[6].map(a=>a[0]).join(', ')}</span></span>`,sel==i")
sub("""GUARD.map((q,i)=>`<div class="item"><b>${q[0]}</b>""","""GUARD.map((q,i)=>`<div class="item it"><div class="boss_" style="--q:${['#ff6a2a','#ffb84a','#8a5aff'][i]}">${pic('m:m'+(38+i))}</div><div><b>${q[0]}</b>""")
sub("""after ${S.gw} more maps.</span>`:''}</div></div>`).join('')""","""after ${S.gw} more maps.</span>`:''}</div></div></div>`).join('')""")
sub("""REALM.map((q,i)=>`<div class="item"><div class="row" style="margin:0">""","""REALM.map((q,i)=>`<div class="item it"><div class="boss_" style="--q:${LOOK[i].rim}">${pic('m:m'+(30+i))}</div><div><div class="row" style="margin:0">""")
sub("""${q[1].map(k=>MOB[k]).join(', ')}.</span></div>`""","""${q[1].map(k=>MOB[k]).join(', ')}.</span></div></div>`""")
sub("""${!forgeOK(it,'orb',o[0])?'disabled':''}>${o[1]}""","""${!forgeOK(it,'orb',o[0])?'disabled':''}>${pic('p:iOrb:'+ORBC[o[0]],'mini')}${o[1]}""")
sub("setQuality(S.gfx??S.gfxQ??(Math.min(globalThis.innerWidth||999,globalThis.innerHeight||999)<560?1:2));","const firstQ=()=>Math.min(globalThis.innerWidth||999,globalThis.innerHeight||999)<560?1:2;setQuality(S.gfx??S.gfxQ??firstQ());")
sub('let ly=Math.max(150,','let ly=Math.max(w<560?182:150,')
# minimap
sub("dot(mx,my,60,'#0d1515e6');","{const f=g.createRadialGradient(mx,my,5,mx,my,60);f.addColorStop(0,'#1c2430f0');f.addColorStop(1,'#07080ef4');dot(mx,my,60,f)}")
sub("'#ff5a4a'));dot(mx,my,3.5,'#fff');g.restore();g.strokeStyle='#d3a44a';g.lineWidth=2;g.beginPath();g.arc(mx,my,60,0,7);g.stroke();","'#ff5a4a'));g.save();g.shadowColor='#8fd8ff';g.shadowBlur=8;dot(mx,my,3.5,'#fff');g.restore();g.restore();{const f=g.createLinearGradient(mx-50,my-60,mx+50,my+60);for(const[k,c]of[[0,'#ffeab8'],[.35,'#a87838'],[.6,'#5a3c1c'],[1,'#d8a85a']])f.addColorStop(k,c);for(const[r,lw,c]of[[63,8,'#0a0604'],[62,4.5,f],[57.5,1,'#ffdf9a55']]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.arc(mx,my,r,0,7);g.stroke()}for(let k=0;k<4;k++)for(const[r,c]of[[5,'#0a0604'],[3.8,f],[1.8,'#ff8a3a']])dot(mx+Math.cos(k*1.5708)*62,my+Math.sin(k*1.5708)*62,r,c)}")
sub("g.fillStyle=r.seen?'#8a7a55':'#3d4a48';g.fillRect(x-e,y-e,e*2,e*2);","g.fillStyle=r.seen?'#b09468':'#38424e';g.fillRect(x-e,y-e,e*2,e*2);g.strokeStyle=r.seen?'#f0d29a':'#56626e';g.lineWidth=1;g.strokeRect(x-e,y-e,e*2,e*2);")
open('game.html','w').write(s);print(len(s))
