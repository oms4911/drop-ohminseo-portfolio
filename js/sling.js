// MOCK UP → PACHELBEL'S CANON: a slingshot launcher at the right edge of the MOCK UP map.
// Space at the launcher: every leg grabs the fork, the body pulls back, then it flies right as a spinning drill,
// lands nose-first and sticks in the ground (crater mark). Space again breaks free; the mark fades out.
(()=>{const T=THREE,C=G.C,W=G.world,A=G.audio,ZY=G.ZY,ch=G.ch,ease=k=>k*k*(3-2*k),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const FROM=2,TO=5,LX=30.5,LZ=2,PW=2.4,PH=3.4,STEM=1.3;
const OF=G.O(FROM).x,OT=G.O(TO).x,g=W.zones[FROM];
// ---------- launcher model (Y fork + rubber band) ----------
const lg=new T.Group();lg.position.set(LX,0,LZ);g.add(lg);
{const pl=G.rect(3.4,PW*2+2.4,C.lime,1);pl.rotation.x=-Math.PI/2;pl.position.y=.07;lg.add(pl);
const st=G.box(.62,STEM,.62,C.lime,1);st.position.y=STEM/2;lg.add(st);
const dz=PW,dy=PH-STEM,L=Math.hypot(dz,dy);for(const s of[-1,1]){const arm=G.box(.5,L,.5,C.lime,1);arm.rotation.x=s*Math.atan2(dz,dy);arm.position.set(0,STEM+dy/2,s*dz/2);lg.add(arm);
const cap=G.box(.78,.34,.78,C.lime,1);cap.position.set(0,PH+.12,s*PW);lg.add(cap);const gr=[];for(let k=0;k<4;k++)gr.push(-.3,PH-.6-k*.32,s*PW-.26,-.3,PH-.6-k*.32,s*PW+.26);lg.add(G.lineset(gr,C.lime,1))}
const lab=G.text("PACHELBEL'S CANON",.62,C.lime,1);lab.rotation.x=-Math.PI/2;lab.position.set(-5.4,.08,PW+2.6);lg.add(lab);
const l2=G.text('SPACE = LAUNCH',.5,C.cyan,1);l2.rotation.x=-Math.PI/2;l2.position.set(-5.4,.08,PW+3.8);lg.add(l2);
const ar=[];for(const x0 of[-9.2,-8.2])ar.push(x0,.08,-.5,x0+.7,.08,0,x0+.7,.08,0,x0,.08,.5);lg.add(G.lineset(ar,C.cyan,1))}
// band: two strands from the fork tops to the pouch, plus the pouch itself
const BAND=new Float32Array(10*6),bandG=new T.BufferGeometry();bandG.setAttribute('position',new T.BufferAttribute(BAND,3));
const band=new T.LineSegments(bandG,G.mat(C.lime,1));band.frustumCulled=false;g.add(band);
const tops=[[LX,PH-.05,LZ-PW],[LX,PH-.05,LZ+PW]];let pouch=[LX-.5,PH-.5,LZ],pv=[0,0,0];
function drawBand(){let o=0;const seg=(a,b)=>{BAND.set([...a,...b],o);o+=6};
for(const tp of tops){seg(tp,pouch);seg([tp[0],tp[1]-.18,tp[2]],[pouch[0],pouch[1]-.18,pouch[2]])}
const pw=.5;seg([pouch[0],pouch[1]+.25,pouch[2]-pw],[pouch[0],pouch[1]+.25,pouch[2]+pw]);seg([pouch[0],pouch[1]-.45,pouch[2]-pw],[pouch[0],pouch[1]-.45,pouch[2]+pw]);
seg([pouch[0],pouch[1]+.25,pouch[2]-pw],[pouch[0],pouch[1]-.45,pouch[2]-pw]);seg([pouch[0],pouch[1]+.25,pouch[2]+pw],[pouch[0],pouch[1]-.45,pouch[2]+pw]);
bandG.attributes.position.needsUpdate=true}
drawBand();
// grip points (zone-local → world) on the upper part of both fork arms
const GR=[];for(const s of[-1,1])for(let k=0;k<4;k++)GR.push([OF+LX-.3,ZY+PH-.5-k*.42,LZ+s*(PW-.05-k*.22)]);
// ---------- crater mark (in the CANON map) ----------
const mk=new T.Group();mk.visible=false;W.zones[TO].add(mk);const mkM=[];
{const r=G.rng(77),ring=(R,n,j)=>{const q=[];let f=null;for(let i=0;i<=n;i++){const a=i/n*6.2832,rr=R*(1+(i%n?(r()-.5)*j:0)),pt=[Math.cos(a)*rr,.09,Math.sin(a)*rr];if(f)q.push(...f,...pt);f=pt}return q};
const q1=ring(2.6,22,.28),q2=ring(1.35,16,.2),cr=[];
for(let i=0;i<11;i++){let a=i/11*6.2832+r()*.3,x=Math.cos(a)*1.4,z=Math.sin(a)*1.4;const n=2+Math.floor(r()*3);for(let k=0;k<n;k++){a+=(r()-.5)*.7;const L=.7+r()*.9,nx=x+Math.cos(a)*L,nz=z+Math.sin(a)*L;cr.push(x,.09,z,nx,.09,nz);if(r()<.35){const b=a+(r()<.5?.8:-.8);cr.push(nx,.09,nz,nx+Math.cos(b)*.5,.09,nz+Math.sin(b)*.5)}x=nx;z=nz}}
const sp=[];let f=null;for(let i=0;i<=60;i++){const u=i/60,a=u*6.2832*3,rr=.15+u*1.1,pt=[Math.cos(a)*rr,.1,Math.sin(a)*rr];if(f)sp.push(...f,...pt);f=pt}
[[q1,1],[q2,.85],[cr,.9],[sp,.7]].forEach(([q,o])=>{const l=G.lineset(q,C.lime,o);l.userData.o0=o;mk.add(l);mkM.push(l)});
const dent=G.poly(1.2,24,C.lime,.5);dent.rotation.x=-Math.PI/2;dent.position.y=.08;dent.userData.o0=.5;mk.add(dent);mkM.push(dent)}
let mkT=-1;const mkOp=k=>mkM.forEach(l=>l.material.opacity=l.userData.o0*k);
// ---------- flight plan ----------
const GRAB=[OF+LX-3.3,LZ],PULL=[OF+LX-7.8,LZ],LAND=[OT-14,LZ],TF=2.15,APEX=30,BURY=1.15,SPIN=26,PITCH_STUCK=-1.05;
const qa=new T.Quaternion(),qb=new T.Quaternion(),X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1);
const S={t:0,from:null,roll:0,pitch:0,yaw:0};
const rq=(pitch,roll)=>{qa.setFromAxisAngle(X,roll);qb.setFromAxisAngle(Z,pitch);return qb.clone().multiply(qa)};
G.slingStates={sgrab:1,spull:1,sfly:1,stuck:1,sfree:1};G.slingYaw=0;
G.sling=()=>{if(ch.state!=='walk'||G.view!=='3d')return;ch.auto=null;ch.vx=ch.vz=0;ch.state='sgrab';S.t=0;S.from=ch.pos.clone();S.yaw0=ch.yaw;A.sfx('hang')};
G.slingFree=()=>{if(ch.state!=='stuck')return;ch.state='sfree';S.t=0;S.r0=((S.roll%6.2832)+6.2832)%6.2832;if(S.r0>Math.PI)S.r0-=6.2832;A.sfx('tab');W.ripple(ch.pos.x,ch.pos.z,0x000000,2.6,ZY);mkT=0};
const yawTo=(a,b,k)=>a+((b-a+Math.PI*3)%(Math.PI*2)-Math.PI)*k;
G.slingStep=(dt,t)=>{const p=ch.pos,st=ch.state;S.t+=dt;
if(st==='sgrab'){const k=Math.min(1,S.t/.35),e=ease(k);p.set(S.from.x+(GRAB[0]-S.from.x)*e,ZY+Math.sin(k*Math.PI)*.6,S.from.z+(GRAB[1]-S.from.z)*e);ch.yaw=yawTo(S.yaw0,Math.PI/2,e);
if(k>=1){ch.state='spull';S.t=0;A.sfx('tick')}return{mode:'grip',grips:GR,sx:1,sy:1,sz:1,agit:.1}}
if(st==='spull'){const k=Math.min(1,S.t/.8),e=ease(k);p.set(GRAB[0]+(PULL[0]-GRAB[0])*e,ZY+.15*e,LZ);ch.yaw=Math.PI/2;
const c=[p.x-OF,ZY+1.33,p.z];pouch=[c[0]-1.1*e,1.0+.3*(1-e),c[2]];drawBand();if(k>.4&&Math.random()<dt*14)A.sfx('tick');
if(k>=1){ch.state='sfly';S.t=0;S.roll=0;W.zones[TO].visible=true;A.sfx('slam');A.sfx('tab');W.ripple(p.x,p.z,0x000000,3,ZY);pv=[0,0,0];pouch=[pouch[0],pouch[1],pouch[2]]}
return{mode:'grip',grips:GR,sx:1-.12*e,sy:1-.18*e,sz:1+.32*e,agit:.15+.35*e}}
if(st==='sfly'){const k=Math.min(1,S.t/TF),x=PULL[0]+(LAND[0]-PULL[0])*k,z=PULL[1]+(LAND[1]-PULL[1])*k,y0=ZY,y1=ZY-BURY,y=y0+(y1-y0)*k+4*APEX*k*(1-k);p.set(x,y,z);ch.yaw=Math.PI/2;
const vy=(y1-y0)+4*APEX*(1-2*k),vx=LAND[0]-PULL[0];S.pitch=Math.atan2(vy,vx);S.roll+=dt*SPIN*(1-.25*k);G.slingYaw+=(-Math.PI/2-G.slingYaw)*Math.min(1,dt*3.2);
// band snaps back and wobbles
const rest=[LX-.5,PH-.5,LZ];for(let i=0;i<3;i++){pv[i]+=((rest[i]-pouch[i])*90-pv[i]*7)*dt;pouch[i]+=pv[i]*dt}drawBand();
if(k>=1){ch.state='stuck';S.t=0;S.pitch=PITCH_STUCK;ch.area=TO;W.setArea(TO);G.setMode(2,true);G.emit('travel',TO);A.sfx('slam');A.sfx('splash');
mk.position.set(LAND[0]-OT+.35,0,LAND[1]);mk.rotation.y=Math.random()*6;mk.visible=true;mkT=-1;mkOp(1);W.ripple(p.x+.35,p.z,0x000000,4.2,ZY);setTimeout(()=>W.ripple(p.x+.35,p.z,0x000000,6.5,ZY),140);pouch=rest.slice();pv=[0,0,0];drawBand()}
return{mode:'drill',rq:rq(S.pitch,S.roll),sx:.78,sy:.78,sz:1.4,agit:.25}}
if(st==='stuck'){p.set(LAND[0],ZY-BURY,LAND[1]);ch.yaw=Math.PI/2;const w=Math.sin(t*7)*.03;return{mode:'drill',rq:rq(PITCH_STUCK+w,S.roll),sx:.82,sy:.82,sz:1.3,agit:.12}}
if(st==='sfree'){const k=Math.min(1,S.t/.6),e=ease(k);p.set(LAND[0]-1.6*e,ZY-BURY*(1-e)+Math.sin(k*Math.PI)*2.4,LAND[1]);ch.yaw=Math.PI/2;
if(k>=1){ch.state='walk';ch.vx=ch.vz=0;p.y=ZY;A.sfx('splash');W.ripple(p.x,p.z,0x000000,2.4,ZY);return{mode:'idle',sx:1,sy:1,sz:1}}
return e<.55?{mode:'drill',rq:rq(PITCH_STUCK*(1-e/.55),S.r0*(1-e/.55)),sx:.85,sy:.85,sz:1.25,agit:.4}:{mode:'held',sx:1,sy:1,sz:1,agit:.6}}
return{mode:'idle',sx:1,sy:1,sz:1}};
// camera swing back + crater fade
G.ticks.push((dt)=>{const st=ch.state;if(st!=='sfly'&&st!=='sgrab'&&st!=='spull'&&Math.abs(G.slingYaw)>.0005)G.slingYaw+=(0-G.slingYaw)*Math.min(1,dt*1.8);else if(st!=='sfly'&&Math.abs(G.slingYaw)<=.0005)G.slingYaw=0;
if(mkT>=0){mkT+=dt;const k=mkT<1.5?1:Math.max(0,1-(mkT-1.5)/5);mkOp(k);if(k<=0){mk.visible=false;mkT=-1}}});
G.on('travel',a=>{if(a!==TO&&ch.state!=='stuck'){mk.visible=false;mkT=-1}});
G.inter.push({area:FROM,x:OF+LX-3.6,z:LZ,r:3.2,kind:'use',label:"PACHELBEL'S CANON 으로 발사",fn:()=>G.sling()});
})();
