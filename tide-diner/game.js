'use strict'
const $=id=>document.getElementById(id),app=$('app'),modal=$('modal'),KEY='tideDiner3'
const items=['白米','鸡蛋','番茄','青菜','面条','鲜鱼','柑橘'],cost=[2,2,2,2,2,5,3]
const recipes=[['太阳蛋饭','01',9],['番茄炒蛋','12',10],['青菜汤面','34',9],['盐烤白带鱼','5',12],['小船鱼粥','05',15],['番茄汤面','24',12],['青葱厚蛋','13',10],['海风橘子汽水','6',7],['船工鱼汤面','45',17],['茄汁煎鱼','25',16],['橘香布丁','16',13],['七号便当','0135',24]]
const paths=[0,1,3,1,2],thresholds=[0,2,4],rewards=['每天送一尾鱼','老周在岸上检票','午市客流 +1','食材不再变质','学会七号便当']
const specials=[0,1,2,3,0,1,3,2,1,0,3,2,1,0],weather=['晴','微雨','晴','多云','大风','晴','微雨','多云','晴','微雨','晴','晴','微雨','晴']
const groups=['饭和蛋','汤面和粥','烤鱼和煎鱼','冷饮和甜品'],group=[0,0,1,2,1,1,0,3,1,2,3,0]
const gear=[['小冰柜',42,'每晚保住全部鲜鱼和青菜。'],['双口灶',55,'午市备餐上限从 3 份升至 6 份。'],['遮雨棚',48,'多摆一桌，午市客流 +1，风雨天再 +1。'],['蓝花餐具',62,'每份夜餐多收 3 元，免单除外。']]
const routes=['旧票的秘密','缺席的乘客','一张不响的磁带','全岛来电']
const clues=[
[0,1,'在鱼摊翻找便当纸','装鱼的旧纸箱底，垫着半页便当包装。油渍下面有一排蓝色小船。金姨说那是码头检票员的章。','半张便当纸'],
[1,2,'比对旧票章','售票亭的抽屉里有一模一样的印章。旁边一张交接条：七号桌的登记簿移到高处保管。旁边画着一座灯塔。','交接条'],
[2,0,'打开灯塔储物柜','登记簿被潮气粘成了砖。好在每月末尾都夹了一卷磁带。妈妈说过，她不爱写字，喜欢对着机器报账。','一盒报账磁带'],
[3,1,'用电台的机器放磁带','听筒里，妈妈一个一个地念出名字。那七个人每晚都在。我把名单送上了电台，电话一直响到天黑。港务处认了这份记录。','核对过的乘客名单']]
const details=[
[[18,47,'雨棚','棚布内侧画着一条长长的刻度。听说小孩买鱼，只要比鱼矮，就可以免费带走。'],[50,77,'鱼箱','泡沫箱都是旧的。鱼眼睛映着天，像一排很小的月亮。'],[82,32,'吊秤','金姨在秤旁边挂了张小纸条：今日本人心情不错，可讨价。']],
[[15,48,'长椅','靠背上有人用圆珠笔写：别等我，饭在锅里。'],[52,50,'渡船','船名叫南风。小时候我以为到了冬天，他们会重新刷成北风。'],[86,52,'票亭','票亭的墙上有一块干净的白印，原本挂着一张合照。']],
[[48,26,'灯塔','塔门上的油漆剥落了一块，露出底下的薄荷绿。钥匙就压在花盆下面。'],[19,71,'花田','妈妈给这些花起的名字是十块三把。她说这样浇水的时候心里有劲。'],[82,50,'山道','沿着石阶数到第一百零七级，会看见整座岛，连我家厨房的窗户也不例外。']],
[[17,39,'唱片','唱片按失恋的难受程度分成五架。最上面那排贴着一张小纸条：别听，去睡觉。'],[49,64,'录音机','机器上的停止键歪了。闻夏说请用一点温柔的暴力。'],[81,31,'窗户','从这里正好可以看到最后一班船。玻璃上画着十几个小小的圈，每个圈都套着一盏灯。']]]
let s=null,mode='',locationId=0,slot=0,mute=false,endings=[],timer,blocked=false
function get(k,d){try{return JSON.parse(localStorage.getItem(KEY+k))??d}catch{return d}}
function put(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch{blocked=true}}
let current=get('',null);endings=get('end',[]);mute=get('music',false)
function save(){current=JSON.parse(JSON.stringify(s));put('',current)}
function fresh(){return {day:1,phase:'intro',cash:45,extras:[0,0,0,0,0],bag:[4,4,3,3,3,3,3],known:[0,1,2,3,6,7],trust:[0,0,0,0,0],q:[0,0,0,0,0],gear:[],used:[],ap:2,lunch:false,step:0,night:0,rev:0,spent:0,note:[],sold:0,total:0,perfect:0,cat:0,seen:[],dishes:[],result:null,extra:false}}
const B=(label,fn,cl='',dis=false)=>'<button class="'+cl+'" '+(dis?'disabled':'')+' onclick="'+fn+'">'+label+'</button>', tag=t=>'<div class=tag>'+t+'</div>', row=t=>'<div class=line>'+t+'</div>',bar=t=>'<div class=tools>'+t+'</div>',pad=t=>'<div class=pad>'+t+'</div>',spread=t=>'<div class=spread>'+t+'</div>'
const pic=(i,cl='')=>'<i class="pic '+cl+'" style="background-position:'+i%3*50+'% '+(i>2?100:0)+'%"></i>',food=i=>'<i class=food style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*50+'%"></i>',view=i=>'<i class=view style="background-position:'+i%2*100+'% '+(i>1?100:0)+'%"></i>'
const today=()=>(s.day-1)%14,has=i=>s.gear.includes(i),crew=()=>s.q.filter(n=>n==3).length,cold=()=>has(0)||s.q[3]==3,rain=()=>['微雨','大风'].includes(weather[today()]),delta=i=>s.day==5&&[2,3,5].includes(i)?2:(s.day+i)%6==0?-1:0
const price=i=>cost[i]+delta(i),stock=()=>'<div class=stock>'+items.map((a,i)=>'<span>'+a+' <b>'+s.bag[i]+'</b></span>').join('')+'</div>'
function msg(t){clearTimeout(timer);$('notice').hidden=false;$('notice').innerText=t;timer=setTimeout(()=>$('notice').hidden=true,2300)}
function popup(title,body){modal.innerHTML='<section class=paper>'+spread('<h3>'+title+'</h3>'+B('关闭','closePop()','mini'))+'<hr>'+body+'</section>';if(!modal.open)modal.showModal();modal.scrollTop=0}
function closePop(){modal.close()}
function sound(){mute=!mute;put('music',mute);$('music').innerText=mute?'♫ 关':'♫ 开';if(audio){if(mute)audio.suspend();else audio.resume()}}
let scene='',audio,beat=0
function show(name,bg,html,cl=''){
 mode=name;closePop();document.title='潮汐食堂 · Diner by the Sea'
 if(scene!==bg){scene=bg;$('art').innerHTML=typeof bg=='number'?'<i class=town style="background-position:'+bg%2*100+'% '+(bg>1?100:0)+'%"></i>':'<i style="background-image:url('+bg+'.webp)"></i>'}
 app.className=cl
 let cover=name=='title',header=cover?'<span></span>':'<div><label>第 <strong>'+s.day+'</strong> 日　'+weather[today()]+'</label><label>¥ <strong>'+s.cash+'</strong></label><label>'+(s.phase=='day'?'行动 '+s.ap+'/2':s.phase=='night'?'晚市 '+(s.night+1)+'/2':s.extra?'自由经营':'夏末')+'</label></div>'
 app.innerHTML='<header>'+header+'<div>'+(cover?'':B('手账','journal()')+B('存档','files()'))+B('说明','help()')+'<button id=music onclick="sound()">♫ '+(mute?'关':'开')+'</button></div></header><main>'+html+'</main>'+(cover?'<footer>南岬岛　 /　暮夏　·　1998</footer>':'')
 window.scrollTo(0,0)
}
function title(){
 show('title','harbor','<div class=lead>DINER BY THE SEA</div><h1>潮汐<br>食堂 <span class=seal>夜 里 开 门</span></h1><p>离最后一班夜渡停航，还有十四天。</p>'+row((current?B('继续 · 第 '+current.day+' 日','loadGame()','hot'):'')+B('开始新故事','askNew()',current?'dark':'hot'))+row(B('读档','files()','dark mini')+B('明信片　'+endings.length+' / 4','gallery()','dark mini')),'cover')
}
function askNew(){if(current)popup('回到第一天','<p>将替换自动存档。三个手动档和明信片会保留。</p>'+B('重新开始','newGame()','hot'));else newGame()}
function newGame(){s=fresh();save();render()}
function loadGame(){s=JSON.parse(JSON.stringify(current));render()}
function files(){
 let h='<small>'+(blocked?'当前无法写入存档，请检查浏览器存储权限。':'自动保存到本浏览器。手动存档会记录最近一次已确认的行动。')+'</small>'
 for(let i=1;i<=3;i++){let a=get(i,null);h+='<div class=shop>'+spread('<span>档 '+i+'　'+(a?'第 '+a.day+' 日 · ¥ '+a.cash:'空白')+'</span>'+row((mode=='title'?'':B('保存','writeSave('+i+')'))+B('读取','readSave('+i+')','go',!a)))+'</div>'}
 popup('收银台下的抽屉',h+(mode=='title'?'':bar(B('返回标题','title()','dark'))))
}
function writeSave(i,ok=false){if(!ok&&get(i,null))return popup('覆盖手动档 '+i+'？',B('确认保存','writeSave('+i+',true)','hot'));put(i,current);files()}
function readSave(i,ok=false){if(!ok)return popup('读取手动档 '+i+'？','<p>将替换当前自动存档。</p>'+B('确认读取','readSave('+i+',true)','go'));s=get(i,null);save();render()}
function help(){popup('第一次当店长','<p><b>每天有两次出门行动。</b> 在岛上调查线索、采集食材或陪常客。进货、查看场景、买设备和做午市都不耗行动。</p><p>午市选一道菜，自己定价和备餐量。按预报备餐能减少浪费。晚上两位熟客会来，开门前可以在手账看今天的订单。夜里缺货可加价补买。</p><p>常客吃到想吃的菜，信任 +1，免单再 +1。信任到 0、2、4 可以依次推进三段心事。调查请从朝市的鱼箱开始。</p><p>十四天没有现实时间限制。你可以留下开店、帮夜班工人争取新船，或选择离开。结局后可继续经营。缺钱时可到电台打工，晚上也有免费的茶。</p>'+B('明白了','closePop()','go'))}
function story(bg,k,h,p,buttons,i=-1){show('story',bg,'<section class="paper story"><div class=dialogue>'+(i>=0?pic(i,'portrait'):'')+'<div>'+tag(k)+'<h2>'+h+'</h2><p>'+p+'</p>'+row(buttons)+'</div></div></section>','below')}
function phase(p){s.phase=p;save();render()}
function render(){
 if(s.phase=='intro')return story('harbor','序　/　南岬岛　08:15','妈，你把猫留给谁了？','「你呀。」\n「那食堂呢？」\n电话那头安静了一会儿。我听见很远的地方，有个导游在喊二号车还差一个人。\n「小满，先把冰箱的插头插上。」',B('推开店门　→', "phase('morning')",'hot'))
 if(s.phase=='morning')return story('inside','第 '+s.day+' 天　/　早上九点',days[today()][0],days[today()][1],B('拉起卷帘门',"phase('day')",'go'))
 if(s.phase=='day')return hub()
 if(s.phase=='night')return night()
 if(s.phase=='paid')return paid()
 if(s.phase=='close')return settlement()
 if(s.phase=='final')return finale()
 if(s.phase=='end')return ending()
}
function who(n){let i=schedule[today()][n],v=schedule.slice(0,today()).filter(a=>a.includes(i)).length;return [i,v,wants[i][v]]}
function requests(){return [0,1].map(n=>{let [i,v,r]=who(n);return row(pic(i,'tiny')+'<div><strong>'+people[i]+'</strong><br><small>'+(s.known.includes(r)?recipes[r][0]:'想吃未学的菜')+'</small></div>')}).join('')}
function hub(){
 let h=spread('<div>'+tag('南岬岛　/　'+['傍晚','午后','上午'][s.ap])+'<h2>'+(s.extra?'又一个营业日':days[today()][0])+'</h2></div>'+row(requests()))
 h+='<hr><div class="grid four">'+places.map((p,i)=>B(view(i)+'<div><strong>'+p+'　↗</strong><small>'+['鱼货 · 金姨','旧船 · 周家父子','时蔬 · 陈姐','打工 · 闻夏'][i]+'</small><small>'+(clues[s.step]?.[0]==i?(s.day<waitDay()?'第 '+waitDay()+' 日可调查':'◆ 有调查线索'):people.filter((a,j)=>paths[j]==i&&available(j)).join('、')?'● 有新的心事':'随时可去')+'</small></div>','visit('+i+')','tile')).join('')+'</div>'
 if(s.order)h+='<p><b>诊所预订</b>　午市留四份白米、四颗鸡蛋，结算 ¥50。</p>'
 h+=bar(B('进货','market()')+B('设备','upgrade()')+B(s.lunch?'已收午市':s.order?'诊所订单':'经营午市','lunch()','go',s.lunch)+B('傍晚开店　→','openNight()','hot'))
 h+='<hr>'+spread('<small>'+(s.extra?'自由经营 · 没有期限':s.step<4?'调查 '+s.step+'/4　去'+places[clues[s.step][0]]+(s.day<waitDay()?' · 第 '+waitDay()+' 日':'看看'):'✓ 已核对夜渡名单')+'　·　担保 '+crew()+'/5</small>'+B('店长手账','journal()','mini'))
 if(s.day==1)h+='<small>建议先逛朝市，点场景里的光点。进货和午市不耗行动，今晚记得留一条鱼、一份米和一颗蛋。</small>'
 show('hub','harbor','<section class=paper>'+h+'</section>','below')
}
function available(i){return s.q[i]<3&&s.trust[i]>=thresholds[s.q[i]]&&!s.used.includes(i)&&(i!=3||s.q[i]!=1||s.q[1]>=2)}
function need(i){let j=s.q[i];return j==3?'已担保 · '+rewards[i]:s.used.includes(i)?'明天再聊':i==3&&j==1&&s.q[1]<2?'先听老周讲值夜表':s.trust[i]<thresholds[j]?'还需 '+(thresholds[j]-s.trust[i])+' 点信任':quest[i][j][0]}
function journal(){
 let h=tag('岛上日程　/　第 '+s.day+' 天')+row(requests())+'<p>今晚想吃的菜仅作备货参考。其他菜也可以招待客人。</p>'+spread('<h3>库存</h3>'+B('菜谱 · '+s.known.length+'/12','cookbook()','mini'))+stock()+'<hr><h3>常客的心事</h3>'
 h+=paths.map((p,i)=>'<div class=shop>'+row(pic(i,'tiny')+'<div>'+people[i]+'　♡ '+s.trust[i]+'　'+places[p]+'　'+s.q[i]+'/3<br><small>'+need(i)+'</small></div>')+'<small>'+(s.extras[i]?'喜欢 '+sides[i+1]+' · 已招待 '+s.extras[i]+' 次':s.day>schedule.findIndex(a=>a.includes(i))+1?'随口说过：'+tastes[i][0]:'')+'</small></div>').join('')
 h+='<p>饭团　♡ '+s.cat+'　喂满三次会带回来礼物。</p><h3>七号桌　'+s.step+'/4</h3><p>'+clues.slice(0,s.step).map(l=>'✓ '+l[4]).join('　')+(s.step<4?'\n下一步 · '+places[clues[s.step][0]]+' / '+clues[s.step][2]:'\n港务处已确认名单。')+'</p><h3>第十四晚的选择</h3><p>续租需 ¥180。新夜渡试航需 ¥260、三位担保人及完整调查。两项都做需 ¥440。也可以乘车离岛。</p><small>累计售出 '+s.sold+' 份　营业额 ¥'+s.total+'　合口味 '+s.perfect+' 次</small>'
 popup('店长手账',h)
}
function recipeName(i){return recipes[i][1].split('').map(j=>items[j]).join(' · ')}
function cookbook(){popup('灶台上的笔记','<div class=grid>'+recipes.map(([n,x,p],i)=>'<div class="tile pad">'+food(i)+'<div><strong>'+n+'</strong><small>'+(s.known.includes(i)?recipeName(i)+' / ¥'+p:'向'+people[[0,1,2,3,4].find(j=>quest[j].some(e=>e[4]==i))]+'学')+'</small></div></div>').join('')+'</div>'+bar(B('返回手账','journal()')))}

function visit(i){
 locationId=i
 let h=spread('<div>'+tag('南岬岛　/　0'+(i+1))+'<h2>'+places[i]+'</h2></div>'+B('回店','hub()','mini'))
 h+='<div class=search>'+view(i)+details[i].map(([x,y,name],j)=>'<button aria-label="'+name+'" style="left:'+x+'%;top:'+y+'%" class=spot onclick="inspect('+j+')">'+(s.seen.includes(i*3+j)?'✓':'✦')+'</button>').join('')+'</div><small>轻触画面探索　·　查看免费，行动前会确认</small><hr>'
 h+=paths.map((a,j)=>a!=i?'':spread(row(pic(j,'tiny')+'<div>'+people[j]+'　♡ '+s.trust[j]+'<br><small>'+need(j)+'</small></div>')+B('聊聊','meet('+j+')','mini go',!available(j)||!s.ap))+'<hr>').join('')
 h+=row(B(['帮忙收摊 · 鲜鱼 ×3','去堤岸钓鱼 · 鱼 ×2 / 橘 ×2','采收 · 菜、番茄各 ×3','整理唱片 · ¥18'][i],'gather()','dark',!s.ap)+B('回食堂','hub()'))+'<small>聊天和采集各用 1 次行动，今天还可行动 '+s.ap+' 次。</small>'
 show('visit',i,'<section class="paper narrow left">'+h+'</section>')
}
function waitDay(){return [1,3,6,9][s.step]||0}
function inspect(j){
 let i=locationId,[x,y,title,text]=details[i][j],l=clues[s.step],found=l&&l[0]==i&&l[1]==j
 if(!s.seen.includes(i*3+j))s.seen.push(i*3+j);save()
 popup(title,'<p>'+text+'</p>'+(found&&s.day<waitDay()?'<p>还没到时候。第 '+waitDay()+' 天再来看看。</p>':found?'<b>◆ 七号桌调查</b><p>'+l[2]+' · 需要 1 次行动</p>'+B(s.ap?'开始调查':'明天再来','investigate()','hot',!s.ap):'<small>这里暂时没有新的线索。</small>'))
}
function investigate(){
 let l=clues[s.step];if(!s.ap||!l||s.day<waitDay())return
 s.step++;s.ap--;save();chime()
 story(locationId,'七号桌　/　'+s.step+' · 4',l[4],l[3],B('记进手账','visit(locationId)','go'))
}
function meet(i){
 let q=quest[i][s.q[i]]
 story(locationId,jobs[i]+'　/　'+people[i],q[0],'「'+q[1]+'」',B(q[2]+'　−1 行动','bond('+i+')','go')+B('晚点来','visit(locationId)'),i)
}
function bond(i){
 if(!available(i)||!s.ap)return
 let q=quest[i][s.q[i]++];s.used.push(i);s.ap--;s.trust[i]++
 if(q[4]!=null)learn(q[4]);save();chime()
 story(locationId,people[i]+'　/　信任 +1',s.q[i]==3?'新担保人 · '+people[i]:q[4]!=null?'学会了'+recipes[q[4]][0]:'多坐了一会儿',q[3],B('继续','visit(locationId)','go'),i)
}
function learn(r){if(!s.known.includes(r))s.known.push(r)}
function gather(){if(!s.ap)return;s.ap--;let i=locationId;if(i==0)s.bag[5]+=3;if(i==1){s.bag[5]+=2;s.bag[6]+=2}if(i==2){s.bag[3]+=3;s.bag[2]+=3}if(i==3)earn(18,false);save();visit(i);msg(['收下三尾鲜鱼','收下两尾鱼和两颗橘子','收下青菜和番茄各三份','领到工钱 ¥18'][i])}
function earn(v,sale=true){s.cash+=v;s.rev+=v;if(sale)s.total+=v}
function spend(v){s.cash-=v;s.spent+=v}
let cart,back
function market(){cart=items.map(()=>0);back=s.phase=='night'?night:hub;shop()}
function marketPrice(i){return price(i)+(s.phase=='night'?2:0)}
function shop(){
 let sum=cart.reduce((a,n,i)=>a+n*marketPrice(i),0)
 let h=spread('<h2>'+(s.phase=='night'?'夜间补货':'今日进货')+'</h2>'+B('取消','back()','mini'))
 h+='<small>'+(s.phase=='night'?'夜间送货每份加 ¥2。':cold()?'已有冷藏设备，食材可以过夜。':'未冷藏时，每晚最多损失一尾鱼、一份青菜。')+'</small>'
 h+=items.map((a,i)=>'<div class=shop>'+spread('<div>'+a+'　<b>¥'+marketPrice(i)+'</b><br><small>库存 '+s.bag[i]+'</small></div>'+row(B('−','cart['+i+']--;shop()','',!cart[i])+'<strong>'+cart[i]+'</strong>'+B('＋','cart['+i+']++;shop()','',sum+marketPrice(i)>s.cash)+B('+3','cart['+i+']+=3;shop()','',sum+3*marketPrice(i)>s.cash)))+'</div>').join('')
 h+=bar(B('结账 ¥'+sum+'　·　余 ¥'+(s.cash-sum),'buy()','hot',!sum||sum>s.cash))
 show('market',0,'<section class="paper narrow left">'+h+'</section>')
}
function buy(){let sum=cart.reduce((a,n,i)=>a+n*marketPrice(i),0);if(sum>s.cash)return;spend(sum);s.bag=s.bag.map((n,i)=>n+cart[i]);save();back();msg('食材已送到厨房')}
function upgrade(){
 let h=gear.map(([n,p,t],i)=>pad(spread('<h3>'+n+'</h3>'+B(has(i)||i==0&&cold()?'已配备':'¥'+p,'equip('+i+')','mini',has(i)||s.cash<p||i==0&&cold()))+'<small>'+t+'</small>')).join('')
 popup('添置店里的东西　¥'+s.cash,h+'<hr>'+row(pic(5,'tiny')+'饭团　♡ '+s.cat+B(s.used.includes(5)?'吃饱了':'喂一尾鱼','feed()','mini go',s.used.includes(5)||!s.bag[5]))+'<small>喂满三次，它会带回一件东西。每天一次，不耗行动。</small>')
}
function equip(i){if(has(i)||s.cash<gear[i][1])return;spend(gear[i][1]);s.gear.push(i);save();hub();upgrade()}
function feed(){
 if(!s.bag[5]||s.used.includes(5))return;s.used.push(5);s.bag[5]--;s.cat++
 let gift=s.cat==3;if(gift)learn(11);save()
 story('inside','食堂股东　/　亲密 +1','饭团',gift?'它从冰箱底下扒出一张油纸。竟然是妈妈写的七号便当配方。原来你也有交房租。':s.cat%2?'饭团把第一口鱼叼到门外，等了很久。墙角钻出一只黑猫。它们背靠着背吃完了一顿晚餐。':'它不吃。换了只蓝碗，还是不吃。我转过身去假装忙，听见身后传来碗底被舔得吱吱响的声音。',B('摸摸它','hub()','go'),5)
}
function enough(i,n=1){return [...recipes[i][1]].every(k=>s.bag[k]>=n)}
function use(i,n=1){for(let k of recipes[i][1])s.bag[k]-=n;if(!s.dishes.includes(i))s.dishes.push(i)}
let dishId=0,qty=1,markup=0
function tiles(fn){return '<div class=grid>'+s.known.map(i=>B(food(i)+'<div><strong>'+recipes[i][0]+'</strong><small>'+recipeName(i)+'</small><small>'+(enough(i)?'¥ '+recipes[i][2]+(fn=='prep'&&group[i]==specials[today()]?'　热卖':''):'缺 '+[...recipes[i][1]].filter(k=>!s.bag[k]).map(k=>items[k]).join('、'))+'</small></div>',fn+'('+i+')','tile',!enough(i))).join('')+'</div>'}
function lunch(){if(s.order)return courier();
 if(s.lunch)return
 show('lunch','inside','<section class=paper>'+spread('<h2>午市 · 选一道招牌菜</h2>'+B('回店','hub()','mini'))+'<p>今天大家想吃<b>'+groups[specials[today()]]+'</b>，预计多卖两份。每种食材每份用 1 个。晚市记得留料。</p>'+stock()+tiles('prep')+bar(B('去进货','market()')+B('查看晚市','journal()'))+'</section>')
}
function prep(i){dishId=i;qty=1;markup=0;forecast()}
function demand(){return Math.max(1,2+Number(!!s.table)+2*(group[dishId]==specials[today()])+(s.q[2]==3)+(has(2)?1+Number(rain()):0)+(s.perfect>=12?1:0)-markup/2)}
function forecast(){
 let i=dishId,[n,x,p]=recipes[i],m=Math.min(has(1)?6:3,...[...x].map(k=>s.bag[k])),d=demand(),sold=Math.min(d,qty),income=(p+markup)*sold,material=[...x].reduce((v,k)=>v+price(+k),0)
 let h='<div class=dish>'+food(i)+'<div><h3>'+n+'</h3><small>'+recipeName(i)+'<br>按今日进价每份 ¥'+material+'</small></div></div><hr>定价　¥'+(p+markup)+bar([-2,0,2,4].map(v=>B(['实惠','原价','加价','精品'][v/2+1],'markup='+v+';forecast()',markup==v?'active':'')).join(''))+'<hr>备餐　'+qty+' 份　<small>库存及灶台限制 '+m+' 份</small>'+bar(Array.from({length:m},(_,j)=>B(j+1,'qty='+(j+1)+';forecast()',j+1==qty?'active':'')).join(''))+'<p>预计客流 '+d+' 人　·　售出 '+sold+' 份　·　损耗 '+(qty-sold)+' 份<br>收入 ¥'+income+'　按今日进价估算毛利 <b>¥'+(income-qty*material)+'</b></p><small>预报已计入天气、口碑、设备与定价。备好的餐不能留到夜里。合口味满 12 次后客流 +1。</small>'+bar(B('换菜','closePop()')+B('开卖','sell()','hot'))
 popup('中午十二点',h)
}
function sell(){
 if(s.lunch||!enough(dishId,qty))return
 let n=Math.min(demand(),qty),v=n*(recipes[dishId][2]+markup)
 s.sold+=n;s.lunch=true;use(dishId,qty);earn(v);s.note.push('午市 · '+recipes[dishId][0]+' ×'+n+'　¥'+v+'　剩余 '+(qty-n)+' 份');save();hub();chime();msg('午市结束，收入 ¥'+v)
}
function openNight(){if(s.order)return courier();
 popup('挂上营业的木牌？',row(requests())+stock()+'<p>'+(s.ap?'还有 '+s.ap+' 次出门行动。':'')+(!s.lunch?'今天还没做午市。':'')+'开门后直接进入晚市，未用机会不会累积。</p>'+bar(B('再等等','closePop()')+B('点灯开门','phase(\'night\')','hot')))
}
function night(){
 let [i,v,r]=who(s.night)
 story('inside',(s.night?'21:50':'18:30')+'　/　'+jobs[i]+'　♡ '+s.trust[i],people[i],'「'+guests[i][v]+(v==0?'\n'+tastes[i][0]:v==3?tastes[i][2]:'')+'」\n\n「'+asks[r]+'」',B('进厨房','kitchen()','hot')+B('送杯热茶','tea()'),i)
}
function kitchen(){
 let [i,v,r]=who(s.night)
 let h=spread(row(pic(i,'tiny')+'<strong>'+people[i]+'</strong>')+row(B('补货','market()','mini')+B('返回','night()','mini')))+'<p>「'+asks[r]+'」</p>'
 if(!s.known.includes(r))h+='<small>还没学会这道菜。可以换一道同类菜，或请客。去手账里的菜谱找师傅。</small>'
 show('kitchen','inside','<section class=paper>'+h+stock()+tiles('plate')+bar(B('送杯热茶','tea()'))+'</section>')
}
function tea(){popup('泡一杯热茶','<p>不消耗库存，没有收入，信任不变。客人会在打烊前离开。</p>'+B('上茶','serve(-1,true)','go'))}
let side=0
function plate(i,k=0){
 side=k
 dishId=i;let [j,v,r]=who(s.night)
 popup('出餐前','<div class=dish>'+food(i)+'<div><h3>'+recipes[i][0]+'</h3>'+recipeName(i)+'</div></div><p>「'+asks[r]+'」</p><b>随餐小碟</b>　<small>可选 · 消耗一份对应食材，猜中喜好再加 1 信任</small><div class="line stock">'+sides.map((a,z)=>B(a,'plate('+i+','+z+')','mini '+(side==z?'active':''),z>0&&s.bag[sideCost[z]]<=Number(recipes[i][1].includes(sideCost[z])))).join('')+'</div><small>'+(s.extras[j]?'记得上次喜欢'+sides[j+1]+'。':'')+(k?'小碟将使用 '+items[sideCost[k]]+' ×1。':'')+'</small><hr><small>合口味多付 ¥4，信任 +1。同类替代照原价，跨类只收半价。免单额外获得 1 点信任。</small>'+bar(B('换一道','closePop()')+B('我请客','serve(dishId,true)','go')+B('上菜','serve(dishId,false)','hot')))
}
function serve(i,free){
 if(s.phase!='night'||i>=0&&!enough(i))return
 let [j,v,r]=who(s.night),hit=i==r,like=i>=0&&group[i]==group[r],tip=hit?4:0,trust=i<0?0:+hit+Number(free),cash=free?0:Math.floor(recipes[i][2]*(like?1:.5))+tip+3*has(3)
 let bonus=i>=0&&side==j+1
 if(i>=0&&side){let k=sideCost[side];if(s.bag[k]<=Number(recipes[i][1].includes(k)))return;s.bag[k]--;if(bonus){trust++;s.extras[j]++}}
 side=0
 if(i>=0){use(i);s.sold++}if(hit)s.perfect++
 s.trust[j]+=trust;earn(cash)
 let answer=i<0?'谢谢。杯子好烫……让我再捧一会儿。':hit?responds[j][v%3]:like?'跟我想的有一点不一样。没事，我就喜欢这一类。':'原来你以为我点的是这个呀。那我尝半份吧。'
 if(bonus)answer+=' '+(s.extras[j]==1?tastes[j][1]:'又多了一碟我喜欢的。谢谢你还记得。')
 if(i>=0&&free)answer+='\n「说好了，下次换我请你。」'
 let line=people[j]+' · '+(i<0?'热茶':recipes[i][0])+'　¥'+cash+'　信任 +'+trust
 s.note.push(line);s.result={line,answer,j,hit,r,i};phase('paid');if(hit)chime()
}
function paid(){
 let {line,answer,j,hit,r,i}=s.result
 story('inside',line,hit?'正合心意':i<0?'热茶续杯':'一顿晚饭','「'+answer.replace('\n','」\n')+'」'+(!hit?'\n\n原来想吃的是'+recipes[r][0]+'。':'')+(available(j)?'\n'+people[j]+'还有话想说，白天去'+places[paths[j]]+'找找看。':''),B(s.night?'收摊算账':'招呼下一位','nextGuest()','go'),j)
}
function nextGuest(){if(!s.night){s.night=1;phase('night')}else phase('close')}

const offers={
 2:[2,'借一段声音','想把店门铃用作节目开头。作为交换，每周可以播一次你的招牌菜。','同意录音 · 闻夏信任 +1','只收一次授权费 · ¥20'],
 4:[3,'屋顶上的雨','明天起风。老周把一整捆绳子堆在你门口，自己却没给船棚留。他就这脾气。','帮他买绳 · ¥12，父子信任各 +1','一起把桌子搬进屋 · 明早少一次行动，保住菜和鱼'],
 6:[0,'三十颗橘子','有箱橘子在路上压破了一半。做汽水来得及，拿去菜市肯定没人买。','付 ¥9 收下六颗 · 金姨信任 +1','替她送到诊所 · 陈姐信任 +1'],
 8:[4,'换班的人','有四个护工下班时赶不上晚市。我们能订一批饭吗？不用你现在做，明天中午留四份就好。','接单 · 明天午市交四份蛋饭，收 ¥50','借厨房 · 陈姐信任 +1'],
 10:[1,'船上的旧桌子','渡船拆下来的小桌，有一张是你妈刻过字的。扔了怪可惜。你要吗？','搬进店里 · ¥24，以后午市客流 +1','送给候船室 · 老周信任 +1'],
 12:[5,'会走路的包裹','门口来了个快递员，手里抱着一只黑猫。饭团一见它就满屋子乱跑。签收单上写着：暂住两晚。','腾个鱼箱 · 鲜鱼 −1，饭团亲密 +2','找阿拓借猫包 · 阿拓信任 +1']
}
function offer(){
 let [i,n,t,a,b]=offers[s.day]
 story('inside','关门之前　/　'+people[i],n,t,B(a,'decide(true)','go',s.cash<({4:12,6:9,10:24}[s.day]||0)||s.day==12&&!s.bag[5])+B(b,'decide(false)'),i)
}
function decide(yes){
 if(s.decision)return
 let d=s.day,t=s.trust
 if(d==2){if(yes)t[2]++;else earn(20,false)}
 if(d==4){if(yes){spend(12);t[1]++;t[3]++}else s.shelter=true}
 if(d==6){if(yes){spend(9);s.bag[6]+=6;t[0]++}else t[4]++}
 if(d==8){if(yes)s.order=true;else t[4]++}
 if(d==10){if(yes){spend(24);s.table=true}else t[1]++}
 if(d==12){if(yes){s.bag[5]--;s.cat+=2;if(s.cat>=3)learn(11)}else t[3]++}
 s.decision=true;s.note.push(offers[d][yes?3:4]);save();settlement()
}
function settlement(){
 if(!s.decision&&offers[s.day])return offer()
 let h=tag('23:20　/　第 '+s.day+' 日')+spread('<h2>打烊了</h2><span class=badge>结余 ¥'+s.cash+'</span>')+'<hr>'+s.note.map(a=>'<div>'+a+'</div>').join('')+'<hr>'+spread('今日进账 ¥'+s.rev+'　支出 ¥'+s.spent+'　<b>净变动 '+(s.rev>=s.spent?'+':'')+(s.rev-s.spent)+'</b>')+'<p>'+(s.extra?'最后一位客人走了。空碗倒扣在架子上，明天又是一整排干净的碗。':days[today()][2])+'</p><small>'+(cold()||s.shelter?'今晚食材已妥善保管。':'过夜损耗　鲜鱼 −'+Number(s.bag[5]>0)+'　青菜 −'+Number(s.bag[3]>0))+(s.q[0]==3?'　金姨明早送鱼 ×1':'')+'</small>'+bar(B('核对手账','journal()')+B(s.day==14?'走到码头':'熄灯睡觉','sleep()','hot'))
 show('settle','inside','<section class="paper narrow">'+h+'</section>')
}
function sleep(){
 if(s.day==14&&!s.extra)return phase('final')
 if(!cold()&&!s.shelter)for(let i of [3,5])s.bag[i]=Math.max(0,s.bag[i]-1)
 if(s.q[0]==3)s.bag[5]++
 Object.assign(s,{day:s.day+1,ap:s.shelter?1:2,used:[],lunch:false,night:0,rev:0,spent:0,note:[],shelter:false,decision:false})
 phase(s.extra?'day':'morning')
}
function courier(){
 popup('诊所的四份蛋饭',stock()+'<p>需要白米 ×4，鸡蛋 ×4。送达收 ¥50，陈姐信任 +1。取消则失去 1 点信任，仍可正常营业。</p>'+bar(B('补货','market()')+B('取消订单','deliver(false)')+B('送去诊所','deliver(true)','hot',!enough(0,4))))
}
function deliver(yes){
 if(!s.order||yes&&!enough(0,4))return
 if(yes){use(0,4);s.sold+=4;earn(50);s.trust[4]++;s.note.push('诊所团餐　¥50');s.lunch=true}else s.trust[4]=Math.max(0,s.trust[4]-1)
 s.order=false;save();hub()
}
const finals=[
 ['带走一把钥匙','我没签名字。第二天清晨，我把饭团装进一只印着蜜橘的纸箱，搭第一班船走了。\n\n三个月后，城里的出租屋第一次开火。我掏了半天，摸到口袋里那把店门钥匙。原来两座城之间，只差一碗面煮开的工夫。'],
 ['第七张桌子','我只签了租约。夜渡停了。第一晚，候船室的七个人拎着行李站在门前。我把柜台往里推了半米，腾出一张大桌子。\n\n后来有人在那张桌上写简历，有人拼车，有人等天亮。厨房的灯头一次亮到了早上六点。'],
 ['十一点十分','我把保证金交给了货船公司。食堂的租约到期那天，阿拓帮我卸下木牌，拧在了新客舱门上。\n\n现在我每周跑两次船。开船前卖饭，靠岸后去城里上烘焙课。十月的一个晚上，我第一次以乘客的身份坐了自己的船。'],
 ['两边都有灯','港务处的人递过来一支漏墨的笔。我签完两份合同，右手小指蓝了三天。\n\n试航第一晚，船靠岸时已经过了十二点。妈妈背着比她还高的登山包，从第七个座位上站起来，隔着玻璃对我比了个二。\n「两碗蛋饭。我饿得能吃两碗。」']
]
const fees=[0,180,260,440]
function eligible(i){return s.cash>=fees[i]&&(i<2||crew()>=3&&s.step==4)}
function finale(){
 let h=tag('第十四夜　/　22:40')+'<h2>你要把名字签在哪里？</h2><p>手头有 ¥'+s.cash+'　·　担保 '+crew()+'/3　·　调查 '+s.step+'/4\n申请试航需要三位担保人和完整的夜渡名单。</p>'+[3,2,1,0].map(i=>bar(B(['离开南岬岛','只续租食堂','只申请试航','续租并申请试航'][i]+'　¥'+fees[i],'confirmEnd('+i+')',i==3?'hot':'go',!eligible(i)))).join('')+'<p><small>可以先手动存档，结局后可继续自由经营。</small></p>'
 show('final','harbor','<section class="paper narrow left">'+h+'</section>')
}
function confirmEnd(i){if(eligible(i))popup('收好行李，落下笔尖','<p>『'+['去城里','留在食堂','去新船上','两边都留下'][i]+'』将成为这个夏天的结局。</p>'+B('我想好了','finish('+i+')','hot'))}
function finish(i){if(!eligible(i)||s.phase!='final')return;spend(fees[i]);s.ending=i;if(!endings.includes(i))endings.push(i);put('end',endings);phase('end');chime()}
function ending(){let [h,p]=finals[s.ending];story(s.ending>1?1:'harbor','夏末明信片　/　0'+(s.ending+1),h,p,B('看看他们的后来','after()','hot')+B('明信片册','gallery()'))}
function after(){
 let later=['金姨和女儿合伙开了第二个摊位。红头巾成了统一工装。','老周开始在岸上帮忙检票。遇到小孩，他会把票根折成船。','闻夏去了城里。每周六晚上，电台都会播一声熟悉的门铃。','阿拓开了间冷柜维修铺。招牌上的第一行字是，夜间不接电话。','陈姐的巡诊包里放着一把备用钥匙。她说，知道有人留门，就睡得踏实。']
 let h=tag('后日谈　/　台风季结束')+'<h2>岛上的人</h2>'+paths.map((_,i)=>'<div class=shop>'+row(pic(i,'tiny')+people[i]+'　♡ '+s.trust[i])+'<small>'+(s.q[i]==3?later[i]:['金姨还是会在收摊前给楼下的猫留鱼。','老周学会了把手机调到静音。他说终于能睡个懒觉了。','闻夏留了一盒没录完的磁带。最后是很长的海风。','阿拓搭车去了城里，工具箱比行李重了两倍。','陈姐调回白班。十七把勺子，一把也没用掉。'][i])+'</small></div>').join('')+'<p>做过 '+s.dishes.length+' 道菜　·　售出 '+s.sold+' 份　·　收到 '+s.perfect+' 次好评\n'+(s.cat>=3?'饭团和黑猫挤在同一个纸箱里。':'饭团胖了一斤。')+'</p><small>故事完。自由经营从第十五天起，保留物资、人际关系与菜谱，在平行时间里无限开店。</small>'+bar(B('回到标题','title()')+B('自由经营','freeplay()','go'))
 show('after','inside','<section class="paper narrow">'+h+'</section>')
}
function freeplay(){s.extra=true;sleep()}
function gallery(){popup('夏末明信片',finals.map(([h,p],i)=>'<div class=shop>'+tag('NO. 0'+(i+1))+(endings.includes(i)?'<h3>'+h+'</h3><p>'+p+'</p>':'<small>尚未寄出</small>')+'</div>').join(''))}
function note(n,v=.04,len=1.3,delay=0){
 if(!audio||mute||document.hidden)return
 let g=audio.createGain(),a=audio.createOscillator(),t=audio.currentTime+delay
 a.frequency.value=196*2**(n/12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.028);g.gain.exponentialRampToValueAtTime(.0001,t+len);a.connect(g);g.connect(audio.destination);a.start(t);a.stop(t+len)
}
function chime(){[7,12,16,21].forEach((n,i)=>note(n,.058,1,i*.1))}
document.addEventListener('click',()=>{try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(!mute&&audio.state=='suspended')audio.resume();note(19,.028,.21)}catch{}},true)
setInterval(()=>{
 let bar=beat>>3,slot=beat%8,root=[0,-3,-5,-7,-8,-3,-5,-7][bar],minor=[1,2,5,6].includes(bar)
 if(slot==0){note(root-12,.055,3.4);note(root+7,.019,2.4)}
 let melody=[12,7,minor?15:16,19,21,19,14,7]
 if(slot!=4&&!(bar%2&&slot==7))note(root+melody[(slot+bar*2)%8],.024,1.6)
 beat=(beat+1)%64
},425)
let air=$('air'),ctx=air.getContext('2d'),drops=Array.from({length:85},()=>[Math.random(),Math.random(),Math.random()])
function size(){air.width=innerWidth;air.height=innerHeight}
addEventListener('resize',size);size()
let last=0
function animate(t){
 requestAnimationFrame(animate);if(t-last<40)return;last=t
 let w=air.width,h=air.height,wet=(mode=='title'||s&&rain())&&scene!='inside'&&scene!=3
 ctx.clearRect(0,0,w,h)
 for(let [a,b,z] of drops){
 let x=(a*w+w-(t*(wet?.09:.012)*z)%w)%w,y=(b*h+t*(wet?.35:.014)*(1+z))%h
 ctx.fillStyle=wet?'#d0e8ef42':'rgba(255,223,157,'+(.28+.24*Math.sin(a*40+t*.001))+')';ctx.fillRect(x,y,wet?1:2+z,wet?14:2+z)
 }
}
requestAnimationFrame(animate);title()

