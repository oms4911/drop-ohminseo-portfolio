// MOCK UP slingshot launchers: AIR IN G ⇄ PACHELBEL'S CANON ⇄ A KIND OF CONFESSION.
// Space at a launcher: every leg grabs the fork; hold Space to charge, release past the line to fly across as a
// spinning drill, land nose-first and stick in the ground (crater mark); Space again breaks free.
// The two outer launchers (AIR IN G right edge, CONFESSION left edge) have a second stage: keep holding past the
// first line into OVERDRIVE and release past the second line to skip CANON and land in the far map in one shot.
(()=>{const T=THREE,C=G.C,W=G.world,A=G.audio,ZY=G.ZY,ch=G.ch,ease=k=>k*k*(3-2*k);
const LX=30.5,LZ=2,PW=2.4,PH=3.4,STEM=1.3,BURY=1.15,PITCH_STUCK=-1.05,LAND_X=21;// land beside the centred mixer, on the side the flight comes from
const TH=.7,TH2=1.75,CH=1.1;// charge: 0..1 = stage 1 (line at TH), 1..2 = OVERDRIVE (line at TH2)
const FLY={near:{tf:1.8,apex:26,spin:28},far:{tf:3.4,apex:68,spin:48}};
const qa=new T.Quaternion(),qb=new T.Quaternion(),AX=new T.Vector3(1,0,0),AZ=new T.Vector3(0,0,1);
const rq=(pitch,roll)=>{qa.setFromAxisAngle(AX,roll);qb.setFromAxisAngle(AZ,pitch);return qb.clone().multiply(qa)};
const yawTo=(a,b,k)=>a+((b-a+Math.PI*3)%(Math.PI*2)-Math.PI)*k;
G.slingStates={sgrab:1,shold:1,sback:1,sdrop:1,sfly:1,stuck:1,sfree:1,sheli:1};
// only the original spider spins as a drill; themed characters flail through the air, PUBG rides a helicopter + parachute
const TM=()=>G.theme!=null,HELI=()=>G.theme==='pubg',CAT=()=>G.theme==='lineage';
// LINEAGE catapult geometry (launcher-local): arm pivot, arm length, rest/fire angles
const CPX=-3.3,CPY=2.2,CAL=4.8,TH_REST=Math.PI-.35,TH_FIRE=Math.PI/2-.25;G.slingYaw=0;G.slingShake=0;
let cur=null;const S={t:0,from:null,roll:0,pitch:0,yaw0:0,r0:0,c:0,cb:0,charging:false,x0:0,dest:null,fly:FLY.near};
// ---- crater marks, one per destination map
const MK={};function mark(TO){if(MK[TO])return MK[TO];const mk=new T.Group();mk.visible=false;W.zones[TO].add(mk);const mm=[];
const r=G.rng(77+TO),ring=(R,n,j)=>{const q=[];let f=null;for(let i=0;i<=n;i++){const a=i/n*6.2832,rr=R*(1+(i%n?(r()-.5)*j:0)),pt=[Math.cos(a)*rr,.09,Math.sin(a)*rr];if(f)q.push(...f,...pt);f=pt}return q};
const cr=[];for(let i=0;i<11;i++){let a=i/11*6.2832+r()*.3,x=Math.cos(a)*1.4,z=Math.sin(a)*1.4;const n=2+Math.floor(r()*3);for(let k=0;k<n;k++){a+=(r()-.5)*.7;const l=.7+r()*.9,nx=x+Math.cos(a)*l,nz=z+Math.sin(a)*l;cr.push(x,.09,z,nx,.09,nz);if(r()<.35){const b=a+(r()<.5?.8:-.8);cr.push(nx,.09,nz,nx+Math.cos(b)*.5,.09,nz+Math.sin(b)*.5)}x=nx;z=nz}}
const sp=[];let f=null;for(let i=0;i<=60;i++){const u=i/60,a=u*6.2832*3,rr=.15+u*1.1,pt=[Math.cos(a)*rr,.1,Math.sin(a)*rr];if(f)sp.push(...f,...pt);f=pt}
[[ring(2.6,22,.28),1],[ring(1.35,16,.2),.85],[cr,.9],[sp,.7]].forEach(([q,o])=>{const l=G.lineset(q,C.lime,o);l.userData.o0=o;mk.add(l);mm.push(l)});
const dent=G.poly(1.2,24,C.lime,.5);dent.rotation.x=-Math.PI/2;dent.position.y=.08;dent.userData.o0=.5;mk.add(dent);mm.push(dent);
return MK[TO]={g:mk,t:-1,op:k=>mm.forEach(l=>l.material.opacity=l.userData.o0*k),scale:1}}
// side +1: launcher on the right edge, flies right (+x). side -1: left edge, flies left. far = second-stage destination.
function launcher(FROM,TO,side,name,ko,far){const OF=G.O(FROM).x,g=W.zones[FROM],X0=side*LX;
const L={FROM,side,yaw:side>0?Math.PI/2:-Math.PI/2,camYaw:-side*Math.PI/2,lean:0,lv:0};
L.near={TO,land:[G.O(TO).x-side*LAND_X,LZ],name:ko};if(far)L.far={TO:far[0],land:[G.O(far[0]).x-side*LAND_X,LZ],name:far[1],via:TO};
mark(TO);if(far)mark(far[0]);
// ---- model: Y fork + band (the fork leans back and shakes when overcharged)
const lg=L.lg=new T.Group();lg.position.set(X0,0,LZ);lg.rotation.y=side>0?0:Math.PI;g.add(lg);
const fork=L.fork=new T.Group();lg.add(fork);
{const pl=L.plate=G.rect(3.4,PW*2+2.4,C.lime,1);pl.rotation.x=-Math.PI/2;pl.position.y=.07;lg.add(pl);
const st=G.box(.62,STEM,.62,C.lime,1);st.position.y=STEM/2;fork.add(st);
const dz=PW,dy=PH-STEM,len=Math.hypot(dz,dy);for(const s of[-1,1]){const arm=G.box(.5,len,.5,C.lime,1);arm.rotation.x=s*Math.atan2(dz,dy);arm.position.set(0,STEM+dy/2,s*dz/2);fork.add(arm);
const cap=G.box(.78,.34,.78,C.lime,1);cap.position.set(0,PH+.12,s*PW);fork.add(cap);const gr=[];for(let k=0;k<4;k++)gr.push(-.3,PH-.6-k*.32,s*PW-.26,-.3,PH-.6-k*.32,s*PW+.26);fork.add(G.lineset(gr,C.lime,1))}
const ar=[];for(const x0 of[-9.2,-8.2])ar.push(x0,.08,-.5,x0+.7,.08,0,x0+.7,.08,0,x0,.08,.5);lg.add(G.lineset(ar,C.cyan,1));
if(far){const a2=[];for(const x0 of[-11.2,-10.2])a2.push(x0,.08,-.5,x0+.7,.08,0,x0+.7,.08,0,x0,.08,.5);lg.add(G.lineset(a2,C.cyan,1))}
// overdrive cracks in the base plate + ground streaks behind it
const r=G.rng(11+FROM*3+side),ck=[];for(let i=0;i<14;i++){let x=(r()-.5)*1.2,z=(r()-.5)*3,a=r()*6.28;for(let k=0;k<3;k++){const l=.4+r()*.9,nx=x+Math.cos(a)*l,nz=z+Math.sin(a)*l;ck.push(x,.1,z,nx,.1,nz);x=nx;z=nz;a+=(r()-.5)*1.2}}
for(let i=0;i<6;i++){const z=(i-2.5)*.9;ck.push(-2,.1,z,-6-r()*3,.1,z+(r()-.5)*.6)}
const cl=L.cracks=G.lineset(ck,C.lime,0);cl.material.transparent=true;lg.add(cl)}
const lab=[[name,.62,PW+2.6,C.lime],[far?'HOLD LONGER  >  '+far[2]:'SPACE = LAUNCH',.5,PW+3.8,C.cyan]];
lab.forEach(([s,h,,col],i)=>{const m=G.text(s,h,col,1);m.rotation.order='YXZ';m.rotation.y=-side*Math.PI/2;m.rotation.x=-Math.PI/2;m.position.set(side*(LX+3.3+i*1.15),.08,LZ);g.add(m)});// labels run along the map edge, clear of the mixer
const BAND=new Float32Array(12*6),bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(BAND,3));const band=L.band=new T.LineSegments(bg,G.mat(C.lime,1));band.frustumCulled=false;g.add(band);
// LINEAGE form: wooden catapult (base on wheels, A-frame, throwing arm with a bucket, stop bar)
{const cat=L.cat=new T.Group();cat.visible=false;lg.add(cat);const bx=(w,h,d,x,y,z,rz=0)=>{const b=G.box(w,h,d,C.lime,1);b.position.set(x,y,z);b.rotation.z=rz;cat.add(b);return b};
for(const z of[-1.4,1.4]){bx(8.6,.45,.45,-5,.55,z);const w1=G.poly(.75,14,C.lime,1);w1.position.set(-8,.75,z*1.2);cat.add(w1);const w2=G.poly(.75,14,C.lime,1);w2.position.set(-2,.75,z*1.2);cat.add(w2);
const sp=[];for(const x of[-8,-2])for(let i=0;i<4;i++){const a=i/4*Math.PI;sp.push(x+Math.cos(a)*.75,.75+Math.sin(a)*.75,z*1.2,x-Math.cos(a)*.75,.75-Math.sin(a)*.75,z*1.2)}cat.add(G.lineset(sp,C.lime,1));
bx(.35,2.6,.35,CPX-.9,1.6,z,-.38);bx(.35,2.6,.35,CPX+.9,1.6,z,.38)}
bx(.4,.4,3.2,-8.6,.55,0);bx(.4,.4,3.2,-1.4,.55,0);bx(.3,.3,3.2,CPX,CPY,0);bx(.35,.35,3.2,-1.9,3.3,0);bx(.3,1.2,.3,-1.9,2.6,1.4);bx(.3,1.2,.3,-1.9,2.6,-1.4);
const arm=L.arm=new T.Group();arm.position.set(CPX,CPY,0);cat.add(arm);const ab=G.box(CAL+.6,.32,.32,C.lime,1);ab.position.x=CAL/2-.3;arm.add(ab);
const bq=[],R0=.95;for(let i=0;i<10;i++){const a=i/10*6.2832,b=(i+1)/10*6.2832;bq.push(CAL+Math.cos(a)*R0,.35,Math.sin(a)*R0,CAL+Math.cos(b)*R0,.35,Math.sin(b)*R0);if(i%2===0)bq.push(CAL+Math.cos(a)*R0,.35,Math.sin(a)*R0,CAL+Math.cos(a)*.4,-.25,Math.sin(a)*.4)}arm.add(G.lineset(bq,C.lime,1));
const rp=L.crope=G.lineset([0,0,0,0,0,0],C.cyan,1);rp.frustumCulled=false;cat.add(rp);L.th=TH_REST;L.sw=-1}
// PUBG form: the launcher becomes a helipad (square deck, ring, H, corner lights) centred where the player stands
{const pad=L.pad=new T.Group();pad.visible=false;pad.position.set(-3.3,0,0);lg.add(pad);const q=[],sq=(h,y)=>q.push(-h,y,-h,h,y,-h,h,y,-h,h,y,h,h,y,h,-h,y,h,-h,y,h,-h,y,-h);sq(4.2,.08);sq(3.8,.08);
for(let i=0;i<40;i++){const a=i/40*6.2832,b=(i+1)/40*6.2832;for(const r0 of[2.9,2.6])q.push(Math.cos(a)*r0,.09,Math.sin(a)*r0,Math.cos(b)*r0,.09,Math.sin(b)*r0)}
for(const z of[-.75,.75])q.push(-1.2,.1,z,1.2,.1,z);q.push(0,.1,-.75,0,.1,.75);for(let i=-4;i<=4;i++)if(i)q.push(i*.9,.08,-4.2,i*.9-.35,.08,-3.8,i*.9,.08,4.2,i*.9-.35,.08,3.8);
pad.add(G.lineset(q,C.lime,1));const deck=G.rect(8.4,8.4,C.lime,.25);deck.rotation.x=-Math.PI/2;deck.position.y=.06;pad.add(deck);
L.lights=[];for(const x of[-4,4])for(const z of[-4,4]){const b=G.box(.35,.35,.35,C.lime,1);b.position.set(x,.2,z);pad.add(b);L.lights.push(b)}
const wl=G.text('HELIPAD',.5,C.lime,1);wl.rotation.x=-Math.PI/2;wl.rotation.z=Math.PI/2;wl.position.set(-4.9,.08,0);pad.add(wl)}
const rest=[side*(LX-.5),PH-.5,LZ];L.pouch=rest.slice();L.pv=[0,0,0];L.rest=rest;
L.draw=()=>{let o=0;const P=L.pouch,seg=(a,b)=>{BAND.set([...a,...b],o);o+=6},pw=.5,th=L.lean,tx=X0-side*Math.sin(th)*PH,ty=Math.cos(th)*PH-.05,ov=Math.max(0,S.c-1)*(cur===L?1:0);
for(const tz of[LZ-PW,LZ+PW]){const tp=[tx,ty,tz];seg(tp,P);seg([tp[0],tp[1]-.18,tp[2]],[P[0],P[1]-.18,P[2]]);
if(ov>0){const j=(Math.random()-.5)*.3*ov;seg([tp[0],tp[1]+.18,tp[2]],[P[0]+j,P[1]+.18+j,P[2]])}else seg(tp,tp)}
seg([P[0],P[1]+.25,P[2]-pw],[P[0],P[1]+.25,P[2]+pw]);seg([P[0],P[1]-.45,P[2]-pw],[P[0],P[1]-.45,P[2]+pw]);seg([P[0],P[1]+.25,P[2]-pw],[P[0],P[1]-.45,P[2]-pw]);seg([P[0],P[1]+.25,P[2]+pw],[P[0],P[1]-.45,P[2]+pw]);bg.attributes.position.needsUpdate=true};L.draw();
L.GR=[];for(const s of[-1,1])for(let k=0;k<4;k++)L.GR.push([OF+side*(LX-.3),ZY+PH-.5-k*.42,LZ+s*(PW-.05-k*.22)]);
L.GRAB=[OF+side*(LX-3.3),LZ];L.PULL=[OF+side*(LX-7.8),LZ];L.PULL2=[OF+side*(LX-11),LZ];L.OF=OF;
G.inter.push({area:FROM,x:L.GRAB[0]-side*.3,z:LZ,r:3.2,kind:'use',sling:side,label:(ko||name)+' 발사'+(far?' · 더 길게: '+far[1]:''),fn:()=>G.sling(L)});
return L}
const LS=[
 launcher(2,5,1,"PACHELBEL'S CANON","PACHELBEL'S CANON 으로",[6,'일종의 고백으로','A KIND OF CONFESSION']),
 launcher(5,2,-1,'AIR IN G','AIR IN G 로'),
 launcher(5,6,1,'A KIND OF CONFESSION','일종의 고백으로'),
 launcher(6,5,-1,"PACHELBEL'S CANON","PACHELBEL'S CANON 으로",[2,'AIR IN G 로','AIR IN G'])];
const maxC=L=>L&&L.far?2:1;
const bucketW=(L,th)=>{const lx=CPX+Math.cos(th)*CAL,ly=CPY+Math.sin(th)*CAL;return[L.OF+L.side*(LX+lx),ZY+ly+.2]};G.slingFar=()=>!!(cur&&cur.far);
G.sling=L=>{if(!L||ch.state!=='walk'||G.view!=='3d')return;cur=L;ch.auto=null;ch.vx=ch.vz=0;ch.state='sgrab';S.t=0;S.c=0;S.charging=false;S.from=ch.pos.clone();S.yaw0=ch.yaw;A.sfx('hang')};
G.slingFree=()=>{if(ch.state!=='stuck')return;ch.state='sfree';S.t=0;S.r0=((S.roll%6.2832)+6.2832)%6.2832;if(S.r0>Math.PI)S.r0-=6.2832;A.sfx('tab');W.ripple(ch.pos.x,ch.pos.z,0x000000,2.6,ZY);MK[S.dest.TO].t=0};
// ---- shared arrival (switch map, mode, travel event)
function arrive(TO){ch.area=TO;W.setArea(TO);G.setMode(TO<5?TO:2,true);G.emit('travel',TO)}
// ---- PUBG: wireframe helicopter picks the player up, flies over, drops them; parachute down to the map
const HG=new T.Group();HG.visible=false;G.scene.add(HG);const HB=new T.Group();HG.add(HB);
{const bx=(w,h,d,x,y,z)=>{const b=G.box(w,h,d,C.lime,1);b.position.set(x,y,z);HB.add(b);return b};
bx(4.6,2.2,2.4,0,0,0);bx(1.6,1.5,2.0,2.6,-.2,0);bx(5.2,.5,.5,-4.8,.45,0);bx(.4,1.8,.25,-7.3,1.1,0);
const q=[];for(const z of[-1.3,1.3])q.push(-2.4,-1.9,z,2.6,-1.9,z, 2.6,-1.9,z,3.2,-1.5,z, -1.2,-1.9,z,-1,-1.1,z, 1.4,-1.9,z,1.2,-1.1,z);
q.push(0,1.1,0,0,1.7,0);HB.add(G.lineset(q,C.lime,1))}
const ROT=new T.Group();ROT.position.set(0,1.75,0);HB.add(ROT);ROT.add(G.lineset([-6,0,0,6,0,0,0,0,-6,0,0,6],C.lime,1));
const TR=new T.Group();TR.position.set(-7.3,1.4,.2);HB.add(TR);TR.add(G.lineset([0,-1.1,0,0,1.1,0,-1.1,0,0,1.1,0,0],C.lime,1));
const ROPE=new Float32Array(6),rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(ROPE,3));const rope=new T.LineSegments(rg,G.mat(C.cyan,1));rope.frustumCulled=false;rope.visible=false;G.scene.add(rope);
const CHUTE=new T.Group();CHUTE.visible=false;G.scene.add(CHUTE);const CAN=new T.Group();CHUTE.add(CAN);
{const q=[],N=12,RAD=3.2,TOP=4.6;for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832;for(let k=0;k<6;k++){const u0=k/6,u1=(k+1)/6,y0=TOP+Math.cos(u0*Math.PI/2)*1.4,y1=TOP+Math.cos(u1*Math.PI/2)*1.4,r0=Math.sin(u0*Math.PI/2)*RAD,r1=Math.sin(u1*Math.PI/2)*RAD;q.push(Math.cos(a)*r0,y0,Math.sin(a)*r0,Math.cos(a)*r1,y1,Math.sin(a)*r1)}
q.push(Math.cos(a)*RAD,TOP,Math.sin(a)*RAD,Math.cos(b)*RAD,TOP,Math.sin(b)*RAD);if(i%2===0)q.push(Math.cos(a)*RAD,TOP,Math.sin(a)*RAD,0,1.5,0)}
CAN.add(G.lineset(q,C.lime,1))}
const setOp=(g,k)=>g.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=k}});
function heliStep(dt,t,L){const p=ch.pos,D=S.dest,sd=L.side,far=D.via!=null,x0=S.x0,xL=D.land[0],T1=.9,T2=T1+.7,T3=T2+(far?3:1.8),T4=T3+.45,T5=T4+1.35,T_=S.t,hang=4.2;
ROT.rotation.y+=dt*28;TR.rotation.z+=dt*34;HG.visible=true;ch.yaw=L.yaw;
for(let i=0;i<3;i++){L.pv[i]+=((L.rest[i]-L.pouch[i])*90-L.pv[i]*7)*dt;L.pouch[i]+=L.pv[i]*dt}L.draw();
let hx,hy,tilt=0;
if(T_<T1){const e=ease(T_/T1);hx=x0-sd*26*(1-e);hy=ZY+20-11*e;tilt=.25*(1-e);setOp(HG,Math.min(1,T_/.3))}
else if(T_<T2){hx=x0;hy=ZY+9+Math.sin(t*3)*.15}
else if(T_<T3){const k=(T_-T2)/(T3-T2),e=ease(k);hx=x0+(xL-x0)*e;hy=ZY+9+(far?9:6)*Math.sin(k*Math.PI)+3*e;tilt=.22*Math.sin(k*Math.PI)}
else{const k=T_-T3;hx=xL+sd*k*14;hy=ZY+12+k*4;tilt=.3;setOp(HG,Math.max(0,1-k/1.6))}
HG.position.set(hx,hy,LZ);HG.rotation.y=sd>0?0:Math.PI;HB.rotation.z=-tilt;// nose dips toward the flight direction
let mode='idle',agit=0;
if(T_<T1){mode='idle'}
else if(T_<T2){const e=ease((T_-T1)/(T2-T1));if(S.hx0==null){S.hx0=p.x;S.hy0=p.y}p.set(S.hx0+(hx-S.hx0)*e,S.hy0+(hy-hang-S.hy0)*e,LZ);mode='held';agit=.2}
else if(T_<T3){p.set(hx+Math.sin(t*2.2)*.25,hy-hang,LZ)}
else if(T_<T4){if(!S.drop){S.drop=1;S.dy=hy-hang;S.dx=hx;A.sfx('tab')}const k=(T_-T3)/(T4-T3);p.set(S.dx,S.dy-3*k*k,LZ);mode='held';agit=.6}
else{if(!S.open){S.open=1;S.oy=p.y;A.sfx('hang');CHUTE.visible=true}const k=Math.min(1,(T_-T4)/(T5-T4)),sw=Math.sin((T_-T4)*2.4)*.6;p.set(S.dx+(xL-S.dx)*ease(k)+sw*(1-k),S.oy+(ZY-S.oy)*k,LZ);
const o=Math.min(1,(T_-T4)/.35);CAN.scale.set(.2+.8*o,.4+.6*o,.2+.8*o);CHUTE.position.set(p.x,p.y,p.z);CHUTE.rotation.z=-sw*.08;setOp(CHUTE,1);
if(k>=1){S.drop=S.open=0;S.hx0=null;ch.state='walk';ch.vx=ch.vz=0;p.y=ZY;arrive(D.TO);A.sfx('splash');W.ripple(p.x,p.z,0x000000,3,ZY);S.cfade=1;HG.visible=false;rope.visible=false;L.pouch=L.rest.slice();L.pv=[0,0,0];L.draw();return{mode:'idle',sx:1,sy:1,sz:1}}}
rope.visible=T_>=T1&&T_<T3;if(rope.visible){ROPE.set([hx,hy-1.2,LZ,p.x,p.y+2.2,LZ]);rg.attributes.position.needsUpdate=true}
return{mode,sx:1,sy:1,sz:1,agit}}
// canopy collapses after landing
G.ticks.push(dt=>{if(S.cfade>0){S.cfade=Math.max(0,S.cfade-dt*1.4);CAN.scale.y=.2+.8*S.cfade;CHUTE.position.y-=dt*1.2;setOp(CHUTE,S.cfade);if(!S.cfade)CHUTE.visible=false}});
G.slingStep=(dt,t)=>{const p=ch.pos,st=ch.state,L=cur;S.t+=dt;if(!L){ch.state='walk';return{mode:'idle',sx:1,sy:1,sz:1}}const sd=L.side;
if(st==='sgrab'&&CAT()){const k=Math.min(1,S.t/.5),e=ease(k),b=bucketW(L,TH_REST);p.set(S.from.x+(b[0]-S.from.x)*e,S.from.y+(b[1]-S.from.y)*e+Math.sin(k*Math.PI)*2,S.from.z+(LZ-S.from.z)*e);ch.yaw=yawTo(S.yaw0,L.yaw,e);
if(k>=1){ch.state='shold';S.t=0;A.sfx('hang')}return{mode:'idle',sx:1,sy:1,sz:1}}
if(st==='sgrab'){const k=Math.min(1,S.t/.35),e=ease(k);p.set(S.from.x+(L.GRAB[0]-S.from.x)*e,ZY+Math.sin(k*Math.PI)*.6,S.from.z+(L.GRAB[1]-S.from.z)*e);ch.yaw=yawTo(S.yaw0,L.yaw,e);
if(k>=1){ch.state='shold';S.t=0;A.sfx('hang');W.ripple(p.x,p.z,0x000000,1.6,ZY)}return{mode:'grip',grips:L.GR,sx:1,sy:1,sz:1,agit:.1}}
// pull back: stage 1 eases GRAB→PULL, overdrive pushes further to PULL2 with a shaking body
const pullPose=(L,c,jit)=>{const e1=ease(Math.min(1,c)),e2=ease(Math.max(0,c-1)),sd=L.side,sh=jit?(Math.random()-.5)*(.08*Math.min(1,c)+.35*e2):0;
if(HELI()){p.set(L.GRAB[0]+sh*.3,ZY,LZ);ch.yaw=L.yaw;return[e1*.3,e2*.3]}
if(CAT()){L.th=TH_REST+.22*e1+.16*e2;const b=bucketW(L,L.th);p.set(b[0]+sh*.4,b[1],LZ);ch.yaw=L.yaw;return[e1*.3,e2*.3]}
p.set(L.GRAB[0]+(L.PULL[0]-L.GRAB[0])*e1+(L.PULL2[0]-L.PULL[0])*e2+sh,ZY+.15*e1+.25*e2+(jit?Math.abs(sh)*.6:0),LZ+(jit?(Math.random()-.5)*.25*e2:0));ch.yaw=L.yaw;
L.pouch=[p.x-L.OF-sd*(1.1*e1+.5*e2),1.0+.3*(1-e1)-.15*e2,LZ];L.draw();return[e1,e2]};
if(st==='shold'){const mc=maxC(L);if(S.charging){const was=S.c;S.c=Math.min(mc,S.c+dt/CH);
if(was<TH&&S.c>=TH){A.sfx('blip');W.ripple(p.x,p.z,0x000000,2,ZY)}
if(was<1&&S.c>=1&&L.far){A.sfx('slam');W.ripple(p.x,p.z,0x000000,3.4,ZY);G.toast('OVERDRIVE · 더 당기면 '+L.far.name.replace(/(으로|로)$/,'')+'까지')}
if(was<TH2&&S.c>=TH2){A.sfx('blip');A.sfx('splash');W.ripple(p.x,p.z,0x000000,5,ZY);setTimeout(()=>W.ripple(p.x,p.z,0x000000,7,ZY),120)}
if(Math.random()<dt*(6+Math.min(1,S.c)*14+Math.max(0,S.c-1)*30))A.sfx('tick')}else S.c=Math.max(0,S.c-dt*2.5);
const[e1,e2]=pullPose(L,S.c,S.charging);
if(!S.charging&&S.c<.02&&G.keys&&(G.keys.up||G.keys.down||G.keys.left||G.keys.right)){ch.state='sdrop';S.t=0;A.sfx('tick')}
return{mode:'grip',grips:L.GR,sx:1-.12*e1-.1*e2,sy:1-.18*e1-.12*e2,sz:1+.32*e1+.35*e2,agit:.08+.3*e1+(S.c>=TH?.25:0)+.6*e2}}
if(st==='sback'){const k=Math.min(1,S.t/.32),c=Math.max(0,S.cb*(1-ease(k))-Math.sin(k*Math.PI)*.12*S.cb);const[e1,e2]=pullPose(L,c,false);
if(k>=1){ch.state='shold';S.t=0;S.c=0}return{mode:'grip',grips:L.GR,sx:1-.12*e1+Math.sin(k*9)*.05,sy:1-.18*e1,sz:1+.32*e1+.3*e2,agit:.3}}
if(st==='sdrop'){const k=Math.min(1,S.t/.35),e=ease(k);if(CAT()){const b=bucketW(L,TH_REST);p.set(b[0]+(L.GRAB[0]-sd*1-b[0])*e,b[1]+(ZY-b[1])*e+Math.sin(k*Math.PI)*1.2,LZ)}else p.set(L.GRAB[0]-sd*2.4*e,ZY+Math.sin(k*Math.PI)*1.2,LZ);L.pouch=L.rest.slice();L.draw();if(k>=1){ch.state='walk';ch.vx=ch.vz=0;p.y=ZY;W.ripple(p.x,p.z,0x000000,1.6,ZY);return{mode:'idle',sx:1,sy:1,sz:1}}return{mode:'held',sx:1,sy:1,sz:1,agit:.4}}
if(st==='sfly'){const D=S.dest,F=S.fly,k=Math.min(1,S.t/F.tf),x=S.x0+(D.land[0]-S.x0)*k,y0=ZY,y1=ZY-BURY,y=y0+(y1-y0)*k+4*F.apex*k*(1-k)+(S.yo||0)*(1-k);p.set(x,y,LZ);ch.yaw=L.yaw;
const vy=(y1-y0)+4*F.apex*(1-2*k),vx=Math.abs(D.land[0]-S.x0);S.pitch=Math.atan2(vy,vx);S.roll+=dt*F.spin*(1-.25*k);
if(D.via!=null&&Math.random()<dt*14)W.ripple(x,LZ,0x000000,1.2+Math.random()*1.5,ZY);// overdrive: ripples race along the ground below
for(let i=0;i<3;i++){L.pv[i]+=((L.rest[i]-L.pouch[i])*90-L.pv[i]*7)*dt;L.pouch[i]+=L.pv[i]*dt}L.draw();
if(k>=1){const TO=D.TO,M=MK[TO];ch.state='stuck';S.t=0;arrive(TO);A.sfx('slam');A.sfx('splash');
const mx=D.land[0]+sd*.35,big=D.via!=null?1.45:1;M.g.position.set(mx-G.O(TO).x,0,LZ);M.g.scale.setScalar(big);M.g.rotation.y=Math.random()*6;M.g.visible=true;M.t=-1;M.op(1);
W.ripple(mx,LZ,0x000000,4.2*big,ZY);setTimeout(()=>W.ripple(mx,LZ,0x000000,6.5*big,ZY),140);if(big>1){setTimeout(()=>W.ripple(mx,LZ,0x000000,10,ZY),300);G.slingShake=1.6}L.pouch=L.rest.slice();L.pv=[0,0,0];L.draw()}
if(TM())return{mode:'held',sx:1,sy:1,sz:1,agit:D.via!=null?.9:.7};
return{mode:'drill',rq:rq(sd*S.pitch,S.roll),sx:D.via!=null?.7:.78,sy:D.via!=null?.7:.78,sz:D.via!=null?1.6:1.4,agit:D.via!=null?.45:.25}}
if(st==='stuck'){const D=S.dest;if(TM()){p.set(D.land[0],ZY-1.05,LZ);ch.yaw=L.yaw;return{mode:'held',sx:1,sy:1,sz:1,agit:.5}}p.set(D.land[0],ZY-BURY,LZ);ch.yaw=L.yaw;const w=Math.sin(t*7)*.03;return{mode:'drill',rq:rq(sd*(PITCH_STUCK+w),S.roll),sx:.82,sy:.82,sz:1.3,agit:.12}}
if(st==='sfree'){const D=S.dest,k=Math.min(1,S.t/.6),e=ease(k),BY=TM()?1.05:BURY;p.set(D.land[0]-sd*1.6*e,ZY-BY*(1-e)+Math.sin(k*Math.PI)*2.4,LZ);ch.yaw=L.yaw;
if(k>=1){ch.state='walk';ch.vx=ch.vz=0;p.y=ZY;A.sfx('splash');W.ripple(p.x,p.z,0x000000,2.4,ZY);return{mode:'idle',sx:1,sy:1,sz:1}}
return e<.55&&!TM()?{mode:'drill',rq:rq(sd*PITCH_STUCK*(1-e/.55),S.r0*(1-e/.55)),sx:.85,sy:.85,sz:1.25,agit:.4}:{mode:'held',sx:1,sy:1,sz:1,agit:.6}}
if(st==='sheli')return heliStep(dt,t,L);
return{mode:'idle',sx:1,sy:1,sz:1}};
function release(){if(ch.state!=='shold'||!S.charging)return;S.charging=false;const L=cur,p=ch.pos;
if(S.c>=TH){const farGo=L.far&&S.c>=TH2;S.dest=farGo?L.far:L.near;S.fly=farGo?FLY.far:FLY.near;ch.state=HELI()?'sheli':'sfly';S.drop=S.open=0;S.yo=0;if(CAT()&&!HELI()){L.sw=0;L.thRel=L.th;const b=bucketW(L,TH_FIRE);S.x0=b[0];S.yo=b[1]-ZY}S.t=0;S.roll=0;S.x0=p.x;
W.zones[S.dest.TO].visible=true;if(farGo)W.zones[S.dest.via].visible=true;A.sfx('slam');A.sfx('tab');W.ripple(p.x,p.z,0x000000,farGo?5:3,ZY);L.pv=[0,0,0];
L.lv=-(farGo?9:4)*(S.c>1?1:.4);if(farGo){A.sfx('splash');G.slingShake=1.2}}// the fork springs forward and wobbles back
else{ch.state='sback';S.t=0;S.cb=S.c;A.sfx('hang');if(S.c>.15)G.toast('게이지가 선을 넘으면 놓아 주세요')}}
addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat)return;const t=e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;if(ch.state==='shold'&&G.view==='3d'){S.charging=true;A.sfx('tick')}},true);
addEventListener('keyup',e=>{if(e.code==='Space')release()});addEventListener('blur',()=>{if(S.charging){S.charging=false;S.c=0}});
{const b=document.querySelector('#acts button[data-k="enter"]');if(b){b.addEventListener('pointerdown',()=>{if(ch.state==='shold'){S.charging=true;A.sfx('tick')}});const up=()=>release();b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)}}
// ---- gauge: one line for single launchers; two lines (near / far) for the outer launchers
const gs=document.createElement('style');gs.textContent='#slg{position:fixed;z-index:26;left:0;top:0;width:170px;transform:translate(-50%,-100%);pointer-events:none;font:700 10px var(--fm,monospace);letter-spacing:.08em;color:#000}#slg .b{position:relative;height:12px;border:2px solid #000;background:#fff;margin-top:3px}#slg .f{position:absolute;left:0;top:0;bottom:0;background:#000;width:0}#slg .f2{position:absolute;top:0;bottom:0;width:0;background:repeating-linear-gradient(45deg,#000 0 3px,#fff 3px 6px)}#slg .m{position:absolute;top:-5px;bottom:-5px;width:2px;background:#000}#slg .m:after{content:"";position:absolute;left:-3px;top:-4px;border:4px solid transparent;border-top-color:#000}#slg .m i{position:absolute;top:-17px;left:50%;transform:translateX(-50%);font-style:normal;font-size:8px;white-space:nowrap;background:#fff;padding:0 2px}#slg.ok .b{box-shadow:0 0 0 2px #fff,0 0 0 4px #000}#slg.od .b{animation:slgq .08s infinite}#slg.ok2 .b{box-shadow:0 0 0 2px #fff,0 0 0 4px #000,0 0 0 6px #fff,0 0 0 8px #000}@keyframes slgq{0%{transform:translate(-1px,0)}50%{transform:translate(1px,1px)}100%{transform:translate(0,-1px)}}#slg span{background:#fff;padding:0 3px}';document.head.appendChild(gs);
const gd=document.createElement('div');gd.id='slg';gd.hidden=true;gd.innerHTML='<span>POWER</span><div class="b"><div class="f"></div><div class="f2"></div><div class="m m1"><i></i></div><div class="m m2"><i></i></div></div>';document.body.appendChild(gd);
const gf=gd.querySelector('.f'),gf2=gd.querySelector('.f2'),m1=gd.querySelector('.m1'),m2=gd.querySelector('.m2');let gFor=null;
G.ticks.push(()=>{const on=G.view==='3d'&&(ch.state==='shold'||ch.state==='sback');if(gd.hidden===on)gd.hidden=!on;if(!on)return;const L=cur,mc=maxC(L);
if(gFor!==L){gFor=L;m1.style.left=(TH/mc*100)+'%';m1.firstChild.textContent=L.far?L.near.name.replace(/ ?(으로|로)$/,'').replace("PACHELBEL'S ",''):'';m2.hidden=!L.far;if(L.far){m2.style.left=(TH2/mc*100)+'%';m2.firstChild.textContent=L.far.name.replace(/ ?(으로|로)$/,'')}gd.style.width=L.far?'210px':'150px'}
const h=G.headScreen();gd.style.left=h.x+'px';gd.style.top=(h.y-(G.slingYaw?96:46))+'px';gf.style.width=(Math.min(1,S.c)/mc*100).toFixed(1)+'%';
gf2.style.left=(1/mc*100)+'%';gf2.style.width=(Math.max(0,S.c-1)/mc*100).toFixed(1)+'%';gd.classList.toggle('ok',S.c>=TH);gd.classList.toggle('od',S.c>1&&S.charging);gd.classList.toggle('ok2',!!L.far&&S.c>=TH2)});
// ---- camera swing, fork lean/recoil, cracks, shake, crater fade
const AIM={sgrab:1,shold:1,sback:1,sfly:1,sheli:1};
G.ticks.push(dt=>{if(AIM[ch.state]&&cur){G.slingYaw+=(cur.camYaw-G.slingYaw)*Math.min(1,dt*(ch.state==='sfly'?3.2:2.6))}else{G.slingYaw+=(0-G.slingYaw)*Math.min(1,dt*1.8);if(Math.abs(G.slingYaw)<.0005)G.slingYaw=0}
const od=(cur&&ch.state==='shold')?Math.max(0,S.c-1):0;G.slingShake=Math.max(od*.35*(S.charging?1:0),G.slingShake*Math.pow(.02,dt));if(G.slingShake<.01)G.slingShake=0;
{const hp=HELI(),ct=CAT();for(const L of LS){if(L.pad.visible!==hp||L.cat.visible!==ct){L.pad.visible=hp;L.cat.visible=ct;const fk=!hp&&!ct;L.fork.visible=L.band.visible=L.plate.visible=L.cracks.visible=fk}
if(ct){if(L.sw>=0){L.sw+=dt;const u=L.sw;L.th=u<.16?L.thRel+(TH_FIRE-L.thRel)*ease(u/.16):u<.35?TH_FIRE-Math.sin((u-.16)/.19*Math.PI)*.08:TH_FIRE+(TH_REST-TH_FIRE)*ease(Math.min(1,(u-.35)/1.2));if(u>1.6){L.sw=-1;L.th=TH_REST}}
else if(!(L===cur&&(ch.state==='shold'||ch.state==='sback'||ch.state==='sgrab')))L.th+=(TH_REST-L.th)*Math.min(1,dt*6);L.arm.rotation.z=L.th;
const bl=CPX+Math.cos(L.th)*CAL,by=CPY+Math.sin(L.th)*CAL;L.crope.geometry.attributes.position.array.set([bl,by,0,-8.6,.8,0]);L.crope.geometry.attributes.position.needsUpdate=true;L.crope.visible=L.sw<0||L.sw>1.4}if(hp){const bl=(Math.sin(performance.now()/260)>0);L.lights.forEach((b,i)=>b.visible=bl===(i%2===0))}}}
for(const L of LS){const hold=L===cur&&(ch.state==='shold'||ch.state==='sback');const target=hold?.05*Math.min(1,S.c)+.26*Math.max(0,S.c-1):0;
L.lv+=((target-L.lean)*120-L.lv*(hold?14:5))*dt;L.lean+=L.lv*dt;const j=hold&&S.charging?(Math.random()-.5)*.05*Math.max(0,S.c-1):0;L.fork.rotation.z=L.lean+j;
const ck=hold?Math.max(0,S.c-1):Math.max(0,L.cracks.material.opacity-dt*.6);L.cracks.material.opacity=ck;if(Math.abs(L.lv)>.002||hold)L.draw()}
for(const k in MK){const M=MK[k];if(M.t>=0){M.t+=dt;const q=M.t<1.5?1:Math.max(0,1-(M.t-1.5)/5);M.op(q);if(q<=0){M.g.visible=false;M.t=-1}}}});
G.on('travel',a=>{for(const k in MK)if(+k!==a&&!(ch.state==='stuck'&&S.dest&&S.dest.TO===+k)){MK[k].g.visible=false;MK[k].t=-1}});
})();
