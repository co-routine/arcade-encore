let sheet,signals=[]
function cue(key){signals.push(key)}
function sprite(context,cx,cy,width,index,cols){
 context.save()
 context.imageSmoothingEnabled=false
 context.drawImage(sheet,index%cols*192,Math.floor(index/cols)*160,192,160,Math.round(cx-width/2),Math.round(cy-width*5/12),width,Math.round(width*5/6))
 context.restore()
}

let mode="ready",t=0,time,x,y,b=[],fall=[],dust=[],notes=[],haul,bank,heat,combo,hold,lock,shake,flash,angry,score,best=0,run=0,C;
const R=Math.random,F=Math.floor,S=Math.sin,A=Math.abs,T=560,D=54,X=62,Y=72,ink="#321c32",cream="#fff1bc",gold="#ffca43";
function rect(x,y,w,h,c){C.fillStyle=c;C.fillRect(F(x),F(y),w,h)}
function poly(p,c){C.fillStyle=c;C.beginPath();for(let i=0;i<p.length;i+=2)C.lineTo(p[i],p[i+1]);C.closePath();C.fill()}
function oval(x,y,w,h,c){C.fillStyle=c;C.beginPath();C.ellipse(x,y,w,h,0,0,7);C.fill()}
function txt(s,x,y,z,c=cream,a="center",o=0){C.font="900 "+z+"px sans-serif";C.textAlign=a;C.textBaseline="middle";C.lineJoin="round";if(o){C.strokeStyle=ink;C.lineWidth=o;C.strokeText(s,x,y)}C.fillStyle=c;C.fillText(s,x,y)}
function box(x,y,w,h,c,l=ink){for(let i=0;i<2;i++){let k=i*3;rect(x+k+5,y+k,w-2*k-10,h-2*k,i?c:l);rect(x+k,y+k+5,w-2*k,h-2*k-10,i?c:l)}}
function rand(n){return F(R()*n)}
function group(i){let q=[i];for(let j=0;j<q.length;j++){let n=q[j];for(let m of [n-8,n+8,n-1,n+1])if(m>=0&&m<64&&A(m%8-n%8)<2&&b[m]==b[i]&&!q.includes(m))q.push(m)}return q}
function ensure(){if(!b.some((v,i)=>i%8&&v==b[i-1]))b[1]=b[0]}
let nectar=0;function start(){nectar=rand(3);mode="play";time=60;x=y=3;run++;haul=bank=heat=combo=hold=lock=shake=flash=angry=score=0;dust=[];notes=[];b=Array.from({length:64},()=>rand(3));fall=b.map(()=>0);b[28]=b[27];ensure()}
function burst(x,y,c,n){for(let i=0;i<n;i++)dust.push({x,y,u:R()*300-150,v:-R()*260-30,c,r:2+rand(6),l:.35+R()*.5})}
function note(s,x,y,c=cream){notes.push({s,x,y,c,l:1})}
const colors=[["#71351f","#c65c17","#ff9d18","#ffdb51","#fff4a1"],["#682345","#ac3159","#ef5372","#ff93a0","#ffe1bc"],["#16434b","#157776","#25b9a0","#70e8b2","#d3ffcf"]];
function cube(x,y,v,k=1,h=false){let [a,d,e,f,g]=colors[v];C.save();C.translate(F(x),F(y));C.scale(k,k);
poly([0,9,9,0,45,0,52,7,52,44,44,52,6,52,0,46],h?"#fffbc2":ink);
poly([3,10,11,3,44,3,49,8,49,43,42,49,7,49,3,45],d);
poly([4,11,12,3,44,3,48,8,40,15,5,15],f);
poly([42,15,49,8,49,42,42,48],a);
rect(5,13,37,31,e);rect(8,10,32,37,e);rect(6,13,3,22,f);rect(10,10,28,3,f);rect(11,5,17,3,g);rect(7,14,6,5,g);rect(36,39,4,4,d);rect(11,43,20,2,d);
let p=v==0?["00100","00100","01110","11111","11111","01110"]:v==1?["01010","11111","11111","01110","00100"]:["00100","01110","11011","01110","00100"];
p.forEach((s,j)=>[...s].forEach((z,i)=>{if(z=="1"){rect(14+i*4,19+j*4,4,5,d);rect(14+i*4,17+j*4,4,4,g)}}));
if(h){C.globalAlpha=.18+.08*S(t*10);rect(4,10,39,36,"white");C.globalAlpha=1;for(let i of [0,1]){rect(3+i*36,8,11,3,"white");rect(3+i*36,45,11,3,"white")}}
C.restore()}
function bee(x,y,k,mad=false){
   const w=k*76
   sprite(C,x,y,w,Math.floor(t*(mad?37:20))%8,3)
   if(mad){C.fillStyle="#ff6047";C.fillRect(x-w*.25,y-w*.16,5,16)}
  }
function scene(){
let g=C.createLinearGradient(0,0,0,540);g.addColorStop(0,"#29736c");g.addColorStop(.48,"#abd68b");g.addColorStop(1,"#f8bc63");rect(0,0,960,540,g);
oval(570,165,110,110,"#ffe994");
for(let i=0;i<17;i++){let x=i*69-50,w=12+i%4*7;poly([x-25,510,x,0,x+w,0,x+w-5,320,x+w+40,510],"#609c77");for(let j=0;j<5;j++)oval(x+j*13,90+S(i*9+j)*44,55,40,"#539573")}
for(let i=0;i<6;i++)poly([300+i*123,0,345+i*123,0,100+i*123,530,-15+i*123,530],"#fff7ab28");
for(let i=0;i<30;i++){let x=i*37;oval(x,455+S(i*7)*35,60,75,"#37856a");oval(x,490+S(i)*25,56,63,"#235e56")}
for(let i of [0,1]){C.save();if(i){C.translate(960,0);C.scale(-1,1)}
poly([0,0,151,0,93,87,49,229,69,412,178,540,0,540],"#392d3c");
poly([0,0,119,0,62,98,29,240,48,411,99,512,0,540],"#6f4038");
for(let j=0;j<6;j++)poly([j*15,0,j*15+7,0,j*8-13,230,j*9+15,455,j*8-26,260],"#a75a38");
for(let j=0;j<12;j++){let a=j*45,h=24+27*S(j*13+i);oval(a,h,66,38,"#194d46");oval(a,h-14,52,37,"#28705a");rect(a,h+13,21,6,"#659749")}
for(let j=0;j<5;j++){let a=35+j*84,h=60+(j*53)%113;rect(a,0,3,h,"#245243");for(let l=24;l<h;l+=21){let q=l%2?1:-1;poly([a,l,a+q*17,l-8,a+q*15,l+3,a,l+8],"#428b53")}}
C.restore()}
for(let i=0;i<55;i++){let a=i*19-20,h=510+S(i*24)*16;poly([a-15,540,a-12,h-12,a,h,a+13,h-24,a+16,540],i%2?"#143d40":"#225548");if(i%4==0){for(let j=0;j<5;j++)oval(a+8*S(j*1.26),h+8*Math.cos(j*1.26),6,6,"#fff0b9");oval(a,h,5,5,"#ff9d22")}}
for(let i=0;i<46;i++){let a=(i*137+t*11)%980,h=(i*73+S(t+i)*14)%520;rect(a,h,3,3,"#fff7a9");if(i%5==0)rect(a-2,h+1,7,1,cream)}
}
function bar(x,y,w,h,v,c){box(x,y,w,h,"#241b2c");let z=F((w-10)*Math.min(1,v));if(z>0){rect(x+5,y+5,z,h-10,c);rect(x+5,y+5,z,3,"#ffffff66")}}
function cash(){if(!haul)return;cue("cash");bank+=haul;score+=haul;note("+"+haul+" STORED",720,343,gold);burst(710,326,gold,35);haul=heat=combo=0;lock=1.15;shake=4}
function crack(){let q=group(y*8+x),n=q.length;if(n<2){note("MATCH 2+",X+x*D+26,Y+y*D,cream);shake=3;return}
let v=b[q[0]],match=v===nectar;heat+=13+n-(match?9:0);
   if(match){nectar=(nectar+1+rand(2))%3;note("BLOOM  -9 RAGE",290,80,"#94ffe9");}
   cue(match?"ring":"pop");combo=Math.min(5,combo+1);
for(let i of q){burst(X+i%8*D+25,Y+F(i/8)*D+25,colors[v][3],8);b[i]=-1}
for(let i=0;i<8;i++){let j=7;for(let k=7;k>=0;k--)if(b[k*8+i]>=0){b[j*8+i]=b[k*8+i];fall[j*8+i]=(j-k)*D;j--}
for(let k=j;k>=0;k--){b[k*8+i]=rand(3);fall[k*8+i]=(j+1)*D}}
ensure();lock=.32;shake=5+n*.3;
if(heat>=100){cue("fail");heat=haul=combo=0;angry=2;flash=.6;lock=2;shake=14;note("HAUL LOST!",278,266,"#ff9982")}
else{haul+=n*combo;note("+"+n*combo+"  x"+combo,Math.max(116,Math.min(440,X+x*D+26)),Math.max(117,Y+y*D),gold)}}
let repeat=0,dir="";
function frame(ctx,dt,keys,pressed){
C=ctx;dt=Math.min(dt,.05);t+=dt;
if(mode!="play"&&pressed.has("Space")){start();hold=-1;dir=""}
if(mode=="play"){
time-=dt;lock=Math.max(0,lock-dt);angry=Math.max(0,angry-dt);
let u=+keys.has("ArrowRight")-keys.has("ArrowLeft"),v=+keys.has("ArrowDown")-keys.has("ArrowUp");
let d=u+","+v;repeat-=dt;
if(d!=dir||repeat<=0||["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].some(k=>pressed.has(k))){x=Math.max(0,Math.min(7,x+u));y=Math.max(0,Math.min(7,y+v));repeat=d!=dir?.23:.095;dir=d}
if(hold<0){if(!keys.has("Space"))hold=0}
else if(pressed.has("Space")&&lock<.08)hold=.001;
if(hold>0){if(!keys.has("Space")){crack();hold=0}else{hold+=dt;if(hold>=.43){if(haul)cash();else crack();hold=-1}}}
fall=fall.map(z=>Math.max(0,z-dt*1500));
if(bank>=T||time<=0){mode=bank>=T?"win":"loss";best=Math.max(best,bank);time=Math.max(0,time);if(mode=="win")for(let i=0;i<9;i++)burst(120+i*90,320,gold,28)}
}
scene();
if(mode=="ready"){
oval(711,397,152,22,"#35263955");
for(let i=0;i<5;i++)cube(565+i*61,335+A(i-2)*9,i%3,1.22);
bee(718,218+S(t*3)*9,4.75);
box(54,72,476,397,"#42263b");box(65,83,454,375,"#573044","#8b4b3e");
txt("HONEY",292,151,87,gold,"center",12);txt("HEIST",292,230,91,cream,"center",12);
txt("Store "+T+" honey in 60 seconds",292,298,24,gold);
txt("ARROWS   Move across the hive",292,341,19);
txt("TAP SPACE   Break 2+ linked colors",292,373,19);
txt("HOLD SPACE   Store your haul",292,405,19);
txt("Match the bloom for less rage. At 100% you lose your haul!",480,501,20,cream,"center",6);
box(580,420,280,53,gold);txt("SPACE  •  START",720,448,24,ink)
}else{
C.save();shake=Math.max(0,shake-dt*30);if(shake)C.translate((R()-.5)*shake,(R()-.5)*shake);
box(46,17,464,504,"#683b37");box(54,62,448,450,"#271d2e");
txt("HONEY HEIST",67,41,26,gold,"left",4);txt(Math.ceil(time)+"s",486,41,29,time<11?"#ff8778":cream,"right",4);
let q=group(y*8+x),n=q.length,risk=heat+13+n-(b[y*8+x]===nectar?9:0)>=100;
C.save();C.beginPath();C.rect(X-2,Y-3,436,437);C.clip();
for(let i=0;i<64;i++)cube(X+i%8*D,Y+F(i/8)*D-fall[i],b[i],1,q.includes(i)&&n>1&&!lock);
C.restore();
let a=X+x*D-2,h=Y+y*D-2;
for(let i of [0,1])for(let j of [0,1]){let m=a+i*52,l=h+j*52,c=n<2?"#ff8479":risk?"#ff5038":"#fff";rect(m-2,l-2,8,8,ink);rect(m-i*13,l,17,5,c);rect(m,l-j*13,5,17,c)}
C.restore();
box(536,18,373,503,"#3b2437");box(547,29,351,192,"#623443","#8c4b44");
for(let i=0;i<6;i++){let a=571+i*60;rect(a,32,15,12+i%3*8,"#e29930");oval(a+7,44+i%3*8,7,7,"#e29930")}
bee(721+S(t*4)*(angry?32:5),107+S(t*4)*4,2.12,heat>=70||angry);
txt(angry?"AWAKE!":heat>=70?"DANGER":"QUEEN RAGE",564,171,17,heat>=70||angry?"#ff9e83":cream,"left");
txt(angry?"100%":heat+"%",879,171,20,cream,"right");
bar(561,185,321,25,angry?1:heat/100,heat>=70||angry?"#ff5345":"#f69a36");
txt("STORED",561,248,18,cream,"left");txt(bank+" / "+T,883,248,27,gold,"right");
bar(557,268,330,27,bank/T,gold);
txt("HAUL",562,326,19,cream,"left");txt("+"+haul,692,326,31,gold);
box(769,305,116,40,"#824638");txt("x"+Math.min(5,combo+1)+" NEXT",827,326,17);
txt(angry?"Queen attack!":lock>.4?"Storing honey...":n<2?"Select 2+ of one color":risk?"BREAK WILL WAKE HER!":n+" linked   +"+n*Math.min(5,combo+1)+" honey   +"+(13+n-(b[y*8+x]===nectar?9:0))+"% rage",722,369,18,risk||angry?"#ff8977":cream);
rect(563,393,318,2,"#875043");
cube(574,404,nectar,.82);txt("BLOOM    -9 RAGE",750,418,17,"#91f7d2");
txt("Move  /  Tap SPACE to break",748,445,16);
box(558,465,329,41,haul?"#ac632e":"#624054");
if(hold>0)rect(563,470,319*hold/.43,31,"#e39127");
txt("HOLD SPACE   Store & calm",722,486,18,cream,"center",3);
if(flash>0){C.globalAlpha=flash*.6;rect(0,0,960,540,"#ff4621");C.globalAlpha=1;flash-=dt}
}
dust=dust.filter(p=>{p.x+=p.u*dt;p.y+=p.v*dt;p.v+=590*dt;p.l-=dt;rect(p.x,p.y,p.r,p.r,p.c);return p.l>0});
notes=notes.filter(p=>{p.l-=dt;p.y-=dt*48;C.globalAlpha=Math.min(1,Math.max(0,p.l*3));txt(p.s,p.x,p.y,24,p.c,"center",6);C.globalAlpha=1;return p.l>0});
if(mode=="win"||mode=="loss"){
let w=mode=="win";rect(0,0,960,540,"#20122caa");box(215,101,530,358,"#4c293d");
bee(480,167+S(t*3)*4,2.1,!w);
txt(w?"SWEET ESCAPE!":"TIME'S UP!",480,255,48,w?gold:cream,"center",7);
txt(bank+" / "+T+" HONEY STORED",480,311,25,gold);
txt("BEST  "+best+"     •     RUN  "+run,480,351,17);
box(320,382,320,51,gold);txt("SPACE   PLAY AGAIN",480,409,22,ink)}
return mode
}