'use strict';
let buttons=[],pointer={x:-5,y:-5},practice=false,choice=0,startArt;
function region(x,y,w,h,fn){const m=c.getTransform(),s=1280/canvas.width,u=m.transformPoint({x:x+w/2,y:y+h/2});x=u.x*s-w/2;y=u.y*s-h/2;buttons.push({x,y,w,h,fn});return pointer.x>=x&&pointer.x<x+w&&pointer.y>=y&&pointer.y<y+h}
function ticket(x,y,w,h,bg,edge=black){
 box(x+4,y+6,w,h,'#170f1675');box(x,y,w,h,bg,edge,3);box(x+5,y+5,w-10,h-10,null,edge,1)
}
function button(x,y,w,h,label,fn,hot=false){
 const over=region(x,y,w,h,fn);if(over)y-=3;
 ticket(x,y,w,h,over?gold:hot?red:paper,black);
 text(label,x+w/2,y+h*.52,Math.min(25,h*.5),hot&&!over?paper:ink,'center',true)
}
function panorama(){
 const r=randomInk(1909);
 coverArt=layer(1280,720,()=>{
  box(0,0,1280,720,grad(0,0,650,'#172c32','#d48d58'));
  oval(943,291,243,243,'#fbd987');oval(943,291,228,228,null,'#b8673a',2);
  for(let y=104;y<492;y+=30)line([735+r()*80,y,1226,y],'#71342623',1.4);
  for(let j=0;j<2;j++)for(let i=0;i<34;i++){
   let x=i*45-42,h=95+r()*205;
   at(x,598+44*j,()=>{
    box(0,-h,60,h,j?'#2b3837':'#766152',black,2);
    box(9,-h-9,27,9,ink);line([12,-h,12,-h-39],ink,2);
    for(let k=0;k<4;k++)for(let l=0;l<h-23;l+=18)box(k*13+5,-h+9+l,7,11,r()>.81?'#edae57':'#161e25')
   })
  }
  for(let j=0;j<28;j++)at(514+r()*740,80+r()*227,()=>{
   path('M-16 -5Q-7 -7 0 1Q4 -6 16 -7Q7 -5 1 5Z',black,black,1)
  },r()-.55,r()*.75+.24);
  for(let j=0;j<3;j++)at(558,13+20*j,()=>path('M0 0Q380 230 740 9',null,ink,2));
  at(1172,0,()=>{line([0,3,0,520],black,12);line([-59,48,59,48],black,9);for(let x of [-48,-24,24,48])line([x,49,x,30],black,5)});
  path('M0 0H734L695 73 712 96 635 180 643 226 601 239 557 409 577 457 529 610 617 720H0Z','#18292a',black,6);
  for(let i=0;i<72;i++){let y=r()*720,x=733-y*.32;line([x-45,y,x+12,y-45],i%4?'#142525':'#49615a',r()*3)}
  path('M0 624L389 622 604 582 815 550 949 551 1280 484V720H0Z','#152525',black,5);
  line([0,655,697,595,1280,501],gold,2);
  for(let j=0;j<4;j++)line([605+j*176,587-j*25,510+j*179,730],'#866540',3);
  for(let j=0;j<75;j++){let x=r()*1280,y=600+r()*110;line([x,y,x+13,y-8],'#c2975633',2)}
  specks(1280,720,42000);
  box(22,22,1236,676,null,'#e2b3769c',2);box(28,28,1224,664,null,'#efc58969',1);
 },1.35)
}
function menu(){
 if(!coverArt)panorama();
 c.drawImage(coverArt,0,0,1280,720);
 const t=sceneTime;
 at(949,402,()=>lord(true,t*2,.25+Math.sin(t*1.3)*.18,true),-.07,2.54);
 for(let j=0;j<11;j++){let x=562+((j*59+t*(19+j))%704),y=71+(j*73)%559+Math.sin(t+j)*26;printSheet(x,y,t*.48+j*3,18+j*2.5)}
 const saveP=player,saveF=form;
 form=guns[menuGun];player={x:0,y:0,r:17,aim:-.18,face:1,walkT:0,vx:0,vy:0,swingT:0};
 at(771,555,()=>drawHero33(t*1000),0,2.43);player=saveP;form=saveF;
 text('午 夜 裁 决    /    无 量 教 育 集 团',84,86,18,gold,'left');
 at(77,225,()=>{
  text('前途无量',5,6,124,'#080f11','left',true);text('前途无量',0,0,124,paper,'left',true);
  path('M1 69L451 58 410 64 486 63 22 74Z',gold,null)
 },-.058);
 seal(604,185,'录',34,red,.16);
 text('提前批',85,335,50,gold,'left',true);
 text('高考还没放榜，公司已经上市了。',87,397,22,paper,'left');
 const saved=read('door');
 button(88,462,350,67,'选 择 武 器   ↵',()=>{practice=false;change('equip')},true);
 button(88,548,168,53,'首领试炼',()=>{practice=true;change('equip')});
 button(270,548,168,53,saved?'继续上局':'操作手册',()=>{if(saved){practice=false;start(saved.gun,false,saved)}else change('help')});
 text('校园篇    /    01      ·      '+(muted?'M 开启声音':'M 静音')+'      F 全屏',87,651,16,'#d1b888','left');
 text('「签了这份三方，明天你就能毕业。」',944,646,26,paper,'center',true,ink)
}
function header(title,sub){
 box(0,0,1280,720,'#10171cba');text(title,640,110,58,paper,'center',true,black);text(sub,640,175,20,gold)
}
function equipment(){
 header(practice?'首领试炼 · 董事长':'领用登记','1 – 5 选武器  /  回车确认      WASD 移动   ·   左键或 J 攻击   ·   空格闪避');
 guns.forEach((g,i)=>{
  let x=58+i*235,sel=i===menuGun;
  const hover=region(x,223,218,263,()=>{menuGun=i;sfx('page')});
  at(x+109,sel?336:355,()=>{
   ticket(-106,-129,212,263,sel?gold:hover?'#fff9dc':'#dfceab');
   text('0'+(i+1),-78,-96,19,ink,'left');oval(0,-18,65,65,sel?'#9b452a':'#38544d',ink,3);
   at(-40,15,()=>paintWeapon32(g.id,0,true),-.63,2.05);
   text(g.name,0,90,33,ink,'center',true)
  },sel?-.028:.012)
 });
 text(guns[menuGun].verb,640,531,30,paper,'center',true);
 text(guns[menuGun].hint,640,573,20,paper);
 button(74,619,157,51,'返回',()=>change('menu'));button(491,612,298,64,practice?'进入股东大会':'开 始 放 榜 夜',begin,true);
 button(1028,619,180,51,'操作手册',()=>change('help'))
}
function hud(){
 if(room==='study'){fallingLeaves();schoolMap()}
 box(0,0,1280,79,grad(0,0,79,'#0f1b1e','#192725eb'));line([0,78,1280,78],'#d69e54',3);
 seal(47,39,'学',24);
 text(form.name,87,23,22,paper,'left',true);
 text(player.hp+' / 100',362,23,17,paper,'right');
 box(87,41,275,13,black);box(88,42,273*player.hp/100,11,player.hp<30?'#ff663e':'#e05d43');
 box(87,60,275,6,black);box(88,61,273*clamp01(1-player.dashCd/.74),4,mint);
 text(lessons[room][0],640,27,29,paper,'center',true);
 text(boss?(room==='board'?'无量董事长':'教导主任')+'  ·  '+['Ⅰ','Ⅱ','Ⅲ'][boss.phase-1]:room==='study'?(passage||night.stops[2-spawns.length]).name:'第 '+stage+' 站   /   '+(3-spawns.length)+' · 3',640,58,16,gold);
 text('¥ '+credits,880,38,23,gold);text(fold?'折页 '+fold.ttl.toFixed(1):foldCD?'折 '+foldCD.toFixed(1):'右键 · 折页',450,39,16,foldCD&&!fold?paper:mint);
 if(!door&&region(948,6,227,64,()=>change('bind')))box(944,6,226,64,'#ffffff1a');
 text('E  换序',976,38,15,paper);
 S.flow33.split('').forEach((k,i)=>seal(1045+48*i,39,chain33.seals[k][0],18,chain33.seals[k][2],0));
 region(1196,0,84,78,pause);box(1227,27,6,23,paper);box(1239,27,6,23,paper);
 if(boss&&boss.hp>0){
  box(357,86,566,16,black,paper,1.5);box(360,89,560*boss.hp/boss.maxHp,10,'#ec5742');
  let phases=room==='exam'?2:3;for(let i=1;i<phases;i++)box(359+560*i/phases,87,3,14,black);
  if(boss.shift>0){
   box(0,290,1280,121,'#151219df');text(room==='exam'?'没收课间':boss.phase===2?'Ⅱ   恶 意 收 购':'Ⅲ   资 本 的 力 量',640,334,47,gold,'center',true);
   text(room==='exam'?'这道题我讲过八百遍了。':boss.phase===2?'这块地，连同你站的地方，我全要。':'即日起，取消一切庇护。',640,386,19,paper)
  }
 }
 if(boss?.hp>0&&!(boss.shift>0)){
  if(entered<=0){
   const label=boss.act==='rest'?(boss.broken?'破防 · 重创':'破绽 · 反打'):boss.act==='wind'?boss.skill:'格挡';
   box(944,101,134,33,'#131821e0');text(label,1011,119,19,boss.act==='rest'?mint:paper,'center',true,black)
  }
 }
 if(toastT>0&&entered<=0&&!(boss?.shift>0)){
  const y=player.y-cam.y>596?137:665;box(376,y-21,528,40,'#172123eb');text(toast,640,y,19,paper)
 }
 if(player.hurtT>0){c.globalAlpha=player.hurtT*2;box(3,3,1274,714,null,red,16);c.globalAlpha=1}
 if(entered>0){
  box(0,0,1280,720,'#0a171a48');
  at(640,335,()=>{
   box(-660,-63,1320,130,'#12191af0');line([-658,-59,658,-59],gold);
   text(boss?(room==='exam'?'教 导 主 任':'无量教育 · 董事长'):lessons[room][0],0,-11,53,paper,'center',true);text(lessons[room][1],0,39,20,gold)
  },-.028);
 }
 if(door>0)text(room==='board'?'董 事 会 解 散':'下 课',640,340,82,gold,'center',true,black);
 if(touch)touchUI()
}
function cards(labels,fn){
 const n=labels.length,wide=n===2?404:336,x0=(1280-n*(wide+24)+24)/2;
 labels.forEach(([title,desc,tag],i)=>{
  let x=x0+i*(wide+24),h=region(x,238,wide,266,()=>fn(i));
  at(x,238-(h?9:0),()=>{
   ticket(0,0,wide,266,h?'#fff4ce':'#ecd6a5');
   seal(42,44,''+(i+1),21);text(tag,wide-22,44,18,green,'right');
   text(title,wide/2,112,37,ink,'center',true);line([24,155,wide-24,155],'#946737',1.6);
   const s=desc.match(/.{1,15}/gu)||[];s.forEach((l,j)=>text(l,wide/2,190+26*j,18,ink))
  })
 })
}
function panel(){
 if(state==='reward'){
  header('选修课 · 三选一','带走一个新机制，已选课程在暂停页查看');
  cards(options.map(k=>[...electives[k],'课程 '+(mods.length+1)]),select);
  button(483,580,314,53,'放弃修读   ·   领取 ¥ 25',()=>select(3))
 }else if(state==='route'){
  header('下一站',room==='study'?'放榜夜  ──  分岔路  ──  年级大会':'年级大会  ──  分岔路  ──  股东大会');
  cards(room==='study'?[['二号食堂','推动餐车冲破队伍，近身敌群多。','左路 · 突围'],['文印室','双向喷纸清场，借书架挡住投弹手。','右路 · 交火']]:[['小卖部','买药或改造武器，直接前往终试。','保守 · 休息'],['秋招现场','再战一场，赢取额外选修课与急救。','冒险 · 加试']],select)
 }else if(state==='law'){
  header('立法 · 校规修订','选一条，效力持续到终试结束。');
  cards([['禁止内卷','停手满半秒回复生命，出手后闪避恢复变慢。','休养'],['提前毕业','出手后重复攻击，敌人行动和首领连招加快。','抢攻'],['带薪摸鱼','闪避留下替身，但每次闪避距离缩短。','诱敌']],select)
 }else if(state==='shop'){
  header('校内小卖部','余额  ¥ '+credits+'     /     每项限购一次');
  cards([['烤肠','恢复 40 点生命。',bought.has(0)?'已售出':'¥ 24'],['金属包边','擦着攻击闪避时震出一道反击波。',bought.has(1)?'已售出':'¥ 45'],['错题集','敌人倒下时引爆，能触发连锁。',has('fuse')?'已拥有':'¥ 68']],select);
  button(480,567,320,59,'前往股东大会',()=>enter('board'),true);if(toastT>0)text(toast,640,664,18,gold)
 }else if(state==='bind'){
  header('业务流程 · 盖章顺序','命中蓄满六格后自动执行。选中两枚印章即可交换，E 返回。');
  cards(S.flow33.split('').map((k,i)=>[chain33.seals[k][1],chain33.seals[k][3],i===choice?'已选中':'第 '+(i+1)+' 步']),select);
  text(chain33.tips[S.flow33],640,549,23,gold);button(496,599,288,56,'继续战斗',pause,true)
 }else if(state==='pause'||state==='help'){
  header(state==='pause'?'课间休息':'新生须知',state==='pause'?'已修  ·  '+(mods.map(k=>electives[k][0]).join(' / ')||'暂无')+'     '+({rush:'提前毕业',rest:'禁止内卷',ghost:'带薪摸鱼'}[law]||''):'每个房间都能续玩，首领试炼不影响进度。');
  ['WASD 移动    鼠标左键出手    按住 J 辅助瞄准    X 锁定目标','空格闪避    靠近物件按 Q 或 E 互动    E 调整盖章顺序','右键折叠两地，刀和敌我弹道穿过折口。在折口闪避可穿行。','M 静音   F 全屏   Esc 暂停   触屏左侧移动，右侧出手和闪避'].forEach((s,i)=>text(s,640,255+i*57,21,paper));
  button(500,519,280,58,state==='pause'?'返回战斗':'返回选武器',pause,true);
  button(510,604,260,48,'回到首页',()=>change('menu'))
 }else if(state==='end'){
  let t=easeOutCubic(sceneTime*2.4);
  at(640,360-600*(1-t),()=>{
   ticket(-358,-275,716,545,'#efddb6');text('无 量 教 育 集 团    /    学 籍 档 案',0,-222,19,ink);
   text(won?'录用通知书':'退学调查报告',0,-141,61,ink,'center',true);
   line([-280,-90,280,-90],ink,3);
   text(won?'恭喜毕业。试用期至退休。':'直接原因  ·  '+ending,0,-43,25,ink);
   text(route.map(k=>lessons[k][0]).join('  ›  '),0,7,17,ink);
   text(form.name+'   /   '+kills+' 击破   /   ¥ '+credits,0,55,20,green);
   if(sceneTime>.54){at(236,75,()=>seal(0,0,won?'聘':'退',57),0,1+2*(1-easeOutCubic((sceneTime-.54)*6)))}
   button(-264,156,240,63,'同种重开  R',retry,true);button(14,156,240,63,'回到档案室',()=>change('menu'))
  },-.024)
 }
}
function render(){
 buttons=[];const s=canvas.width/1280;c.setTransform(s,0,0,s,0,0);c.lineCap=c.lineJoin='round';c.globalAlpha=1;
 box(0,0,1280,720,black);
 if(state==='atlas'){paperMap();return}
 if(state==='menu')menu();
 else{
  if(!room||state==='equip'||state==='help'){if(!coverArt)panorama();c.drawImage(coverArt,0,0,1280,720)}
  else renderBattle();
  if(state==='playing')hud();else if(state==='equip')equipment();else panel()
 }
 if(state==='wipe'||wind>0&&state==='playing'){
  let f=state==='wipe'?easeOutCubic(sceneTime/.36):wind/.38;
  for(let i=0;i<10;i++)box(0,i*72,1280*clamp01(f*1.28-.031*i),74,i%2?'#efe2b6':'#e5cca0',ink,1);
  if(f>.85)seal(640,360,'阅',55)
 }
}
