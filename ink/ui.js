const panel=$('#panel'),hud=$('#hud'),touch=$('#touch')
let inputId=null,callbacks=[],selected=-1,routeChoice=0,rewardChoice=0,choices=[],routes=[],prevMode,swapId=null
function resize(){
 let w=innerWidth,h=innerHeight,rotate=h>w
 screenScale=rotate?Math.min(w/720,h/1280):Math.min(w/1280,h/720)
 stage.style.transform='translate(-50%,-50%) rotate('+(rotate?90:0)+'deg) scale('+screenScale+')'
}
window.addEventListener('resize',resize);resize()
function coords(e){let x=e.clientX-innerWidth/2,y=e.clientY-innerHeight/2;return innerHeight>innerWidth?{x:640+y/screenScale,y:360-x/screenScale}:{x:640+x/screenScale,y:360+y/screenScale}}
function clearInput(){keys={};held=false;joy=null;inputId=null;$('#knob').style.transform='';if(p){p.charge=0;g.links=[]}}
function screen(s){
 mode=s;callbacks=[];clearInput()
 $('#cover').hidden=!['home','guide','pick'].includes(mode)
 hud.hidden=s!=='play';touch.hidden=!mobile||s!=='play';panel.hidden=s==='play'
 panel.className=s==='home'?'home':''
 panel.innerHTML=''
}
function btn(text,fn,cls='',id=''){
 let index=callbacks.push(fn)-1
 return '<button '+(id?'id="'+id+'" ':'')+'class="'+cls+'" data-n="'+index+'">'+text+'</button>'
}
panel.onclick=e=>{
 let b=e.target.closest('button')
 if(!b)return
 initAudio();tone(308,196,.075,.049,'triangle')
 callbacks[Number(b.dataset.n)]?.()
}
const row=(...a)=>'<div class="row">'+a.join('')+'</div>'
const kicker=t=>'<div class="kicker">'+t+'</div>'
const sub=t=>'<p class="sub">'+t+'</p>'
const ribbon=t=>'<div class="ribbon">'+t+'</div>'
const heading=t=>'<h2>'+t+'</h2>'
function paper(t){
 panel.innerHTML='<article class="paper">'+t+'</article>'
 let article=panel.firstElementChild
 let k=Math.min(1,676/article.scrollHeight,1220/article.scrollWidth)
 if(k<1)article.style.transform='scale('+k+')'
}
function tile(data,tag,fn,cls='',id=''){
 let [name,sym,desc]=data
 let icon=id.startsWith('weapon')?'<span class="art" style="--pos:'+Number(id.slice(-1))*50+'%"></span>':'<i>'+sym+'</i>'
 return btn(icon+'<h3>'+name+'</h3><p>'+desc+'</p><small>'+tag+'</small>',fn,'card '+cls,id)
}
function mute(){muted=!muted;save.mute=muted;store();if(!muted)initAudio()}
function home(){
 screen('home');g=p=null
 panel.innerHTML='<div class="hero"><h1>一笔勾销<span class="seal">夜<br>班</span></h1><b>档 案 室 异 闻 录</b></div>'+
 row(btn('今日值班',()=>newGame(0,true),'dark','daily'),btn('开始值夜',pickWeapon,'primary','play'),btn('档案簿',guide,'','help'))+
 (save.resume?btn('继续上局 · 第 '+(save.resume.wave+1)+' 室',restore,'dark','again'):'')+
 btn(muted?'音效 · 关':'音效 · 开',()=>{mute();home()},'','mute')
 render()
}
function newGame(w,day=false){
 if(!save.resume){start(w,day);return}
 screen('pick')
 paper(heading('开始新的值夜？')+sub('开始后会替换第 '+(save.resume.wave+1)+' 室的进度。')+row(btn('返回',home),btn('开始新局',()=>start(w,day),'primary')))
}
function pickWeapon(){
 screen('pick')
 paper(kicker('地下档案室　/　领用登记')+heading('挑一件顺手的家伙')+sub(mobile?'左手滑动走位，右手按住牵线，松开收招。':'WASD 或方向键移动　·　按住空格或鼠标左键牵线，松开收招　·　Shift 闪避')+
 '<div class="tiles">'+weapons.map((v,i)=>tile(v,v[3],()=>newGame(i),'','weapon'+i)).join('')+'</div>'+
 row(btn('返回',home,'small')));render()
}
function guide(){
 screen('guide')
 paper(kicker('个人档案　/　'+(save.high||0)+' 最高分　·　最深 '+(save.room||0)+' 室　·　今日 '+(save.date===dayId()?save.daily:0)+' 分')+
 heading('把怪物的招，剪成自己的')+sub('松手击倒怪物，有机会剪下它的招式。每过一室，挑一件带走。')+
 '<div class="grid">'+Object.entries(mods).map(([id,v])=>'<div class="tile"><b>'+(save.seen?.[id]?'◆ ':'◇ ')+v[0]+'</b>'+v[2]+'</div>').join('')+'</div>'+
 ribbon('◆ 已收集　 ·　打过第 5 室可继续无尽值班。每日挑战使用当天相同的开局种子。')+
 btn('返回',home,'dark small'))
 render()
}
function resume(){screen('play');initAudio();render()}
function drawHud(){
 if(mode!=='play')return
 let boss=g.en.find(e=>e.boss)
 const put=(id,t)=>{let el=$(id);if(el.textContent!==t)el.textContent=t}
 put('#stats','♥ '+Math.ceil(p.hp)+' / '+p.max+'　·　'+g.score+' 分')
 $('#stats').style.setProperty('--hp',(100*p.hp/p.max)+'%')
 put('.clock','第 '+g.wave+' 室　'+rooms[g.room][0]+'　'+(boss?'首领 '+Math.ceil(100*boss.hp/boss.max)+'%':g.room==='boss'?'已结案':Math.ceil(Math.max(0,g.left))+' 秒'))
 let names=p.chain.map(id=>mods[id][0]).join(' → '),ready=held&&p.charge>=1&&g.links.length>0
 put('#marks',held?(g.links.length?(ready?'松手！':'牵线中')+'　'+g.links.length+' / '+maxLinks()+'　·　'+names:'靠近怪物，牵住再松手'):((p.gifts.length&&!mobile?gifts[p.gifts.at(-1)][0]+' · ':'')+weapons[p.w][0]+'　'+names+(mobile?'':p.cd>0?'　闪避 '+p.cd.toFixed(1):'　Shift 闪避')))
 $('#marks').className=ready?'lit':''
 put('#dash',p.cd>0?p.cd.toFixed(1):'闪');put('#tap',ready?'松手！':held?'蓄力':'牵线')
}
function pause(){
 if(mode!=='play')return
 screen('pause')
 paper(kicker('第 '+g.wave+' 室 · '+rooms[g.room][0])+heading('暂时封存')+
 sub('牵线后松手，按顺序施放招式。红圈和红弹有伤害。存档从本室入口继续。')+
 ribbon(p.chain.map(id=>mods[id][0]).join(' → ')+'　 ·　共击倒 '+g.kills+' 只　 ·　最高 '+g.best+' 连击')+
 (p.gifts.length?'<div class="detail">'+p.gifts.map(id=>'<strong>'+gifts[id][0]+'</strong>　'+gifts[id][2]).join('<br>')+'</div>':'')+row(btn('继续',resume,'primary','resume'),btn('调整招式',()=>edit('pause')),btn(muted?'开音效':'关音效',()=>{mute();mode='play';pause()}),btn('保存回首页',()=>{records();home()},'small','save'),btn('结束本局',confirmQuit,'small')))
}
function confirmQuit(){screen('quit');paper(heading('结束这次值夜？')+sub('会结算本局分数，回到档案室。')+row(btn('继续值夜',resume,'primary'),btn('确认结束',()=>endRun(false,true))))}
function edit(back='play'){
 prevMode=back;selected=-1;bench()
}
function leaveBench(){if(prevMode==='draft')draft();else if(prevMode==='pause'){mode='play';pause()}else resume()}
function bench(){
 screen('edit')
 let list=[...p.chain,...p.bag],n=p.chain.length
 let choose=i=>{
  if(selected===-1){selected=i;bench();return}
  if(i!==selected){[list[i],list[selected]]=[list[selected],list[i]];p.chain=list.slice(0,n);p.bag=list.slice(n)}
  selected=-1;bench()
 }
 let slot=(id,i)=>btn((i<n?(i+1)+'　':'')+mods[id][0],()=>choose(i),selected===i?'primary small':'small')
 let line=p.chain.map((id,i)=>'<div class="tile"><b>'+ (i+1)+'　'+mods[id][0]+'</b>'+mods[id][2]+'</div>').join('')
 paper(kicker('武器改装　/　'+weapons[p.w][0])+heading('松手时，从左到右出招')+
 sub(selected<0?'依次点两枚印记，交换顺序或换入备用招式。':'已选「'+mods[list[selected]][0]+'」　'+mods[list[selected]][2])+
 row(...p.chain.map(slot))+'<div class="grid" style="grid-template-columns:repeat('+n+',1fr)">'+line+'</div>'+
 (p.bag.length?row('备用',...p.bag.map((id,i)=>slot(id,n+i))):ribbon('装满三招后，新剪下的招式可以放在这里。'))+
 sub(p.chain.includes('pull')&&p.chain.includes('blast')?'先收线再引爆，能把爆炸叠在一起。反过来能扫到更远的怪。':'收招由你安排。把封存放在重击前面，可以打碎冰壳。')+
 btn('完成',leaveBench,'dark','done'))
}
function finishRoom(){
 if(g.room==='boss'){endRun(true);return}
 if(g.wave%5===2&&p.gifts.length<Object.keys(gifts).length){
   let options=sample(Object.keys(gifts).filter(k=>!p.gifts.includes(k)),3)
   screen('evolve')
   paper(kicker('第 '+g.wave+' 室 · 觉醒')+heading('让武器长出一种本事')+sub('选一项，保留到本局结束。')+'<div class="tiles">'+options.map((id,i)=>tile(gifts[id],'选择这项进化',()=>{p.gifts.push(id);tone(294,882,.28,.11);prepareRewards()},'','gift'+i)).join('')+'</div>')
   return
 }
 prepareRewards()
}
function prepareRewards(){
 let available=Object.keys(mods).filter(id=>!p.chain.includes(id)&&!p.bag.includes(id))
 let stolen=g.steals.filter(id=>available.includes(id))
 let first=stolen.length?pick(stolen):pick(available)
 let more=sample(available.filter(id=>id!==first),1)
 let options=[first,...more].filter(Boolean)
 choices=[...options,...sample(Object.keys(powers),3-options.length)]
 routes=(g.wave+1)%5===0?['boss']:sample(['water','press','vault','sick'],2)
 rewardChoice=0;routeChoice=0;draft()
}
function draft(){
 screen('draft')
 let a=choices.map((id,i)=>tile(mods[id]||powers[id],g.steals.includes(id)?'从怪身上剪下':mods[id]?'新招式':'本局强化',()=>{rewardChoice=i;draft()},rewardChoice===i?'selected':'','choice'+i)).join('')
 let path=routes.map((id,i)=>btn(rooms[id][0],()=>{routeChoice=i;draft()},'small '+(routeChoice===i?'dark':''),'route'+i))
 paper(kicker('第 '+g.wave+' 室　·　击倒 '+(g.kills-g.killStart)+' 只　·　生命 '+Math.ceil(p.hp)+' / '+p.max)+heading(g.bonus?'密档奖励 · 可再挑一件':'带走一件战利品')+
 '<div class="tiles">'+a+'</div>'+
 row(btn(p.chain.map(id=>mods[id][0]).join(' → ')+'　改招',()=>edit('draft'),'small'),...path)+
 sub('下一室　'+rooms[routes[routeChoice]][1])+
 row(btn('改拿回血 +30',()=>accept('heal'),'small'),btn(g.bonus?'收下，再选一件':'收下并出发',()=>accept(choices[rewardChoice]),'primary','accept')))
}
function accept(id){
 if(id==='heal')heal(30)
 else if(mods[id]){
  if(p.chain.length>=3){swapId=id;swapScreen();return}
  p.chain.push(id);discover(id)
 }else{
  p.buff[id]=buff(id)+1
  if(id==='heart'){p.max+=22;heal(35)}
 }
 afterPick()
}
function swapScreen(){
 screen('swap')
 paper(kicker('收录新招　/　'+mods[swapId][0])+heading('换下哪一招？')+
 sub('换下的会放进备用栏，随时可以装回来。')+
 '<div class="tiles">'+p.chain.map((id,i)=>tile(mods[id],'换下第 '+(i+1)+' 招',()=>{p.bag.push(id);p.chain[i]=swapId;discover(swapId);afterPick()},'','replace'+i)).join('')+'</div>'+
 row(btn('重新选择',draft),btn('先放备用栏',()=>{p.bag.push(swapId);discover(swapId);afterPick()},'dark','reserve')))
}
function afterPick(){
 tone(313,720,.17,.06)
 if(g.bonus){g.bonus=0;choices=sample(Object.keys(powers),3);rewardChoice=0;draft();return}
 heal(12);nextRoom(routes[routeChoice])
}
function records(){
 save.high=Math.max(save.high||0,g.score);save.room=Math.max(save.room||0,g.wave)
 if(g.day){if(save.date!==g.id)save.daily=0;save.date=g.id;save.daily=Math.max(save.daily||0,g.score)}
 store()
}
function endRun(win,quit=false){
 records();delete save.resume;store();screen(win?'win':'end')
 if(!quit)tone(win?383:265,win?760:59,.48,.083,'triangle')
 paper(kicker((g.day?'今日值班':'夜班档案')+'　/　编号 '+g.id)+heading(win?'总审官已销案':quit?'本次值夜结束':'档案室失守')+
 sub('第 '+g.wave+' 室　 ·　'+g.kills+' 击倒　 ·　最高 '+g.best+' 连击　 ·　'+g.score+' 分')+
 ribbon(weapons[p.w][0]+'　/　'+p.chain.map(id=>mods[id][0]).join(' → '))+
 sub(win?'继续值夜将恢复全部生命，敌人也会变强。':'个人最高 '+save.high+' 分　·　已收集 '+Object.keys(save.seen||{}).length+' / 9 种招式')+
 row(win?btn('继续无尽值班',()=>{heal(p.max);prepareRewards()},'primary','endless'):btn('再来一局',()=>start(p.w,g.day),'primary','retry'),btn('重试同一开局',()=>start(p.w,g.day,g.id)),btn('回到首页',home)))
}
$('#pause').onclick=pause;$('#list').onclick=()=>edit()
$('#dash').onpointerdown=e=>{e.preventDefault();dash()}
function stick(o){let x=o.x-joy.ox,y=o.y-joy.oy,n=Math.max(hyp(x,y),54);joy.x=x/n;joy.y=y/n;$('#knob').style.transform='translate('+joy.x*44+'px,'+joy.y*44+'px)'}
window.addEventListener('pointerdown',e=>{
 if(mode!=='play'||e.button!==0||e.target.closest('button')&&e.target.id!=='tap')return
 let a=coords(e)
 if(e.pointerType==='touch'&&a.x<600){joy={id:e.pointerId,ox:a.x,oy:a.y,x:0,y:0};return}
 if(inputId===null){inputId=e.pointerId;down()}
})
window.addEventListener('pointermove',e=>{if(joy?.id===e.pointerId)stick(coords(e))})
function up(e){if(inputId===e.pointerId){inputId=null;release()}if(joy?.id===e.pointerId){joy=null;$('#knob').style.transform=''}}
window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)
window.addEventListener('keydown',e=>{
 let k=e.code
 if(['Space','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(k==='Escape'||k==='KeyP'){if(mode==='pause')resume();else if(mode==='edit')leaveBench();else pause();return}
 if(k==='KeyF'){if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});return}
 if(mode==='home'&&k==='Enter'&&document.activeElement===document.body){pickWeapon();return}
 if(mode==='pick'&&/^Digit[123]$/.test(k)){newGame(+k[5]-1);return}
 if(mode!=='play')return
 keys[k]=true
 if(k==='Space'||k==='KeyJ')down()
 if(k.startsWith('Shift')||k==='KeyK')dash()
 if(k==='KeyE')edit()
})
window.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space'||e.code==='KeyJ')release()})
window.addEventListener('blur',()=>{if(mode==='play')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()})
window.render_game_to_text=()=>JSON.stringify({mode,axes:'top-left origin, x right y down, 1280x720',...(g?{room:g.room,wave:g.wave,left:+g.left.toFixed(1),score:g.score,kills:g.kills,seed:g.id,held,links:targets().length,hero:{x:p.x,y:p.y,hp:p.hp,charge:p.charge,weapon:weapons[p.w][0],chain:p.chain,bag:p.bag},enemies:g.en.map(e=>[e.type,Math.round(e.x),Math.round(e.y),Math.ceil(e.hp)]),bullets:g.bul.length}:{})})
let last=performance.now(),acc=0
function advance(seconds){acc+=seconds;while(acc>=1/60){step(1/60);acc-=1/60}}
window.advanceTime=ms=>{advance(ms/1000);render();last=performance.now()}
function frame(now){let delta=Math.min(.13,Math.max(0,(now-last)/1000));last=now;if(mode==='play'){advance(delta);render()}requestAnimationFrame(frame)}
home();requestAnimationFrame(frame)
