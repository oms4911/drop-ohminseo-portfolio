// MOCK UP (AIR IN G) ⇄ PACHELBEL'S CANON: slingshot launchers at the facing edges of the two MOCK UP maps.
// Space at a launcher: every leg grabs the fork, the body pulls back, then it flies across as a spinning drill,
// lands nose-first and sticks in the ground (crater mark). Space again breaks free; the mark fades out.
(()=>{const T=THREE,C=G.C,W=G.world,A=G.audio,ZY=G.ZY,ch=G.ch,ease=k=>k*k*(3-2*k);
const LX=30.5,LZ=2,PW=2.4,PH=3.4,STEM=1.3,TF=2.15,APEX=30,BURY=1.15,SPIN=26,PITCH_STUCK=-1.05,LAND_X=-14;
const qa=new T.Quaternion(),qb=new T.Quaternion(),AX=new T.Vector3(1,0,0),AZ=new T.Vector3(0,0,1);
const rq=(pitch,roll)=>{qa.setFromAxisAngle(AX,roll);qb.setFromAxisAngle(AZ,pitch);return qb.clone().multiply(qa)};
const yawTo=(a,b,k)=>a+((b-a+Math.PI*3)%(Math.PI*2)-Math.PI)*k;
G.slingStates={sgrab:1,shold:1,sback:1,sdrop:1,sfly:1,stuck:1,sfree:1};const TH=.7,CH=1.1;G.slingYaw=0;
let cur=null;const S={t:0,from:null,roll:0,pitch:0,yaw0:0,r0:0,c:0,cb:0,charging:false,x0:0};
// side +1: launcher on the right edge, flies right (+x). side -1: left edge, flies left.
function launcher(FROM,TO,side,name,ko){const OF=G.O(FROM).x,OT=G.O(TO).x,g=W.zones[FROM],X0=side*LX;
const L={FROM,TO,side,yaw:side>0?Math.PI/2:-Math.PI/2,camYaw:-side*Math.PI/2};
// ---- model: Y fork + band
const lg=new T.Group();lg.position.set(X0,0,LZ);lg.rotation.y=side>0?0:Math.PI;g.add(lg);
{const pl=G.rect(3.4,PW*2+2.4,C.lime,1);pl.rotation.x=-Math.PI/2;pl.position.y=.07;lg.add(pl);
const st=G.box(.62,STEM,.62,C.lime,1);st.position.y=STEM/2;lg.add(st);
const dz=PW,dy=PH-STEM,len=Math.hypot(dz,dy);for(const s of[-1,1]){const arm=G.box(.5,len,.5,C.lime,1);arm.rotation.x=s*Math.atan2(dz,dy);arm.position.set(0,STEM+dy/2,s*dz/2);lg.add(arm);
const cap=G.box(.78,.34,.78,C.lime,1);cap.position.set(0,PH+.12,s*PW);lg.add(cap);const gr=[];for(let k=0;k<4;k++)gr.push(-.3,PH-.6-k*.32,s*PW-.26,-.3,PH-.6-k*.32,s*PW+.26);lg.add(G.lineset(gr,C.lime,1))}
const ar=[];for(const x0 of[-9.2,-8.2])ar.push(x0,.08,-.5,x0+.7,.08,0,x0+.7,.08,0,x0,.08,.5);lg.add(G.lineset(ar,C.cyan,1))}
for(const[s,h,dz,col]of[[name,.62,PW+2.6,C.lime],['SPACE = LAUNCH',.5,PW+3.8,C.cyan]]){const m=G.text(s,h,col,1);m.rotation.x=-Math.PI/2;m.position.set(side*(LX-5.4),.08,LZ+dz);g.add(m)}
const BAND=new Float32Array(10*6),bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(BAND,3));const band=new T.LineSegments(bg,G.mat(C.lime,1));band.frustumCulled=false;g.add(band);
const tops=[[X0,PH-.05,LZ-PW],[X0,PH-.05,LZ+PW]],rest=[side*(LX-.5),PH-.5,LZ];L.pouch=rest.slice();L.pv=[0,0,0];L.rest=rest;
L.draw=()=>{let o=0;const P=L.pouch,seg=(a,b)=>{BAND.set([...a,...b],o);o+=6},pw=.5;
for(const tp of tops){seg(tp,P);seg([tp[0],tp[1]-.18,tp[2]],[P[0],P[1]-.18,P[2]])}
seg([P[0],P[1]+.25,P[2]-pw],[P[0],P[1]+.25,P[2]+pw]);seg([P[0],P[1]-.45,P[2]-pw],[P[0],P[1]-.45,P[2]+pw]);seg([P[0],P[1]+.25,P[2]-pw],[P[0],P[1]-.45,P[2]-pw]);seg([P[0],P[1]+.25,P[2]+pw],[P[0],P[1]-.45,P[2]+pw]);bg.attributes.position.needsUpdate=true};L.draw();
L.GR=[];for(const s of[-1,1])for(let k=0;k<4;k++)L.GR.push([OF+side*(LX-.3),ZY+PH-.5-k*.42,LZ+s*(PW-.05-k*.22)]);
L.GRAB=[OF+side*(LX-3.3),LZ];L.PULL=[OF+side*(LX-7.8),LZ];L.LAND=[OT+LAND_X,LZ];L.OF=OF;L.OT=OT;
// ---- crater mark in the destination map
const mk=new T.Group();mk.visible=false;W.zones[TO].add(mk);const mm=[];
{const r=G.rng(77+TO),ring=(R,n,j)=>{const q=[];let f=null;for(let i=0;i<=n;i++){const a=i/n*6.2832,rr=R*(1+(i%n?(r()-.5)*j:0)),pt=[Math.cos(a)*rr,.09,Math.sin(a)*rr];if(f)q.push(...f,...pt);f=pt}return q};
const cr=[];for(let i=0;i<11;i++){let a=i/11*6.2832+r()*.3,x=Math.cos(a)*1.4,z=Math.sin(a)*1.4;const n=2+Math.floor(r()*3);for(let k=0;k<n;k++){a+=(r()-.5)*.7;const l=.7+r()*.9,nx=x+Math.cos(a)*l,nz=z+Math.sin(a)*l;cr.push(x,.09,z,nx,.09,nz);if(r()<.35){const b=a+(r()<.5?.8:-.8);cr.push(nx,.09,nz,nx+Math.cos(b)*.5,.09,nz+Math.sin(b)*.5)}x=nx;z=nz}}
const sp=[];let f=null;for(let i=0;i<=60;i++){const u=i/60,a=u*6.2832*3,rr=.15+u*1.1,pt=[Math.cos(a)*rr,.1,Math.sin(a)*rr];if(f)sp.push(...f,...pt);f=pt}
[[ring(2.6,22,.28),1],[ring(1.35,16,.2),.85],[cr,.9],[sp,.7]].forEach(([q,o])=>{const l=G.lineset(q,C.lime,o);l.userData.o0=o;mk.add(l);mm.push(l)});
const dent=G.poly(1.2,24,C.lime,.5);dent.rotation.x=-Math.PI/2;dent.position.y=.08;dent.userData.o0=.5;mk.add(dent);mm.push(dent)}
L.mk=mk;L.mkT=-1;L.mkOp=k=>mm.forEach(l=>l.material.opacity=l.userData.o0*k);
G.inter.push({area:FROM,x:L.GRAB[0]-side*.3,z:LZ,r:3.2,kind:'use',sling:side,label:(ko||name)+' 발사',fn:()=>G.sling(L)});
return L}
const LS=[launcher(2,5,1,"PACHELBEL'S CANON","PACHELBEL'S CANON 으로"),launcher(5,2,-1,'AIR IN G','AIR IN G 로'),launcher(5,6,1,'A KIND OF CONFESSION','일종의 고백으로'),launcher(6,5,-1,"PACHELBEL'S CANON","PACHELBEL'S CANON 으로")];
G.sling=L=>{if(!L||ch.state!=='walk'||G.view!=='3d')return;cur=L;ch.auto=null;ch.vx=ch.vz=0;ch.state='sgrab';S.t=0;S.c=0;S.charging=false;S.from=ch.pos.clone();S.yaw0=ch.yaw;A.sfx('hang')};
G.slingFree=()=>{if(ch.state!=='stuck')return;ch.state='sfree';S.t=0;S.r0=((S.roll%6.2832)+6.2832)%6.2832;if(S.r0>Math.PI)S.r0-=6.2832;A.sfx('tab');W.ripple(ch.pos.x,ch.pos.z,0x000000,2.6,ZY);cur.mkT=0};
G.slingStep=(dt,t)=>{const p=ch.pos,st=ch.state,L=cur;S.t+=dt;if(!L){ch.state='walk';return{mode:'idle',sx:1,sy:1,sz:1}}const sd=L.side;
if(st==='sgrab'){const k=Math.min(1,S.t/.35),e=ease(k);p.set(S.from.x+(L.GRAB[0]-S.from.x)*e,ZY+Math.sin(k*Math.PI)*.6,S.from.z+(L.GRAB[1]-S.from.z)*e);ch.yaw=yawTo(S.yaw0,L.yaw,e);
if(k>=1){ch.state='shold';S.t=0;A.sfx('hang');W.ripple(p.x,p.z,0x000000,1.6,ZY)}return{mode:'grip',grips:L.GR,sx:1,sy:1,sz:1,agit:.1}}
const pullPose=(L,c,jit)=>{const e=ease(c),sd=L.side;p.set(L.GRAB[0]+(L.PULL[0]-L.GRAB[0])*e+(jit?(Math.random()-.5)*.08*c:0),ZY+.15*e,LZ);ch.yaw=L.yaw;L.pouch=[p.x-L.OF-sd*1.1*e,1.0+.3*(1-e),LZ];L.draw();return e};
if(st==='shold'){if(S.charging){const was=S.c;S.c=Math.min(1,S.c+dt/CH);if(was<TH&&S.c>=TH){A.sfx('blip');W.ripple(p.x,p.z,0x000000,2,ZY)}if(Math.random()<dt*(6+S.c*14))A.sfx('tick')}else S.c=Math.max(0,S.c-dt*2.5);
const e=pullPose(L,S.c,S.charging);
if(!S.charging&&S.c<.02&&G.keys&&(G.keys.up||G.keys.down||G.keys.left||G.keys.right)){ch.state='sdrop';S.t=0;A.sfx('tick')}
return{mode:'grip',grips:L.GR,sx:1-.12*e,sy:1-.18*e,sz:1+.32*e,agit:.08+.3*e+(S.c>=TH?.25:0)}}
if(st==='sback'){const k=Math.min(1,S.t/.32),c=Math.max(0,S.cb*(1-ease(k))-Math.sin(k*Math.PI)*.12*S.cb);const e=pullPose(L,Math.max(0,c),false);
if(k>=1){ch.state='shold';S.t=0;S.c=0}return{mode:'grip',grips:L.GR,sx:1-.12*e+Math.sin(k*9)*.05,sy:1-.18*e,sz:1+.32*e,agit:.3}}
if(st==='sdrop'){const k=Math.min(1,S.t/.35),e=ease(k);p.set(L.GRAB[0]-sd*2.4*e,ZY+Math.sin(k*Math.PI)*1.2,LZ);L.pouch=L.rest.slice();L.draw();if(k>=1){ch.state='walk';ch.vx=ch.vz=0;p.y=ZY;W.ripple(p.x,p.z,0x000000,1.6,ZY);return{mode:'idle',sx:1,sy:1,sz:1}}return{mode:'held',sx:1,sy:1,sz:1,agit:.4}}
if(st==='sfly'){const k=Math.min(1,S.t/TF),x=S.x0+(L.LAND[0]-S.x0)*k,y0=ZY,y1=ZY-BURY,y=y0+(y1-y0)*k+4*APEX*k*(1-k);p.set(x,y,LZ);ch.yaw=L.yaw;
const vy=(y1-y0)+4*APEX*(1-2*k),vx=Math.abs(L.LAND[0]-S.x0);S.pitch=Math.atan2(vy,vx);S.roll+=dt*SPIN*(1-.25*k);
for(let i=0;i<3;i++){L.pv[i]+=((L.rest[i]-L.pouch[i])*90-L.pv[i]*7)*dt;L.pouch[i]+=L.pv[i]*dt}L.draw();
if(k>=1){const TO=L.TO;ch.state='stuck';S.t=0;ch.area=TO;W.setArea(TO);G.setMode(TO<5?TO:2,true);G.emit('travel',TO);A.sfx('slam');A.sfx('splash');
const mx=L.LAND[0]+sd*.35;L.mk.position.set(mx-L.OT,0,LZ);L.mk.rotation.y=Math.random()*6;L.mk.visible=true;L.mkT=-1;L.mkOp(1);W.ripple(mx,LZ,0x000000,4.2,ZY);setTimeout(()=>W.ripple(mx,LZ,0x000000,6.5,ZY),140);L.pouch=L.rest.slice();L.pv=[0,0,0];L.draw()}
return{mode:'drill',rq:rq(sd*S.pitch,S.roll),sx:.78,sy:.78,sz:1.4,agit:.25}}
if(st==='stuck'){p.set(L.LAND[0],ZY-BURY,LZ);ch.yaw=L.yaw;const w=Math.sin(t*7)*.03;return{mode:'drill',rq:rq(sd*(PITCH_STUCK+w),S.roll),sx:.82,sy:.82,sz:1.3,agit:.12}}
if(st==='sfree'){const k=Math.min(1,S.t/.6),e=ease(k);p.set(L.LAND[0]-sd*1.6*e,ZY-BURY*(1-e)+Math.sin(k*Math.PI)*2.4,LZ);ch.yaw=L.yaw;
if(k>=1){ch.state='walk';ch.vx=ch.vz=0;p.y=ZY;A.sfx('splash');W.ripple(p.x,p.z,0x000000,2.4,ZY);return{mode:'idle',sx:1,sy:1,sz:1}}
return e<.55?{mode:'drill',rq:rq(sd*PITCH_STUCK*(1-e/.55),S.r0*(1-e/.55)),sx:.85,sy:.85,sz:1.25,agit:.4}:{mode:'held',sx:1,sy:1,sz:1,agit:.6}}
return{mode:'idle',sx:1,sy:1,sz:1}};
function release(){if(ch.state!=='shold'||!S.charging)return;S.charging=false;const L=cur,p=ch.pos;
if(S.c>=TH){ch.state='sfly';S.t=0;S.roll=0;S.x0=p.x;W.zones[L.TO].visible=true;A.sfx('slam');A.sfx('tab');W.ripple(p.x,p.z,0x000000,3,ZY);L.pv=[0,0,0]}
else{ch.state='sback';S.t=0;S.cb=S.c;A.sfx('hang');if(S.c>.15)G.toast('게이지가 선을 넘으면 놓아 주세요')}}
addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat)return;const t=e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;if(ch.state==='shold'&&G.view==='3d'){S.charging=true;A.sfx('tick')}},true);
addEventListener('keyup',e=>{if(e.code==='Space')release()});addEventListener('blur',()=>{if(S.charging){S.charging=false;S.c=0}});
{const b=document.querySelector('#acts button[data-k="enter"]');if(b){b.addEventListener('pointerdown',()=>{if(ch.state==='shold'){S.charging=true;A.sfx('tick')}});const up=()=>release();b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)}}
const gs=document.createElement('style');gs.textContent='#slg{position:fixed;z-index:26;left:0;top:0;width:150px;transform:translate(-50%,-100%);pointer-events:none;font:700 10px var(--fm,monospace);letter-spacing:.08em;color:#000}#slg .b{position:relative;height:12px;border:2px solid #000;background:#fff;margin-top:3px}#slg .f{position:absolute;left:0;top:0;bottom:0;background:#000;width:0}#slg .m{position:absolute;top:-5px;bottom:-5px;width:2px;background:#000;left:'+TH*100+'%}#slg .m:after{content:"";position:absolute;left:-3px;top:-4px;border:4px solid transparent;border-top-color:#000}#slg.ok .b{box-shadow:0 0 0 2px #fff,0 0 0 4px #000}#slg span{background:#fff;padding:0 3px}';document.head.appendChild(gs);
const gd=document.createElement('div');gd.id='slg';gd.hidden=true;gd.innerHTML='<span>POWER</span><div class="b"><div class="f"></div><div class="m"></div></div>';document.body.appendChild(gd);const gf=gd.querySelector('.f');
G.ticks.push(()=>{const on=G.view==='3d'&&(ch.state==='shold'||ch.state==='sback');if(gd.hidden===on)gd.hidden=!on;if(!on)return;const h=G.headScreen();gd.style.left=h.x+'px';gd.style.top=(h.y-(G.slingYaw?96:46))+'px';gf.style.width=(S.c*100).toFixed(1)+'%';gd.classList.toggle('ok',S.c>=TH)});
// camera swing back + crater fade
const AIM={sgrab:1,shold:1,sback:1,sfly:1};
G.ticks.push(dt=>{if(AIM[ch.state]&&cur){G.slingYaw+=(cur.camYaw-G.slingYaw)*Math.min(1,dt*(ch.state==='sfly'?3.2:2.6))}else{G.slingYaw+=(0-G.slingYaw)*Math.min(1,dt*1.8);if(Math.abs(G.slingYaw)<.0005)G.slingYaw=0}
for(const L of LS)if(L.mkT>=0){L.mkT+=dt;const k=L.mkT<1.5?1:Math.max(0,1-(L.mkT-1.5)/5);L.mkOp(k);if(k<=0){L.mk.visible=false;L.mkT=-1}}});
G.on('travel',a=>{for(const L of LS)if(a!==L.TO&&!(ch.state==='stuck'&&cur===L)){L.mk.visible=false;L.mkT=-1}});
})();
