let sheet,signals=[]
function cue(key){signals.push(key)}
function sprite(context,cx,cy,width,index,cols){
 context.save()
 context.imageSmoothingEnabled=false
 context.drawImage(sheet,index%cols*192,Math.floor(index/cols)*160,192,160,Math.round(cx-width/2),Math.round(cy-width*5/12),width,Math.round(width*5/6))
 context.restore()
}

const W=960,H=540,R=Math.random,S=Math.sin,PI=Math.PI,M=Math.min,X=Math.max,F=Math.floor;
const GOAL=4800,LIMIT=54,HU=[195,48,345];
const CLAY=[{n:"TERRACOTTA",h:376,s:55,v:1,k:1,r:1},{n:"PORCELAIN",h:330,s:22,v:1.35,k:1.15,r:1.5},{n:"MOON CLAY",h:265,s:45,v:1.15,k:.9,r:1.2}];
const SHAPES=[[30,36,45,53,56,54,47,36,26,22,27,34],[24,28,36,44,50,54,56,55,50,42,34,36],[40,50,55,54,46,34,25,22,24,30,38,45]];
let c,st="ready",T=0,g,sc,ps=[],pot;
const C=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`;
function rc(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function pl(f,p){c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function el(x,y,a,b,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fill()}
function tx(s,x,y,z,f,al="left"){c.font="900 "+z+"px monospace";c.textAlign=al;c.fillStyle="#140810";c.fillText(s,x+2,y+2);c.fillStyle=f;c.fillText(s,x,y)}
// 正面・上面・側面を持つ立体ブロック
function bx(x,y,w,h,d,u,s,l){rc(x,y,w,h,C(u,s,l));pl(C(u,s,l+13),[x,y,x+d,y-d,x+w+d,y-d,x+w,y]);pl(C(u,s,l*.55),[x+w,y,x+w+d,y-d,x+w+d,y+h-d,x+w,y+h]);rc(x,y+h-2,w,2,C(u,s,l*.6))}
function pn(x,y,w,h,u=28){rc(x+4,y+5,w,h,"rgba(0,0,0,.4)");rc(x,y,w,h,C(u,60,38));rc(x+2,y+2,w-4,h-4,"#1b0f1c");rc(x+4,y+4,w-8,3,C(u,50,24));for(const a of [x,x+w-7])for(const b of [y,y+h-7])rc(a,b,7,7,C(u,85,62))}
function arrow(x,y,d,z,f){c.save();c.translate(x,y);c.rotate([-PI/2,0,PI/2][d]);pl(f,[0,-z,z,0,z*.4,0,z*.4,z,-z*.4,z,-z*.4,0,-z,0]);c.restore()}
function burstP(x,y,n,h,v,z=6){for(let i=0;i<n&&ps.length<300;i++){const a=R()*PI*2,q=v*(.3+R());ps.push({x,y,vx:Math.cos(a)*q,vy:S(a)*q-v*.5,l:.4+R()*.7,h:h+R()*20,z:z*(.5+R()*.7),g:520})}}
function newPot(a=0){pot={a,raw:0,heat:.08,cr:0,k:0,sq:0,c:CLAY[g.sold||g.lives<3?F(R()*3):0],g:F(R()*360),r:Array.from({length:12},(_,i)=>36+S(i*.27)*6+R()*4),to:SHAPES[F(R()*3)],z:Array.from({length:4},()=>[R()*50-25,R()*.5+.25,R()*9])}}
function reset(){
g={t:0,gold:0,show:0,chain:0,best:0,combo:0,mx:0,lives:3,notes:[],nt:2,ld:1,sold:0,shake:0,fl:0,fh:20,pulse:0,ham:[0,0,0],msg:"",mt:0,mh:40,shelf:[],fly:[],spin:0};
sc={h:[258,285,225,320][F(R()*4)],v:R()<.5?265:695,m:R()*500+230,stars:Array.from({length:60},()=>[R()*W,R()*250,R()*9]),a:Array.from({length:49},(_,i)=>50+S(i*.35+R())*18+R()*22),b:Array.from({length:41},(_,i)=>24+S(i*.6)*12+R()*30),lava:Array.from({length:3},()=>[R()*70-35,R()*2-1,R()*9]),cr:Array.from({length:12},()=>[R()*W,350+R()*85,20+R()*50])};
ps=[];newPot()}
const mult=()=>1+pot.heat*pot.heat*5;
const risk=()=>M(.65,Math.pow(X(0,pot.heat-.6)/.4,1.5)*.42*pot.c.r);
const windowOpen=()=>Math.abs(pot.heat-[.44,.57,.68][g.sold%3])<.055;
  const worth=()=>Math.round(pot.raw*mult()*(1+g.chain*.22)*(windowOpen()?1.6:1));
function say(m,h){g.msg=m;g.mt=.8;g.mh=h}
function end(s){st=s;g.shake=.5;g.fl=.6;g.fh=s=="win"?48:8;if(s=="win")for(let i=0;i<7;i++)burstP(180+i*100,180+R()*120,18,i*50,240,8);else burstP(sc.v,110,70,8,360,11)}
function smash(why){cue("fail");
burstP(480,325,45,pot.c.h,330,13);burstP(480,325,25,22,240,6);
g.chain=0;g.combo=0;g.lives--;g.shake=.55;g.fl=.6;g.fh=5;say(why,5);
g.notes=g.notes.filter(n=>n.t>g.t+1.2);
newPot(-.6);if(g.lives<=0)end("loss")}
function roll(k){if(R()<risk()*k)smash("BUST! CHAIN LOST")}
function miss(m){cue("fail");g.combo=0;pot.cr++;g.shake=X(g.shake,.18);burstP(480,310,8,0,130);if(pot.cr>3)smash("SHATTERED! CHAIN LOST");else{say(m,350);roll(1)}}
function strike(d){
let b=null,e=.18;for(const n of g.notes)if(!n.j){const q=Math.abs(n.t-g.t);if(q<e){e=q;b=n}}
g.ham[d]=b?1:.5;if(!b)return;b.j=1;
if(b.d!=d){miss("WRONG SIDE! CRACK");return}
const p=e<.075;cue(p?"ring":"hit");g.combo++;g.mx=X(g.mx,g.combo);
pot.raw+=((p?12:8)+M(g.combo,20)*.25)*(b.g?2:1)*pot.c.v;
pot.k=M(1,pot.k+.11);pot.sq=1;for(let i=0;i<12;i++)pot.r[i]+=(pot.to[i]-pot.r[i])*.2;
burstP([428,480,532][d],d==1?265:315,p?16:8,b.g?46:HU[d],p?230:150);burstP(210,488,6,HU[d],130,5);
g.shake=X(g.shake,p?.12:.06);
say(b.g?"GOLDEN STRIKE!":g.combo%10==0?g.combo+" COMBO!":p?"PERFECT":"GOOD",b.g?48:p?165:200);
roll(p?.5:1)}
function sell(){
if(pot.raw<=0||pot.a<.1)return;
cue("cash");const v=worth(),hot=pot.heat>=.45;g.gold+=v;g.best=X(g.best,v);g.sold++;if(hot)g.chain++;
say("SOLD +"+v+(hot?"  CHAIN "+g.chain:""),48);g.fl=.25;g.fh=46;
g.fly.push({p:pot,t:0,i:(g.sold-1)%4});
for(let i=0;i<M(26,6+v/40);i++)ps.push({x:480+R()*60-30,y:310+R()*50,coin:1,l:.55+R()*.4,h:46,z:9,vx:R()*300-150,vy:-R()*250,g:0});
g.notes=g.notes.filter(n=>n.t>g.t+.18);newPot();if(g.gold>=GOAL)end("win")}
function drawPot(p,x,y,s,spin){
const h=p.heat,bh=s*(7+3.2*p.k),sq=1+p.sq*.1,hu=p.c.h+(390-p.c.h)*M(1,h*1.3);
el(x,y+2,p.r[0]*s*1.25,9*s,"rgba(0,0,0,.45)");
for(let i=0;i<12;i++){const r=p.r[i]*s*sq,n=Math.ceil(r*2/(9*s)),w=2*r/n,yy=y-(i+1)*bh/sq;
rc(x-r-2*s,yy,2*r+4*s,bh+1,C(hu,50,12));
for(let j=0;j<n;j++){const u=(j+.5)/n*2-1,a=Math.asin(u)+spin,o=(i==4||i==7)&&(F(a*3)&1)||i==10,l=(30+h*34)*(1.18-Math.abs(u+.3)*.6);
rc(x-r+j*w,yy,w-.7,bh,C(o?p.g:hu,o?65:p.c.s+h*40,o?l+8:l));rc(x-r+j*w,yy,w-.7,2*s,C(hu,70,l+12))}}
const ty=y-12*bh/sq,tr=p.r[11]*s*sq;el(x,ty,tr+2*s,8*s,C(hu,60,45+h*30));el(x,ty,tr-5*s,5*s,C(hu,70,9+h*30));
c.lineWidth=3*s;for(let i=0;i<p.cr;i++){const z=p.z[i%4];c.strokeStyle=h>.6?"#fff2a0":"#180509";c.beginPath();let q=x+z[0]*s,v=y-12*bh*z[1]-28*s;for(let k=0;k<6;k++){c.lineTo(q,v);q+=S(z[2]+k*2.4)*11*s;v+=9*s}c.stroke()}
return ty}
function hammer(x,y,dir,a,u){c.save();c.translate(x,y);c.scale(dir,1);c.rotate(-1.15+a*1.2);bx(-2,-5,18,10,4,u,55,48);bx(12,-3,30,6,3,30,50,34);bx(36,-14,17,27,5,HU[dir>0?0:2],55,50);c.restore()}
function backdrop(){
const ten=st=="ready"?.25:M(1,g.t/LIMIT);
let q=c.createLinearGradient(0,0,0,360);q.addColorStop(0,C(sc.h,55,9));q.addColorStop(.6,C(sc.h+40,50,24+ten*6));q.addColorStop(1,C(375,75,42+ten*8));c.fillStyle=q;c.fillRect(0,0,W,H);
for(const s of sc.stars)rc(s[0],s[1],2,2,C(45,80,85,.35+.35*S(T*2+s[2])));
el(sc.m,125,34,34,C(35,70,75,.12));el(sc.m,125,25,25,C(38,60,80));el(sc.m-8,119,6,5,C(38,35,66));el(sc.m+7,133,4,4,C(38,35,66));
for(let i=0;i<49;i++){const h=sc.a[i];rc(i*20,330-h,21,h+20,C(sc.h+35,35,20));rc(i*20,330-h,21,4,C(sc.h+45,38,30))}
const v=sc.v;
for(let i=0;i<9;i++){const f=(T*.09+i/9)%1;el(v+S(i*3+T*.4)*20+f*70,125-f*120,18+f*48,12+f*28,C(sc.h+60,18,24+(1-f)*22,(1-f)*.55))}
el(v,122,75+ten*35,48+ten*22,C(18,100,55,.16+.06*S(T*5)));
for(let i=0;i<17;i++){const w=44+i*i*.55+i*15,y=122+i*13;rc(v-w/2-i*3,y,w+i*6,14,C(345,22,17-i*.35));rc(v-w/2-i*3,y,w*.42,4,C(10,38,30-i*.6));rc(v+w*.22,y+4,w*.28+i*3,10,C(320,28,10))}
rc(v-24,118,48,6,C(35,100,62));
for(const l of sc.lava)for(let i=0;i<16;i++){const x=v+l[0]*(i/16)*1.7+S(i*.8+l[2])*7+l[1]*i*3;rc(x-5,122+i*13,10+i*.4,14,C(14+12*S(T*4-i*.8+l[2]),100,48+9*S(T*5-i)))}
if(R()<.04+ten*.2&&ps.length<250)ps.push({x:v,y:118,vx:R()*180-90,vy:-60-R()*150,l:1.2,h:18,z:5+R()*5,g:170});
for(let i=0;i<41;i++){const h=sc.b[i],x=i*24;pl(C(sc.h+45,32,11),[x-6,355,x+4,355-h,x+11,340-h,x+18,355-h,x+31,355]);rc(x+9,344-h,3,h,C(15,50,24))}
q=c.createLinearGradient(0,345,0,H);q.addColorStop(0,"#4b2530");q.addColorStop(1,"#170b16");c.fillStyle=q;c.fillRect(0,345,W,200);
for(let i=0;i<5;i++)rc(0,350+i*i*6,W,2,"rgba(0,0,0,.25)");
for(const k of sc.cr){const p=.4+.3*S(T*3+k[0]);pl(C(18,100,52,p),[k[0],k[1],k[0]+k[2]*.4,k[1]-4,k[0]+k[2],k[1]+2,k[0]+k[2]*.5,k[1]+3])}
for(const x of [205,755]){const w=S(T*1.6+x)*4;rc(x-1,72,2,40,"#1a0c14");el(x+w,132,40,40,C(35,100,55,.13));bx(x-12+w,116,24,30,6,18,75,42);rc(x-7+w,121,14,20,C(45,100,68+8*S(T*9+x)));bx(x-15+w,112,30,5,6,350,35,20)}
bx(180,284,104,9,10,24,48,30);bx(190,293,8,97,5,24,45,20);bx(266,293,8,97,5,24,45,20)}
function kiln(){
const h=pot.heat;el(480,402,205,30,"rgba(0,0,0,.4)");
el(480,290,175,165,C(20,100,50,.06+h*.09+g.pulse*.04));
for(const x of [348,586])for(let i=0;i<6;i++)bx(x+(i%2)*4,378-i*22,28,21,9,10+i%3*4,38,25+i%2*4);
for(let i=0;i<=12;i++){const a=PI+i*PI/12;c.save();c.translate(480+Math.cos(a)*116,263+S(a)*108);c.rotate(a+PI/2);bx(-15,-14,29,27,6,i==6?45:12,i==6?75:40,i==6?48:27+i%2*5);c.restore()}
c.save();c.beginPath();c.ellipse(480,263,99,92,0,PI,0);c.lineTo(579,398);c.lineTo(381,398);c.closePath();c.clip();
const q=c.createRadialGradient(480,370,10,480,320,165);q.addColorStop(0,C(38,100,45+h*25));q.addColorStop(.5,C(14,95,22+h*20));q.addColorStop(1,"#1c0610");c.fillStyle=q;c.fillRect(370,160,220,245);
for(let k=0;k<3;k++)for(let i=0;i<9;i++){const x=388+i*23+k*6,z=(48+h*85+22*S(T*(6+k)+i*2.1))*(1-k*.27);pl(C(8+k*17,100,36+k*13,.65),[x-15,400,x-10,400-z*.45,x+S(T*7+i)*8,400-z,x+11,400-z*.5,x+15,400])}
c.restore();
el(480,411,97,25,"#160912");rc(383,393,194,17,"#3b1b22");for(let i=0;i<13;i++)rc(389+i*15,398,7,8,C(42,80,i%2?56:32));
const lit=Math.ceil(risk()*16-.01);
for(let i=0;i<16;i++){const a=g.spin+i*PI/8,on=(i*5)%16<lit;c.fillStyle=on?C(2,100,52+12*S(T*14)):i%2?"#29202d":C(38,48,36);c.beginPath();c.moveTo(480,393);c.ellipse(480,393,97,25,0,a,a+PI/8);c.closePath();c.fill()}
c.strokeStyle="#e6ae4d";c.lineWidth=3;c.beginPath();c.ellipse(480,393,97,25,0,0,PI*2);c.stroke();
let top=280;if(pot.a>=0)top=drawPot(pot,480,389-Math.pow(X(0,1-pot.a*3.5),2)*120,1,g.spin);
const y=188+(X(205,top-24)-188)*g.ham[1];for(let i=168;i<y;i+=9)rc(477+(F(i/9)%2)*2,i,5,6,"#ad8a6a");bx(456,y,46,17,7,48,60,48);bx(464,y-9,30,8,5,30,35,30)}
function people(){
const b=S(T*5)*2-g.pulse*4,danger=risk()>.1;
el(336,411,49,10,"rgba(0,0,0,.44)");
  sprite(c,336,343,211,Math.floor(((st==="ready"?T:g.t)%0.5)*24+5)%12,4);
  el(632,411,40,9,"rgba(0,0,0,.45)");bx(614,389,12,19,5,350,55,20);bx(638,389,12,19,5,350,55,20);
bx(608,348-b,46,42,9,5,68,36);rc(618,360-b,25,20,C(26,100,52+8*S(T*6)));for(let i=0;i<3;i++)rc(621,363+i*6-b,19,2,"#872218");
bx(606,310-b,48,36,10,2,70,42);bx(604,296-b,9,15,4,42,45,72);bx(646,296-b,9,15,4,42,45,72);
for(const x of [613,634]){rc(x,320-b,11,9,"#ffe66e");rc(x+(danger?1:3),322-b,4,7,"#2b0711")}
rc(615,334-b,28,danger?9:4,"#35060e");for(let i=0;i<4;i++)rc(617+i*7,334-b,4,4,"#fff1cf");
bx(658,376+S(T*4)*7,20,8,5,8,70,38);el(682,372+S(T*4)*7,8,11,C(35,100,62));
hammer(594,346-b,-1,g.ham[2],4);
g.shelf.forEach((p,i)=>{if(p)drawPot(p,196+i*25,284,.2,0)});
for(const f of g.fly){const u=f.t/.6;drawPot(f.p,480+(196+f.i*25-480)*u,389-105*u-S(u*PI)*120,1-.8*u,T*8)}}
function hud(){
pn(16,12,330,58);tx("GOLD",30,34,14,"#e8b76a");tx(F(g.show)+" / "+GOAL,332,36,20,"#ffe07a","right");rc(30,46,302,12,"#402330");rc(30,46,302*M(1,g.show/GOAL),12,C(44,95,58));rc(30,46,302*M(1,g.show/GOAL),3,"#fff0a8");
const left=X(0,LIMIT-g.t),hot=left<12;pn(400,12,160,58,hot?0:28);tx("ERUPTION",480,31,13,"#e8b76a","center");tx(left.toFixed(1),480,59,hot?28:25,hot&&S(T*12)>0?"#ff5a48":"#fff0d0","center");
pn(614,12,330,58);tx("KILN LIVES",630,47,16,"#e8b76a");for(let i=0;i<3;i++){const on=i<g.lives;bx(762+i*56,31,34,24,7,on?14:300,on?80:10,on?48:20);if(on)pl("#ffe37a",[771+i*56,52,779+i*56,34+S(T*8+i)*2,788+i*56,52])}
pn(16,86,148,250);tx(pot.c.n,28,112,15,C(pot.c.h,70,76));tx("VALUE x"+pot.c.v,28,132,12,"#cdb4a6");tx("RISK  x"+pot.c.r,28,149,12,"#cdb4a6");
tx("SELL NOW",28,180,14,"#e8b76a");tx(worth(),28,212,30,"#ffe07a");
tx("CHAIN x"+(1+g.chain*.22).toFixed(2),28,242,15,g.chain?"#8ff0c4":"#a58f91");tx("COMBO "+g.combo,28,264,15,g.combo>9?"#8fdcff":"#d8c4bd");
tx("CRACKS",28,290,12,"#cdb4a6");for(let i=0;i<4;i++)bx(29+i*30,304,20,12,5,i<pot.cr?0:300,i<pot.cr?85:12,i<pot.cr?50:23);
pn(812,86,132,350,risk()>.1?0:28);tx("HEAT",828,112,15,"#e8b76a");
rc(828,124,30,292,"#09060c");for(let i=0;i<28;i++){const f=i/28,on=f<pot.heat;rc(832,406-i*10,22,8,C(f>=.6?5:48-f*40,on?100:35,on?55:15))}
const mark=414-[.44,.57,.68][g.sold%3]*280;
  c.strokeStyle="#79ffde";c.lineWidth=3;c.strokeRect(825,mark-15,36,30);
  tx("x1.6",870,mark+5,15,"#79ffde");
  const ny=414-pot.heat*280;pl("#fff5cf",[856,ny,868,ny-7,868,ny+7]);rc(824,244,38,3,"#ff5548");
tx("PRICE",874,150,12,"#cdb4a6");tx("x"+mult().toFixed(1),874,174,22,"#ffe07a");tx("BUST",874,214,12,"#cdb4a6");tx(Math.round(risk()*100)+"%",874,238,22,risk()>0?"#ff6d58":"#8ff0c4");tx("/ BEAT",874,256,11,"#cdb4a6");
if(pot.heat>=.45&&S(T*10)>-.5){tx("SPACE",874,330,16,"#fff");tx("SELL!",874,350,16,risk()>.1?"#ff6d58":"#ffe07a")}
pn(16,450,928,78);tx("STRIKE",30,476,14,"#e8b76a");for(let i=0;i<3;i++)arrow(42+i*34,501,i,11,C(HU[i],85,62));
rc(162,487,766,4,"#513040");for(let i=0;i<16;i++)rc(210+i*46,480,2,18,"#3e2433");
el(210,489,31+g.pulse*5,31+g.pulse*3,C(45,100,65,.2+g.pulse*.3));c.strokeStyle="#fff0b5";c.lineWidth=4;c.beginPath();c.arc(210,489,27,0,PI*2);c.stroke();
for(let i=g.notes.length;i--;){const n=g.notes[i],x=210+(n.t-g.t)*250;if(n.j||x>915)continue;const u=n.g?46:HU[n.d];if(n.g)el(x,489,27+S(T*10)*2,27,C(46,100,65,.35));bx(x-18,472,34,34,6,u,75,45);arrow(x-1,489,n.d,12,"#fff9e8")}
if(g.mt>0)tx(g.msg,480,116-(.8-g.mt)*12,24+X(0,g.mt-.65)*50,C(g.mh,95,70),"center")}
function update(dt){
g.t+=dt;pot.a+=dt;
while(g.nt<g.t+3.2){const p=.5;g.ld=g.notes.slice(-2).filter(n=>n.d===g.ld).length===2?(g.ld+1+F(R()*2))%3:F(R()*3);g.notes.push({t:g.nt,d:g.ld,g:R()<.13});if(g.nt>16&&R()<.14)g.notes.push({t:g.nt+=p*.5,d:g.ld,g:false});g.nt+=p}
if(pot.a>0)pot.heat=M(1,pot.heat+dt*.105*pot.c.k*(1+g.t*.008))}
function judge(pressed){
["ArrowLeft","ArrowUp","ArrowRight"].forEach((k,i)=>{if(st=="play"&&pressed.has(k))strike(i)});
if(st=="play"&&pressed.has("Space"))sell();
for(const n of g.notes.slice()){if(st!="play")break;if(!n.p&&n.t<=g.t){n.p=1;g.pulse=1}if(!n.j&&n.t<g.t-.18&&g.notes.includes(n)){n.j=1;miss("MISSED! CRACK")}}
g.notes=g.notes.filter(n=>!n.j||n.t>g.t);
if(st=="play"&&g.t>=LIMIT)end("loss")}
function frame(ctx,dt,keys,pressed){
c=ctx;dt=M(dt||0,.05);T+=dt;
if(st!="play"){if(pressed.has("Space")){reset();st="play"}}
else{update(dt);judge(pressed)}
if(st=="ready"){pot.heat=.5+.35*S(T*.8);pot.k=.8;for(let i=0;i<12;i++)pot.r[i]+=(pot.to[i]-pot.r[i])*.02;const b=F(T*2),f=T*2%1;g.ham=[0,0,0];g.ham[b%3]=X(0,1-f*2.5);g.pulse=X(0,1-f*2);pot.sq=g.pulse;pot.a=1}
else{for(let i=0;i<3;i++)g.ham[i]=X(0,g.ham[i]-dt*5);g.pulse=X(0,g.pulse-dt*4);pot.sq=X(0,pot.sq-dt*7)}
g.spin+=dt*(1.2+pot.heat*3);g.shake=X(0,g.shake-dt);g.fl=X(0,g.fl-dt*1.5);g.mt=X(0,g.mt-dt);g.show+=(g.gold-g.show)*M(1,dt*8);if(g.gold-g.show<1)g.show=g.gold;
for(const f of g.fly){f.t+=dt;if(f.t>=.6)g.shelf[f.i]=f.p}g.fly=g.fly.filter(f=>f.t<.6);
if(R()<.35&&ps.length<250)ps.push({x:R()*W,y:445,vx:R()*30-15,vy:-40-R()*60,l:2.5,h:22,z:3,g:-8});
for(const p of ps){p.l-=dt;if(p.coin){p.vx+=((120-p.x)*9-p.vx)*dt*5;p.vy+=((45-p.y)*9-p.vy)*dt*5}else p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
ps=ps.filter(p=>p.l>0);
c.save();c.globalAlpha=1;c.textBaseline="alphabetic";c.lineJoin="round";
c.save();if(g.shake>0)c.translate(S(T*91)*g.shake*18,S(T*77)*g.shake*14);
backdrop();kiln();people();c.restore();
if(st=="play")hud();
for(const p of ps){c.globalAlpha=M(1,p.l*2.5);if(p.z<4)rc(p.x,p.y,p.z,p.z,C(p.h,100,65));else bx(p.x,p.y,p.z,p.z,p.z*.35,p.h,80,52)}
c.globalAlpha=1;if(g.fl>0)rc(0,0,W,H,C(g.fh,100,60,g.fl*.55));
if(st=="ready"){
rc(0,0,W,112,"rgba(18,7,20,.72)");tx("KILN ROULETTE",480,66,62,C(38+8*S(T*3),100,64),"center");tx("Hammer the beat. Ride the heat. Sell before it bursts.",480,97,17,"#ffe6c5","center");
pn(40,424,880,104);
for(let i=0;i<3;i++){bx(62+i*42,442,32,30,6,HU[i],70,43);arrow(78+i*42,457,i,11,"#fff")}
tx("Match arrows in the ring",62,496,14,"#fff0d0");tx("PERFECT halves bust risk",62,515,13,"#8ff0c4");
bx(340,442,120,30,6,42,65,42);tx("SPACE: SELL",400,463,15,"#fff","center");tx("Sell in mint zone: x1.6",340,496,14,"#fff0d0");tx("Sell above 45% to chain",340,515,13,"#8ff0c4");
tx("EARN "+GOAL+" GOLD",620,464,20,"#ffe07a");tx("in "+LIMIT+"s. 3 broken pots = over",620,490,14,"#fff0d0");if(S(T*5)>-.4)tx("PRESS SPACE TO FIRE UP",620,515,17,"#ff9b61")}
if(st=="win"||st=="loss"){const w=st=="win";rc(0,0,W,H,"rgba(14,5,18,.6)");pn(220,130,520,280,w?46:0);
tx(w?"MASTER OF FIRE":"KILN COLLAPSED",480,188,46,w?"#ffe07a":"#ff6d58","center");
tx(w?"The volcano pays its debt.":g.lives<1?"Three pots lost to greed.":"The mountain ran out of patience.",480,220,17,"#ffe6c5","center");
tx("GOLD "+g.gold+" / "+GOAL,480,264,24,"#fff0d0","center");tx("BEST POT "+g.best+"   MAX COMBO "+g.mx,480,298,17,"#8ff0c4","center");tx("POTS SOLD "+g.sold+"   TIME "+g.t.toFixed(1)+"s",480,326,17,"#8fdcff","center");
if(S(T*5)>-.5)tx("SPACE - FIRE AGAIN",480,376,24,"#ff9b61","center")}
c.restore();return st}
reset();