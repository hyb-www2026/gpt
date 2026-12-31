'use strict';
let touch=false,bought=new Set(),frameDt=[],then=0,buffer=0;
function clearInput(){keys.clear();mouse.down=false;stick.x=stick.y=0;stick.id=null;finger.clear();attackBuffer=dodgeBuffer=0;charging=false;charge=snipeCharge=0}
function change(mode){clearInput();state=mode;sceneTime=0;choice=-1;toastT=0;buttons=[];sfx('page');if(mode!=='playing')musicChange()}
function transition(fn){wipe=fn;change('wipe')}
function pause(){
 if(state==='atlas')return change('playing');
 if(state==='playing'){if(door<=0)change('pause')}
 else if(state==='pause'||state==='bind')change('playing');
 else if(state==='help')change('equip');else if(state==='equip')change('menu')
}
function begin(){bought.clear();start(menuGun)}
function retry(){if(sceneTime<.8)return;bought.clear();start(menuGun,true)}
function select(i){
 if(state==='equip'&&i<5){menuGun=i;return}
 if(i>2&&!(state==='reward'&&i===3))return;
 if(state==='bind'){
  if(choice<0)choice=i;
  else{let s=S.flow33.split('');[s[choice],s[i]]=[s[i],s[choice]];choice=-1;S.flow33=s.join('');sfx('coin')}
 }else if(state==='reward'){
  if(i===3)credits+=25;else if(options[i])mods.push(options[i]);else return;
  if(room==='fair')player.hp=Math.min(100,player.hp+42);
  nextRoute()
 }else if(state==='route'&&i<=1){
  if(room==='study')enter(i?'print':'canteen');
  else if(i)enter('fair');else change('shop')
 }else if(state==='law'){
  law=['rest','rush','ghost'][i];nextRoute()
 }else if(state==='shop'){
  if(bought.has(i)||i===2&&has('fuse'))return;
  if(i===0&&player.hp===100)return note('生命已满');
  let cost=[24,45,68][i];if(credits<cost)return note('余额不足');
  bought.add(i);credits-=cost;sfx('coin');
  if(i===0)player.hp=Math.min(100,player.hp+40);
  if(i===1)tweaks++;if(i===2)mods.push('fuse')
 }
}
function interact(){
 if(items.some(i=>dist(player,i)<100&&!i.cd))action();
 else change('bind')
}
window.addEventListener('keydown',e=>{
 unlock();let k=e.code;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab'].includes(k))e.preventDefault();
 if(e.repeat)return;
 keys.add(k);
 if(k==='KeyM'){muted=!muted;save('mute',muted);return}
 if(k==='KeyF'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});return}
 if(k==='Escape'||k==='KeyP')return pause();
 if(/^Digit[1-5]$/.test(k))return select(+k.slice(-1)-1);
 if(state==='menu'&&k==='Enter'){practice=false;change('equip');return}
 if(state==='equip'){if(k==='Enter')begin();if(k==='ArrowLeft'||k==='ArrowRight')menuGun=(menuGun+(k==='ArrowRight'?1:4))%5;return}
 if(state==='bind'&&k==='KeyE')return pause();
 if(state==='shop'&&k==='Enter')return enter('board');
 if(state==='end'&&(k==='KeyR'||k==='Enter'))return retry();
 if(state!=='playing')return;
 if(k==='Tab'&&room==='study'&&!door&&entered<=0){change('atlas');return}
 if(k==='KeyX')aimLock=aimLock?null:player.aimTarget;
 if(k==='KeyE')interact();if(k==='KeyQ')action();
 if(k==='Space'||k==='ShiftLeft')dodgeBuffer=.14;
 if(k==='KeyJ')attackBuffer=.14
});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Tab'&&state==='atlas')change('playing')});
function point(e){
 let r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height}
}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 unlock();canvas.setPointerCapture(e.pointerId);
 const p=point(e);touch=e.pointerType==='touch';
 if(state==='atlas'){const q=mapPoint(p);change('playing');crease(q.x,q.y);return}
 for(const b of buttons)if(p.x>=b.x&&p.y>=b.y&&p.x<b.x+b.w&&p.y<b.y+b.h){if(sceneTime>.13||state==='menu'||state==='equip')b.fn();return}
 if(state!=='playing')return;
 if(touch){
  mouse.active=false;
  if(finger.size){crease(p.x+cam.x,p.y+cam.y);return}
  if(p.x<610){Object.assign(stick,{id:e.pointerId,ox:p.x,oy:p.y});return}
  if(p.y>520&&p.x<1080)dodgeBuffer=.15;
  else if(p.y<490&&p.x>1020)interact();
  else{finger.add(e.pointerId);attackBuffer=.12}
 }else{
  Object.assign(mouse,p,{active:true});
  if(e.button===2){
   let pt={x:p.x+cam.x,y:p.y+cam.y};
   crease(pt.x,pt.y);return
  }
  mouse.down=true;attackBuffer=.13
 }
};
canvas.onpointermove=e=>{
 const p=point(e);pointer=p;
 if(stick.id===e.pointerId){let x=p.x-stick.ox,y=p.y-stick.oy,n=Math.max(43,Math.hypot(x,y));stick.x=x/n;stick.y=y/n}
 if(e.pointerType==='mouse')Object.assign(mouse,p,{active:true})
};
canvas.onpointerup=canvas.onpointercancel=e=>{
 if(stick.id===e.pointerId){stick.id=null;stick.x=stick.y=0}
 finger.delete(e.pointerId);if(e.button===0)mouse.down=false
};
function touchUI(){
 c.save();c.globalAlpha=.66;const x=stick.id===null?132:stick.ox,y=stick.id===null?572:stick.oy;
 oval(x,y,57,57,black,paper);oval(x+stick.x*44,y+stick.y*44,19,19,mint,black);
 for(let [x,y,s] of [[1004,607,'闪'],[1168,586,'攻'],[1168,441,'E']]){oval(x,y,49,49,black,paper);text(s,x,y,29,paper)}
 c.restore()
}
function resize(){canvas.width=Math.round(1280*Math.max(1,Math.min(2,devicePixelRatio*canvas.clientWidth/1280)));canvas.height=Math.round(canvas.width*9/16);render()}
function blurGame(){clearInput();if((state==='playing'||state==='atlas')&&door<=0)change('pause');then=0;buffer=0}
addEventListener('blur',blurGame);document.addEventListener('visibilitychange',()=>{if(document.hidden)blurGame()});
function advance(s){
 buffer+=s;while(buffer+1e-9>=1/120){step(1/120);buffer-=1/120}
 if(state==='shop')toastT-=s;music();render()
}
window.advanceTime=ms=>advance(ms*.001);
window.render_game_to_text=()=>JSON.stringify({state,room,clock,seed,practice,weapon:form?.id,order:S.flow33,mods,law,stage,kills,credits,options,route,won,fold,foldCD,passage,coords:'world pixels +x right +y down, subtract cam for screen',cam,player:player&&{x:player.x,y:player.y,hp:player.hp,dash:player.dashCd,inv:player.invuln,aim:player.aim,charge},walls,items,enemies:enemies.map(e=>({x:e.x,y:e.y,type:e.type,hp:e.hp,skill:e.skill,phase:e.phase,act:e.act})),zones,shots:projectiles.length,bullets:eprojectiles.length});
function frame(t){
 const dt=then?(t-then)/1000:0;then=t;
 if(state==='playing'&&dt>0){frameDt.push(dt*1000);if(frameDt.length>7200)frameDt.shift()}
 advance(Math.min(.08,dt));requestAnimationFrame(frame)
}
muted=read('mute',false);addEventListener('resize',resize);resize();document.fonts.load('36px Brush').then(()=>{coverArt=null;if(room)paintRoom();render()});
if(!location.search.includes('manual'))requestAnimationFrame(frame);
