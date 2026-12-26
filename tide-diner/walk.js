'use strict'
// Island coordinates are in logical pixels. Feet determine collision and depth.
const TIDE=(()=>{
let c,t=0,room=0,actor={x:241,y:155},route=[],destination=null,keys={},moveStick=null,canvas,job=null,mini=null,props=[],blocks=[],lastFrame=0,stepTime=0,look=1,walking=false,frame=0,flash=[],effects=[],focus=null,anchor=null
const dark='#382537',ivory='#fff0bd',red='#da5636',wood='#9f5037',green='#267366',blue='#24788b',light='#ffcb67'
const round=Math.round,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),w,h)}
function ova(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(round(x),round(y),w,h,0,0,Math.PI*2);c.fill()}
function line(x,y,X,Y,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=width;c.strokeStyle=color;c.stroke()}
function poly(a,color){c.beginPath();a.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=color;c.fill()}
function txt(v,x,y,size=10,color=ivory){c.font='bold '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(v,round(x),round(y))}
function pill(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,Math.min(5,h/2));c.fill()}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffd57300');box(x-r,y-r,r*2,r*2,g)}
function shadow(x,y,w,h){ova(x,y,w,h,'#28172c4f')}
function sparkle(x,y,n){for(let i=0;i<n;i++)effects.push({x,y,vx:Math.random()*80-40,vy:-30-Math.random()*40,life:.6})}
function plant(x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);shadow(0,1,11,4);box(-7,-12,14,13,dark);box(-6,-10,12,10,'#b95035');box(-8,-13,16,4,'#f39746');box(-4,-8,3,6,'#e3844d')
 for(let i=-2;i<=2;i++){let a=i*5+Math.sin(t*2+i)*1.4,h=22-Math.abs(i)*3;line(0,-12,a,-h,'#224843',2);ova(a,-h,5,6,'#214b42');ova(a,-h-2,4,4,i%2?'#68973e':'#86ad50');box(a-2,-h-4,3,2,'#c0d970')}c.restore()}
function lamp(x,y){box(x-1,0,2,y,dark);box(x-5,y-3,10,18,dark);ova(x,y+6,8,9,'#c44d2e');ova(x,y+5,6,8,'#ffab3c');box(x-4,y-1,3,11,ivory);glow(x,y+6,38,'#ffb63677')}
function boards(x,y,w,h){box(x,y,w,h,'#703932');for(let j=0;j<h;j+=14){for(let i=-(j%28?42:0);i<w;i+=84){let l=Math.max(0,i),r=Math.min(w,i+83),k=(Math.abs(i*23+j*11)%17)
 box(x+l,y+j,r-l,13,['#be7043','#c97c49','#d38850','#cb7740'][k%4]);box(x+l,y+j,r-l,1,'#e89a5b');if(r-l>25){box(x+l+4,y+j+3,2,2,'#985433');box(x+l+8+k,y+j+8,15,1,'#af603b');box(x+l+19,y+j+6,18,1,'#e59654')}}}}
function cabinet(x,y,w,h){box(x-2,y-1,w+4,h+5,'#321d29');box(x,y,w,h,'#8d422b')
 for(let j=2;j<w-12;j+=20){box(x+j,y+4,17,h-6,'#63302a');box(x+j+1,y+5,15,h-9,'#b25e33');box(x+j+6,y+6,6,2,light)}
 box(x-2,y,w+4,7,'#d7894b');box(x-2,y,w+4,2,ivory)}
function sea(y,h){box(0,y,480,h,'#247a94')
 for(let i=0;i<135;i++){let a=i*47%480+Math.sin(t*1.8+i)*4,b=y+(i*37%h);box(a,b,4+i%13,1+i%2,i%4?'#4dabb0':'#9edcd0');if(i%5==0)box(a-4,b+3,14,2,'#205977')}
 let x=(t*5)%590-60;box(x,y+10,40,6,'#fae3a1');box(x+8,y+4,24,7,ivory);box(x+11,y+5,18,4,blue);box(x+23,y,6,5,red);box(x-6,y+15,43,2,'#fff4d7')}
function interior(){
 boards(0,65,480,224);box(0,0,480,70,'#5a322c')
 for(let x=0;x<480;x+=12){box(x,0,10,65,'#85442e');box(x,0,2,65,'#a75a34')}
 for(let x=4;x<480;x+=120){box(x,3,112,50,dark);box(x+3,6,106,42,s.phase=='night'?'#24506c':'#75c6ce')
 for(let j=0;j<10;j++){let h=8+j*31%19;box(x+3+j*10,48-h,12,h,j%2?'#24516a':'#396274');box(x+5+j*10,51-h,3,4,j%3?light:'#749990')}
 for(let k=1;k<4;k++)box(x+27*k,4,3,46,'#4e302c');box(x,21,111,3,dark);box(x-1,48,113,4,'#cc7941')}
 cabinet(10,59,460,29)
 for(let x=18;x<470;x+=116)lamp(x,19)
 for(let x of [4,464]){box(x,90,12,200,'#542e2e');box(x+2,90,4,200,wood)}
 box(14,88,450,7,'#57283955')
 for(let x of [77,358]){box(x-41,177,82,67,'#923c2b');box(x-39,179,78,63,'#ba5130');box(x-35,182,70,57,'#e5a65c');box(x-33,184,66,53,'#af4935')}
 box(201,250,78,37,green);for(let i=0;i<7;i++)box(205+i*11,254,3,30,'#42978a')
 for(let i=0;i<3;i++){box(224+8*i,265+i*3,8,3,ivory);box(248-8*i,265+i*3,8,3,ivory)}
 for(let x of [20,453]){plant(x,126);plant(x,264,.9)}
 if(s.phase=='night'){box(0,0,480,288,'#461c4938');for(let x of [62,183,302,410])glow(x,64,92,'#ffaf4260')}
}
function fish(x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);poly([[-6,0],[-12,-5],[-12,5]],'#335c71');ova(0,0,9,5,'#274459');ova(1,0,8,4,'#79c5c9');box(-5,1,11,2,ivory);box(4,-2,2,2,dark);c.restore()}
function fruit(x,y,col){ova(x,y,5,5,dark);ova(x,y,4,4,col);box(x-2,y-2,2,2,ivory);box(x,y-5,4,2,'#448447')}
function plateArt(x,y,i,k=1){c.save();c.translate(x,y);c.scale(k,k);ova(0,1,14,7,dark);ova(0,0,14,6,'#abccca');ova(0,-2,12,5,ivory)
 if(i==3||i==9)fish(1,-4,.88)
 else if(i==7){box(-5,-17,10,15,ivory);box(-4,-15,8,12,'#f49523');box(1,-20,2,8,red);fruit(6,-13,light)}
 else if(i==10){box(-7,-10,14,9,'#f7ac38');ova(0,-10,7,3,wood)}
 else{ova(0,-4,10,5,[0,4,11].includes(i)?'#fff9dc':i==1||i==5?red:light);if(i==0||i==11){ova(1,-6,5,4,'#ffa817')}else for(let n=0;n<4;n++)box(-6+n*3,-6+n%2*2,3,2,green)}
 c.restore()}
function station(i,x,y){
 if(i==0){box(x-31,y-30,62,27,dark);box(x-29,y-28,58,21,'#b97939');for(let a=-2;a<=2;a++){box(x+a*10-4,y-25,8,17,a%2?light:ivory);box(x+a*10-3,y-20,6,6,red)}}
 if(i==1){box(x-32,y-18,64,11,'#6c392f');for(let j=0;j<10;j++)fruit(x-25+j%5*12,y-21+Math.floor(j/5)*8,j%3?'#f8e6ab':'#faca84')}
 if(i==2){for(let j=0;j<15;j++)fruit(x-29+j%5*14,y-27+Math.floor(j/5)*8,[red,'#7faf38','#f6a128'][j%3])}
 if(i==3){box(x-34,y-30,68,26,dark);box(x-32,y-28,64,22,'#8eced3');for(let n=0;n<3;n++)fish(x-19+n*21,y-17+3*Math.sin(n),.86)}
 if(i==4){box(x-35,y-29,70,24,dark);box(x-33,y-28,66,20,'#626571')
 for(let n of [-15,15]){ova(x+n,y-17,13,8,dark);ova(x+n,y-17,10,6,'#de5728');ova(x+n,y-20,12,7,'#322533');ova(x+n,y-20,9,4,'#66646a');box(x+n+9,y-21,10,3,dark)}
 for(let n=0;n<5;n++)ova(x+Math.sin(t*3+n)*12+14,y-27-(t*12+n*7)%29,3,4,'#fffde746')}
}
function table(x,y){shadow(x,y+3,40,9);for(let a of [-28,23])box(x+a,y-19,6,23,dark)
 cabinet(x-33,y-23,66,15);box(x-35,y-38,70,22,dark);box(x-33,y-36,66,20,'#e49d56');box(x-33,y-35,66,2,'#ffd67d')
 box(x+17,y-40,6,15,red);box(x+17,y-41,6,3,dark);box(x+7,y-32,6,7,ivory);box(x-22,y-32,21,2,wood)}
function cat(x,y){let v=Math.sin(t*4)*4;shadow(x,y,16,5);line(x+8,y-5,x+17,y-12+v,'#ea8635',5);ova(x,y-7,11,8,'#e67b2c');box(x-10,y-22,19,16,'#ffa842');box(x-10,y-26,5,6,'#ffb247');box(x+4,y-26,5,6,'#ffb247');box(x-7,y-12,13,6,ivory);for(let a of [-6,4]){box(x+a,y-17,2,3,dark);box(x+a,y-2,4,3,ivory)}}
function person(x,y,i,walk=false,dir=1){
 c.save();c.translate(round(x),round(y));c.scale(dir,1);shadow(0,0,13,4)
 let stride=walk?Math.sin(stepTime*17):0,shirt=['#477a55','#e8dccc','#4b83a1','#e6a342','#eee9d3','#f0dfb8'][i],hair=['#aaa194','#d9c9b2','#a44f31','#2d2630','#4c342e','#302332'][i],skin='#f8ae78'
 for(let d of [-1,1]){let l=d*5;box(l-3,-12,6,11,dark);box(l-3,-4+stride*d*3,7,5,dark);box(l-2,-3+stride*d*3,5,2,wood)}
 c.translate(0,round(-Math.abs(stride)*2-Math.cos(t*3+i)*.7))
 box(-9,-24,18,16,dark);box(-8,-23,16,14,shirt)
 for(let d of [-1,1]){box(d*10-2,-21+stride*d*3,5,10,dark);box(d*10-1,-21+stride*d*3,3,7,shirt);box(d*10-1,-14+stride*d*3,3,4,skin)}
 if(i==5){box(-6,-21,12,12,red);box(-5,-16,10,5,'#fc8537');box(-3,-16,6,3,ivory)}
 box(-12,-40,24,17,dark);box(-9,-44,18,22,dark);box(-10,-39,20,15,hair);box(-8,-42,16,10,hair)
 if(i==0||i==5){ova(-7,-43,7,7,dark);ova(-7,-44,5,5,hair);box(-12,-41,9,3,red)}
 if(i==2)box(-12,-29,5,11,hair)
 box(-8,-34,18,12,skin);box(-6,-23,14,3,skin);box(-7,-32,15,8,'#ffca8f')
 box(-10,-37,13,6,hair);box(2,-36,5,3,hair);box(-11,-31,4,5,hair);box(-7,-39,6,2,'#ffffff31')
 for(let d of [-3,6]){box(d,-30,2,Math.sin(t*3+i)>.986?1:4,dark);box(d-1,-25,4,2,'#f18a66')}
 box(1,-24,3,1,wood)
 if(i==1){box(-13,-44,25,9,'#162d4b');box(-9,-39,24,4,dark);box(-2,-43,6,3,light);box(-6,-24,15,5,ivory)}
 if(i==0)box(-12,-40,24,4,red)
 if(i==4){box(-7,-31,17,1,dark);box(-7,-26,7,1,dark);box(4,-26,6,1,dark)}
 if(i==2){box(-13,-34,5,10,dark);box(-12,-32,3,5,light)}
 if(i==5&&job){if(job.ready)plateArt(0,-55,job.i,1.1);else if(job.got.length){box(-14,-57,28,6,wood);job.got.forEach((a,j)=>fruit(-9+j*7,-60,[ivory,light,red,green,light,blue,'#f6a427'][a]))}}
 c.restore()
}

function outside(){
 box(0,0,480,288,'#88ad62')
 for(let i=0;i<350;i++)box(i*71%479,i*87%220,3,2,i%2?'#afc568':'#558b53')
 box(0,119,480,45,'#dbb573');box(212,124,56,105,'#dbb573')
 for(let i=0;i<83;i++)box(i*61%480,120+i*33%41,8,2,'#f0ce88')
 for(let i=0;i<4;i++){
 let x=60+i*120,col=['#da4e32','#357994','#6e963b','#85495e'][i]
 shadow(x,96,58,10);box(x-46,33,92,65,dark);box(x-43,35,86,60,'#f9d38e')
 for(let j of [-32,16]){box(x+j,63,18,23,dark);box(x+j+2,65,14,18,'#62b4c1');box(x+j+8,65,2,18,wood);box(x+j,72,18,2,wood)}
 box(x-12,56,24,40,wood);box(x-9,59,18,36,'#44343a');box(x-15,94,30,5,'#d89a60')
 poly([[x-56,53],[x-40,18],[x+40,18],[x+56,53]],dark)
 for(let a=0;a<4;a++){let w=38+a*4;box(x-w,21+a*8,w*2,8,col);box(x-w,21+a*8,w*2,2,'#ffffff33')}
 for(let a=0;a<10;a++)box(x-50+a*10,50,10,8,a%2?col:ivory)
 if(i==3){line(x+30,22,x+30,1,dark,2);line(x+23,4,x+37,9,dark,2)}
 plant(x-40,100,.8);plant(x+41,100,.7)
 }
 sea(213,75);box(0,209,480,7,'#734739')
 for(let i=0;i<480;i+=26){box(i,199,6,16,wood);box(i,198,7,3,ivory)}
 for(let x of [83,390]){boards(x-34,199,68,84);for(let a of [-34,30]){box(x+a,199,5,85,'#663634');box(x+a,265,6,7,light)}}
 for(let x of [25,149,187,296,326,457])plant(x,194,.85)
 for(let i=0;i<8;i++)fruit(295+i*4,183+i%3*5,'#ffc754')
 for(let j=0;j<3;j++)fish(122+30*j+8*Math.sin(t*2+j),235+14*Math.sin(t+j))
 cat(278+Math.sin(t)*10,177)
}
function point(x,y,name,fn,px=x,py=y+22,labelY=y-32,w=44,h=32){let o={x,y,name,fn,px,py,labelY,w,h};props.push(o);return o}
function kitchenProps(){
 blocks=[[40,180,114,230],[321,180,395,230]]
 for(let i=0;i<5;i++){let x=54+i*93;point(x,63,['米面','蛋篮','蔬果','鲜鱼','炉灶'][i],()=>take(i),x,111,25,44,40).station=i}
 point(77,199,job?.type=='night'?'送这里':s.phase=='night'?people[who(s.night)[0]]:s.lunch?'空桌':'午市',()=>counter('night'),77,158,145,42,49)
 point(358,199,s.phase=='night'?'补货':s.lunch?'已收市':'午市出餐',()=>counter('lunch'),358,158,145,42,49)
 point(240,263,s.phase=='night'?'茶水':'出门',()=>{if(job)return msg('先完成手里的菜，或取消备餐');if(s.phase=='night')tea();else mount(1,240,160)},240,241,237,38,24)
 if(!job&&s.phase=='day'){
 point(166,219,'饭团',()=>upgrade(),166,187,183,26,25)
 point(423,249,'挂灯营业',openNight,423,223,211,37,32)
 }
}
function islandProps(){
 blocks=[[0,218,48,300],[118,218,355,300],[425,218,480,300]]
 for(let i=0;i<4;i++){let x=60+120*i;point(x,63,places[i],()=>visit(i),x,120,20,55,55)}
 point(240,197,'回食堂',()=>mount(0,240,228),240,182,175,34,23)
 point(83,252,'抛竿',startFish,83,252,221,33,32)
 point(390,252,'捞漂流瓶',bottle,390,252,221,33,32)
}
function bottle(){
 if(s.lastBottle==s.day)return msg('今天的瓶子已经捞走啦')
 s.lastBottle=s.day;s.bag[6]++;save();sparkle(390,250,16);chime()
 popup('潮水捎来的纸条','<p>'+['有人把一颗橘子装进了大口玻璃罐。纸上写着，酸的话记得告诉我。没有回信地址。','今晚的月亮照在船底，捞不出来。有人用铅笔画了一条颠倒的小船。','给捡到的人：我考试及格了！我妈说，路过的每个人都可以吃一个橘子。','我在对岸也开了间食堂。能看见你们灯亮的那天，生意会好一点。'][s.day%4]+'</p><b>随瓶附赠　柑橘 ×1</b>')
}
function free(x,y){return x>=22&&x<=458&&y>=(room?106:102)&&y<=273&&!blocks.some(([l,a,r,b])=>x>=l&&x<=r&&y>=a&&y<=b)}
function nav(x,y){
 let list=[{x:round(actor.x/6)*6,y:round(actor.y/6)*6}],seen=new Set(),best=list[0],score=Infinity
 for(let p of list){
 let d=Math.hypot(x-p.x,y-p.y);if(d<score){score=d;best=p}if(d<4.3)break
 for(let [a,b] of [[6,0],[-6,0],[0,6],[0,-6],[6,6],[6,-6],[-6,6],[-6,-6]]){
 let X=p.x+a,Y=p.y+b,k=Y*500+X
 if(!seen.has(k)&&free(X,Y)&&free(p.x,Y)&&free(X,p.y)){list.push({x:X,y:Y,prev:p});seen.add(k)}
 }}
 let out=[];while(best.prev){out.unshift(best);best=best.prev}return out
}
function toward(o){destination=o;route=nav(o.px,o.py)}
function distance(o){return Math.hypot(o.px-actor.x,o.py-actor.y)}
function near(){return props.slice().sort((a,b)=>distance(a)-distance(b))[0]}
function act(){
 if(mini)return action(true)
 let o=near()
 if(job&&focus&&distance(focus)>=30)toward(focus);else if(distance(o)<30)o.fn();else if(focus)toward(focus);else msg('靠近物品再互动，也可以直接点它')
}
function move(dt){
 let x=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),y=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
 if(moveStick){x+=moveStick.x;y+=moveStick.y}
 let d=Math.hypot(x,y),old={...actor}
 if(d>.15){
 route=[];destination=null
 let dx=x/d*dt*130,dy=y/d*dt*130
 if(free(actor.x+dx,actor.y))actor.x+=dx
 if(free(actor.x,actor.y+dy))actor.y+=dy
 }else{
 let left=dt*180
 while(route.length&&left>0){
 let p=route[0],n=dist(actor,p)
 if(n<=left){actor={x:p.x,y:p.y};route.shift();left-=n}
 else{actor.x+=(p.x-actor.x)*left/n;actor.y+=(p.y-actor.y)*left/n;break}
 }
 if(!route.length&&destination){let o=destination;destination=null;if(distance(o)<16)o.fn()}
 }
 walking=dist(old,actor)>.02
 if(walking){stepTime+=dt;if(actor.x!=old.x)look=Math.sign(actor.x-old.x)}
}
function refresh(){
 props=[]
 if(room)islandProps();else kitchenProps()
 focus=null
 let status='',buttons=''
 if(room){
 status='沿街走访四处街坊，往下走到栈桥钓鱼'
 buttons=B('回店','TIDE.go(4)','mini')
 }else if(job){
 let needs=[...recipes[job.i][1]].filter(a=>!job.got.includes(a))
 focus=job.ready?props[job.type=='night'?5:6]:needs.length?props[rack(+needs[0])]:props[4]
 status=job.ready?'端到'+(job.type=='night'?people[who(s.night)[0]]+'桌上':'右侧午市出餐桌')+' · 厨艺加成 ¥'+job.tip:needs.length?'取 '+needs.map(a=>items[a]).join('、'):'食材齐了，去炉灶'
 buttons=B('取消备餐','TIDE.cancel()','mini')
 }else if(s.phase=='night'){
 let [i,v,r]=who(s.night)
 status=people[i]+' 想吃 '+recipes[r][0]
 buttons=B('选菜','kitchen()','mini go')+B('补货','market()','mini')+B('热茶','tea()','mini')
 }else{
 focus=s.lunch?props[7]:props[6]
 status=s.lunch?'出门逛街，或去右下角挂灯营业':s.order?'诊所预订，去午市备货':'去餐桌做午市，或从下方出门探索'
 buttons=B('进货','market()','mini')+B('设备','upgrade()','mini')+B('晚市','openNight()','mini hot')
 }
 $('aim').innerHTML=(job?'<b>'+recipes[job.i][0]+' ×'+job.qty+'</b>　':'')+status
 $('buttons').innerHTML=buttons
}
function rack(a){return [0,1,2,2,0,3,2][a]}
function counter(type){
 if(!job)return s.phase=='night'?(type=='night'?kitchen():market()):s.lunch?msg('午市结束啦'):lunch()
 if(!job.ready)return msg('先到食材柜取料，再去炉灶')
 if(type!=job.type)return msg('送到发光的那张桌子')
 let j=job;job=null;delete s.work;dishId=j.i;qty=j.qty;markup=j.markup;side=j.side
 if(j.tip){earn(j.tip);s.note.push('厨艺奖励　¥'+j.tip)}
 if(type=='lunch')sell();else serve(j.i,j.free)
}
function take(i){
 if(!job)return s.phase=='night'?kitchen():s.lunch?msg('晚市挂灯后可以开始做菜'):lunch()
 if(job.ready)return msg('趁热端上桌吧')
 let a=[...recipes[job.i][1]].find(v=>!job.got.includes(v)&&rack(+v)==i)
 if(a!=null){job.got.push(a);sparkle(actor.x,actor.y-38,12);note(12+job.got.length*3);save();refresh();msg('拿到 '+items[a]+' ×'+job.qty);return}
 if(i==4&&job.got.length==recipes[job.i][1].length)return startCook()
 msg('看上方提示，去发光的位置')
}
function begin(type,free=false){
 let n=type=='lunch'?qty:1
 if(!enough(dishId,n))return
 s.work={type,free,qty:n,i:dishId,markup,side:type=='night'?side:0,got:[],tip:0,ready:false}
 save();mount(0,240,160)
}
function cancel(){
 if(mini){mini=null;refresh();return}
 if(!job)return
 delete s.work;job=null;side=0;save();refresh();msg('食材已放回')
}
function mount(which=0,x=240,y=160){
 lastFrame=performance.now();room=which;job=s.work||null;actor={x,y};keys={};moveStick=null;mini=null;route=[];destination=null;effects=[]
 show('walk',room?1:'inside','<div id=deck><div id=hud><span id=aim></span><div id=buttons></div></div><canvas width=960 height=576 id=world aria-label="点地面行走，点设施互动"></canvas><div id=controls><div id=joy><div></div></div><span id=tipMove>点地面行走 · 点物品互动</span><button id=do>互动</button></div></div>','walk')
 canvas=$('world');c=canvas.getContext('2d');c.scale(2,2);refresh();bind()
}
function returnDay(){mount()}
function evening(){
 let [i,v,r]=who(s.night)
 if(s.work)return mount()
 if(s.greeted===s.day*2+s.night)return mount()
 story('inside',(s.night?'21:50':'18:30')+'　/　'+jobs[i]+'　♡ '+s.trust[i],people[i],'「'+guests[i][v]+(v==0?'\n'+tastes[i][0]:'')+'」\n\n「'+asks[r]+'」',B('接单进厨房','TIDE.order()','hot')+B('送杯热茶','tea()'),i)
}
function order(){s.greeted=s.day*2+s.night;save();mount();kitchen()}

function technique(){
 let i=job.i
 return [1,6,9,11].includes(i)?'cut':[2,4,5,8,10].includes(i)?'stir':i===7?'shake':'cook'
}
function gesture(p){
 let m=mini
 if(!m||!m.kind||m.kind=='cook'||m.kind=='fish'||m.count>=m.target)return
 if(!m.started)m.started=true
 if(m.kind=='cut'){
 let x=128+m.count*44
 if(m.prev&&Math.abs(p.y-135)<21&&m.prev.x<=x&&p.x>x){while(m.count<m.target&&p.x>=128+m.count*44)hit(m)}else if(m.prev&&Math.min(m.prev.y,p.y)<135&&Math.max(m.prev.y,p.y)>=135){
 let cross=m.prev.x+(p.x-m.prev.x)*(135-m.prev.y)/(p.y-m.prev.y)
 if(Math.abs(cross-x)<23)hit(m)
 }
 }else if(m.kind=='stir'){
 let angle=Math.atan2(p.y-135,p.x-240),r=Math.hypot(p.x-240,p.y-135)
 if(r<24||r>103){m.angle=null;return}
 if(m.angle!=null){
 let a=angle-m.angle;a=Math.atan2(Math.sin(a),Math.cos(a))
 if(Math.abs(a)<1.3){m.total+=a;m.count=Math.floor(Math.abs(m.total)*3/Math.PI)}
 }
 m.angle=angle;m.spoon=angle
 }else if(m.kind=='shake'){
 if((m.count%2==0&&p.x<185)||(m.count%2==1&&p.x>295))hit(m)
 m.bx=Math.max(145,Math.min(335,p.x))
 }
 m.prev=p
}
function hit(m){m.count++;note(3+m.count*2,.07,.15)}
function techniqueUpdate(m,dt){
 if(m.down){
 m.started=true
 if(m.kind=='stir'){m.total+=dt*3.5;m.spoon=m.total;m.count=Math.floor(Math.abs(m.total)*3/Math.PI)}
 else if((m.tick-=dt)<=0){m.tick=.64;hit(m);m.bx=m.count%2?165:315}
 }
 if(m.started)m.clock+=dt
 if(m.count>=m.target||m.clock>=10){
 m.grade=m.count>=m.target?(m.clock<6.8?5:3):m.count>=m.target/2?2:0
 finishCook(m)
 }
}
function paintTechnique(m){
 let cut=m.kind=='cut',shake=m.kind=='shake'
 txt(recipes[job.i][0]+'　·　'+(cut?'切配':shake?'调饮':'搅拌'),240,46,15)
 if(cut){
 pill(240,135,310,119,'#8a452c');pill(240,131,306,116,'#d9914c')
 for(let i=0;i<6;i++){
 let x=128+i*44,y=135+Math.sin(i*7)*3
 if(i==m.count){pill(x,133,39,107,'#ffeb92');line(x,95,x,174,'#fff9d6',3)}
 if(i<m.count){for(let n=-1;n<2;n++){ova(x+n*11,y+n*6,6,13,'#933628');ova(x+n*11,y+n*6-2,5,11,job.i==6?'#82a533':red)}}
 else if(job.i==11)fish(x,y,1.7)
 else{c.save();c.translate(x,y);c.scale(3.4,3.4);fruit(0,0,job.i==6?'#7eab35':red);c.restore()}
 }
 txt('↓',128+m.count*44,94,17,red)
 }else if(shake){
 let x=m.bx
 for(let i=0;i<2;i++){let a=i?316:164;glow(a,132,61,i==m.count%2?'#ffd35ccc':'#65dbb762');txt(i?'→':'←',a,130,32)}
 c.save();c.translate(x,135);c.rotate((x-240)*.003);box(-26,-46,52,91,ivory);box(-23,-28,46,70,'#f89b22');box(-28,-52,56,10,green)
 for(let i=0;i<7;i++)ova(Math.sin(i*6+t*2)*16,37-(t*30+i*17)%57,3,3,'#fff7b9')
 c.restore()
 }else{
 glow(240,132,84,'#ffb25588');ova(240,136,79,72,'#241b2e');ova(240,130,77,70,'#8fa09a');ova(240,130,69,62,job.i==5?red:'#f9bc5b')
 for(let j=1;j<13;j++){let a=j*3.7+m.spoon*.75;ova(240+Math.cos(a)*(18+j*3),130+Math.sin(a)*(12+j*3),6,4,j%3?ivory:green)}
 let x=240+Math.cos(m.spoon)*45,y=130+Math.sin(m.spoon)*41
 line(x,y,x+42,y-38,dark,8);line(x,y,x+42,y-38,'#cc8654',5);ova(x,y,12,9,wood);ova(x,y,9,6,'#874229')
 }
 txt(cut?'从左往右划过食材，或逐个向下切':shake?'左右来回摇晃饮料':'沿锅边转圈，顺逆时针都行',240,214,12)
 box(92,230,296,7,dark);box(92,230,296*Math.min(1,m.count/m.target),7,'#7edcb1')
 txt(m.started?'剩余 '+Math.ceil(10-m.clock)+' 秒':'开始操作后计时 · 也可按住互动键',240,249,10)
}

function startCook(){
 let kind=technique();mini={kind,count:0,clock:0,started:false,total:0,angle:null,spoon:0,target:kind=='cut'?6:kind=='shake'?8:12,bx:240,tick:0,time:0,value:.15,down:false,progress:0,grade:0,goal:.55,cooled:job.i==7}
 toolsMini()
}
function startFish(){
 if(!s.ap)return msg('今天的行动用完了，明天再来')
 mini={kind:'fish',time:0,x:240,y:120,tx:240,ty:120,fx:260,fy:145,progress:0,down:false}
 toolsMini()
}
function toolsMini(){
 $('aim').textContent=mini.kind=='fish'?'拖动鱼钩跟住金鱼，圈住它 2 秒':mini.kind=='cook'?'按住加火，松开降温，尽量保持在绿色区':'在画面上划动 · 也可长按右侧按钮'
 $('buttons').innerHTML=B('退出','TIDE.cancel()','mini')
 $('do').textContent=mini.kind=='fish'?'跟随':({cook:'加火',cut:'切菜',shake:'摇晃',stir:'搅拌'})[mini.kind]
}
function action(v){if(mini){mini.down=v;if(v)mini.started=true}}
function finishCook(m){
 job.ready=true;job.tip=m.grade>3.5?6:m.grade>1.7?3:0;if(job.free)job.tip=0
 sparkDone();save();msg(m.grade>3.5?'完美出品！':m.grade>1.7?'做得漂亮！':'顺利出锅')
}
function sparkDone(){mini=null;chime();sparkle(actor.x,actor.y-39,16);refresh()}
function updateMini(dt){
 let m=mini;if(m.kind=='cook'&&!m.started)return;m.time+=dt
 if(m.kind!='cook'&&m.kind!='fish')return techniqueUpdate(m,dt)
 if(m.kind=='cook'){
 let speed=.34+.05*(job.i%4)
 m.value=Math.max(0,Math.min(1,m.value+dt*(m.down?speed*1.45:-speed)))
 m.goal=.56+.16*Math.sin(m.time*(.9+job.i*.04))
 if(Math.abs(m.value-m.goal)<.145)m.grade+=dt
 if(m.time>=6.5)finishCook(m)
 }else{
 m.fx=240+135*Math.sin(m.time*1.23);m.fy=151+41*Math.sin(m.time*2.05)
 if(m.down){m.tx=m.fx;m.ty=m.fy}
 let dx=+(keys.d||keys.arrowright||false)-+(keys.a||keys.arrowleft||false),dy=+(keys.s||keys.arrowdown||false)-+(keys.w||keys.arrowup||false)
 if(moveStick){dx+=moveStick.x;dy+=moveStick.y}
 if(dx||dy){m.tx=Math.max(45,Math.min(435,m.x+dx*dt*205));m.ty=Math.max(70,Math.min(214,m.y+dy*dt*205))}
 let d=Math.hypot(m.tx-m.x,m.ty-m.y)||1,k=Math.min(1,dt*(m.down?97:340)/d);m.x+=(m.tx-m.x)*k;m.y+=(m.ty-m.y)*k
 if(Math.hypot(m.fx-m.x,m.fy-m.y)<34)m.progress+=dt
 if(m.progress>=2){s.bag[5]+=3;s.bag[6]+=2;s.ap--;save();sparkDone();mount(1,83,250);msg('收线！鲜鱼 ×3，柑橘 ×2　行动 −1')}
 }
}
function drawMini(){
 let m=mini;box(0,0,480,288,'#0c1a2bd9');pill(240,144,402,244,'#f6d396');pill(240,144,396,238,'#153c43')
 if(m.kind!='cook'&&m.kind!='fish')return paintTechnique(m)
 if(m.kind=='cook'){
 let ok=Math.abs(m.goal-m.value)<.145
 txt(recipes[job.i][0]+'　·　'+(m.cooled?'调制':'掌勺'),240,47,15)
 let x=240,y=131+Math.sin(t*8)*2
 glow(x,160,93,m.cooled?'#6edadd99':'#fc872877')
 for(let i=0;i<9;i++){let a=x+i*13-52,h=6+Math.abs(Math.sin(i+t*7))*20*m.value
 poly([[a-10,179],[a,172-h],[a+10,179]],m.cooled?'#36889a':red);ova(a,178,5,h*.47,light)}
 box(298,y-6,70,14,dark);box(310,y-5,54,8,'#bc693f')
 ova(x,y+10,77,40,dark);ova(x,y,79,43,'#849486');ova(x,y,74,39,'#282236');ova(x,y,65,33,'#4d3033')
 plateArt(x,y+4,job.i,2.6)
 for(let i=0;i<12;i++){let h=(i*17+t*23)%64;ova(x-44+i*8+Math.sin(t*3+i)*6,y-18-h,3+h/21,5,'#fff7d926')}
 box(94,195,292,13,'#061e28');box(94+(m.goal-.145)*292,195,85,13,'#65cb93');box(91+m.value*292,191,6,21,ivory)
 txt(!m.started?'按住画面点火':ok?'正好！稳住':'按住画面升高 · 松开下降',240,226,12,ok?'#82ffbd':ivory)
 box(94,244,292,5,dark);box(94,244,m.time/6.5*292,5,light)
 txt(Math.ceil(6.5-m.time),404,202,13)
 }else{
 c.save();c.beginPath();c.rect(45,62,390,162);c.clip();sea(61,165);box(45,62,390,162,'#09415a77')
 for(let i=0;i<10;i++)fish(50+(70*i+t*19)%380,90+Math.sin(t+i)*15+i*11,.8)
 let x=m.fx,y=m.fy;glow(x,y,40,'#ffd53b80');ova(x,y,17,10,dark);ova(x,y,16,9,'#ffc446');poly([[x-13,y],[x-26,y-9],[x-26,y+8]],'#f08128');box(x+6,y-4,4,4,dark)
 line(m.x,62,m.x,m.y-7,ivory,1);c.strokeStyle=dist({x,y},m)<34?'#91ffae':ivory;c.lineWidth=2;c.beginPath();c.arc(m.x,m.y,34,0,Math.PI*2);c.stroke();box(m.x-3,m.y-9,6,11,red);box(m.x-3,m.y,6,5,ivory);c.restore()
 txt('港湾钓场　·　拖动圆圈追金鱼',240,44,13)
 box(90,241,300,7,dark);box(90,241,150*m.progress,7,light)
 }
}
let layer,layerKey
function draw(){
 if(room)outside()
 else if(typeof document.createElement=='function'){
  if(!layer||layerKey!=s.phase){
   layer=document.createElement('canvas');layer.width=960;layer.height=576
   let old=c;c=layer.getContext('2d');c.scale(2,2);interior();c=old;layerKey=s.phase
  }
  c.drawImage(layer,0,0,480,288)
 }else interior()
 if(destination||route.length){for(let i=1;i<route.length;i+=3)ova(route[i].x,route[i].y,1.6,1.6,'#ffebacbb')}
 if(!room){
 for(let i=0;i<5;i++)station(i,54+i*93,80)
 let guest=s.phase=='night'?who(s.night)[0]:-1
 if(guest>=0)person(77,204,guest)
 else if(!s.lunch)person(358,204,(s.day+1)%5)
 if(actor.y<220)person(actor.x,actor.y,5,walking,look)
 table(77,222);table(358,222)
 if(actor.y>=220)person(actor.x,actor.y,5,walking,look)
 cat(166+(job?Math.sin(t*1.2)*25:0),219)
 box(417,230,8,39,wood);box(409,233,24,29,dark);box(411,235,20,25,red);txt('灯',421,247,12)
 }else{
 for(let i=0;i<4;i++)person(37+120*i,110,[0,1,4,2][i],false)
 if(s.lastBottle!=s.day){box(389,246+Math.sin(t*3)*3,8,15,'#96ede7');box(391,241+Math.sin(t*3)*3,4,6,ivory)}
 person(actor.x,actor.y,5,walking,look)
 }
 let o=near()
 for(let p of props){
 let high=focus==p,dy=p.labelY+(high?Math.sin(t*4)*2:0),a=high||destination==p
 if(job&&!high&&p.station==null)continue
 let w=p.name.length*11+13
 pill(p.x,dy,w,17,a?'#ffce69':'#102e35ee');txt(p.name,p.x,dy+.5,10,a?'#4e291c':ivory)
 if(a)poly([[p.x-5,dy+8],[p.x+5,dy+8],[p.x,dy+14]],light)
 }
 if(!mini){let name=job&&focus?focus.name:distance(o)<30?o.name:'互动';if($('do').textContent!=name)$('do').textContent=name
 let hint=job?'跟随金色标记 · 空格互动':room?'往下走能钓鱼 · 点击建筑进入':'点地面行走 · 点设施互动'
 if($('tipMove').textContent!=hint)$('tipMove').textContent=hint}
 for(let f of effects)box(f.x,f.y,3,3,light)
 if(mini)drawMini()
}
function advance(ms){
 let dt=Math.min(1,Math.max(0,(ms-lastFrame)/1000));lastFrame=ms
 if(mode!='walk'||modal.open||document.hidden)return
 t+=dt
 if(mini)updateMini(Math.min(.125,dt))
 else move(destination||route.length?dt:Math.min(.055,dt))
 if(mode!='walk')return
 for(let f of effects){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=160*dt;f.life-=dt}
 effects=effects.filter(a=>a.life>0)
}
setInterval(()=>{if(mode=='walk'&&performance.now()-lastFrame>=42)advance(performance.now())},40)
function loop(){
 requestAnimationFrame(loop)
 if(mode!='walk'||modal.open||document.hidden)return
 advance(performance.now())
 if(mode=='walk'&&!modal.open)draw()
}
function coords(e){let r=canvas.getBoundingClientRect();return {x:480*(e.clientX-r.left)/r.width,y:288*(e.clientY-r.top)/r.height}}
function bind(){
 let down=false,joy=$('joy'),button=$('do')
 canvas.onpointerdown=e=>{
 let a=coords(e);down=true;canvas.setPointerCapture(e.pointerId)
 if(mini){if(mini.kind=='cook')action(true);else if(mini.kind=='fish'){mini.tx=a.x;mini.ty=a.y}else gesture(a);return}
 let o=props.filter(p=>Math.abs(p.x-a.x)<p.w&&(Math.abs(p.y-a.y)<p.h||Math.abs(p.labelY-a.y)<11)).sort((p,q)=>dist(p,a)-dist(q,a))[0]
 if(o)toward(o);else{destination=null;route=nav(a.x,a.y)}
 }
 canvas.onpointermove=e=>{if(!down||!mini)return;let a=coords(e);if(mini.kind=='fish'){mini.tx=a.x;mini.ty=a.y}else gesture(a)}
 canvas.onpointerup=canvas.onpointercancel=()=>{down=false;action(false);if(mini){mini.prev=null;mini.angle=null}}
 function steer(e){let r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,z=Math.max(18,Math.hypot(dx,dy));moveStick={x:dx/z,y:dy/z};joy.firstChild.style.transform='translate('+18*dx/z+'px,'+18*dy/z+'px)'}
 joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);steer(e)}
 joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))steer(e)}
 joy.onpointercancel=joy.onpointerup=()=>{moveStick=null;joy.firstChild.style.transform=''}
 button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);act()}
 button.onpointerup=button.onpointercancel=()=>action(false)
}
document.addEventListener('keydown',e=>{
 if(mode!='walk'||modal.open)return
 let k=e.key.toLowerCase()
 if([' ','e','w','a','s','d','arrowup','arrowdown','arrowright','arrowleft'].includes(k)){e.preventDefault();keys[k]=true;if(!e.repeat&&(k==' '||k=='e'))act()}
})
document.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if([' ','e'].includes(e.key.toLowerCase()))action(false)})
window.addEventListener('blur',()=>{keys={};moveStick=null;action(false)})
requestAnimationFrame(loop)
return {mount,begin,order,cancel,evening,go:i=>toward(props[i]),startFish}
})()
