import { T } from './i18n';
import { initRoom } from './room';
import { trackGameEvent } from './main-upgrade';
import { buildSessionDeck, THEMES, freeCards, DEFAULT_LEN, levelSet, setSel } from './deck-builder';
import { mountLevelChecks } from './level-range';
import { initTelegram, isTelegram, startRoomCode, wantsResume, loadSession, saveSession, clearSession, validSession, shareWithFriends } from './telegram';
let startedEl=null;
export function initApp(opts){
var homeEl=typeof document!=='undefined'?document.querySelector('#v-home'):null;
if(!homeEl||startedEl===homeEl)return;
startedEl=homeEl;
'use strict';
var BRAND={ru:'YesYes',en:'YesYes'}; // <- change the name here (header wordmark is split into two 'Yes' in index.html)
var D=opts.deck, CARDS=freeCards(D.cards), /* Stage 1: classic cards of Нежно / Тепло / Смело; Горячо is saved for the paid Stage 3 pack, valentine / ldr packs are inactive */ TAGS=D.survey_tags.filter(function(x){return x.level==='nezhno'});
var LANG=opts.lang;
var PACK='all';
var PACKS=[
  {id:'all',ru:'Все колоды',en:'All Packs',i:'✨'},
  {id:'classic',ru:'Классика',en:'Classic',i:'🔥'},
  {id:'valentine',ru:'14 февраля',en:'Valentine\'s',i:'💘'},
  {id:'ldr',ru:'На расстоянии',en:'Long Distance',i:'🌙'}
];
function packCards(){return PACK==='all'?CARDS:CARDS.filter(function(c){return (c.pack||'classic')===PACK});}
function packCount(id){return id==='all'?CARDS.length:CARDS.filter(function(c){return (c.pack||'classic')===id}).length;}
function renderPackPickers(){
  var en=LANG==='en';
  $$('[data-packpick]').forEach(function(el){
    el.innerHTML='<span class="lenlab">'+(en?'Card pack':'Колода')+'</span><div class="packrow">'+PACKS.map(function(p){
      return '<button class="chip packchip'+(p.id===PACK?' on':'')+'" data-pack="'+p.id+'">'+p.i+' '+(en?p.en:p.ru)+' <span class="pnum">'+packCount(p.id)+'</span></button>';
    }).join('')+'</div>';
    [].slice.call(el.querySelectorAll('[data-pack]')).forEach(function(b){
      b.onclick=function(){
        PACK=b.dataset.pack;
        renderPackPickers();
        renderHomeLevels();
        renderLevels();
      };
    });
  });
}
var CAT={'разговор':{en:'Talk',i:'💬'},'прикосновение':{en:'Touch',i:'🤲'},'игра':{en:'Game',i:'🎲'},'флирт':{en:'Flirt',i:'😉'},'воспоминание':{en:'Memory',i:'🌙'},'поцелуи':{en:'Kisses',i:'💋'},'массаж':{en:'Massage',i:'💆'},'шёпот':{en:'Whisper',i:'🤫'},'ощущения':{en:'Sensations',i:'🪶'},'танец':{en:'Dance',i:'💃'},'ролевая':{en:'Role play',i:'🎭'},'приказы':{en:'Orders',i:'🗝️'},'фантазия':{en:'Fantasy',i:'💭'},'места':{en:'Places',i:'🏠'},'фото':{en:'Photo',i:'📷'},'опыт':{en:'New',i:'✨'}};
var LV=[{id:'nezhno',ru:'Нежно',en:'Gentle',i:'🌸',acc:'#e8a99a',pr:'Комплименты, объятия, разговоры о вас.',pe:'Compliments, hugs, talks about the two of you.',free:1},
{id:'teplo',ru:'Тепло',en:'Warm',i:'🔥',acc:'#ff9a6c',pr:'Поцелуи, массаж, флирт.',pe:'Kisses, massage, flirting.'},
{id:'smelo',ru:'Смело',en:'Bold',i:'🖤',acc:'#d4af37',pr:'Фантазии, только при взаимном «хочу».',pe:'Fantasies, only when both say "want".'}];
var LVI={};LV.forEach(function(l,i){l.n=i;LVI[l.id]=l});
var WHO={'оба':{en:'both'},'один':{en:'one'}};
var LVX={nezhno:{dr:'Внимание, слова и объятия. Идеально для начала вечера или если вы давно не играли.',de:'Attention, words and hugs. Perfect to open the evening or if you haven\'t played in a while.'},
teplo:{dr:'Больше близости: поцелуи, шёпот, массаж и лёгкий флирт с таймером.',de:'More closeness: kisses, whispers, massage and light flirting with a timer.'},
smelo:{dr:'Фантазии, новые места и смелый опыт. Карточки появятся, только если оба ответили «хочу».',de:'Fantasies, new places and bold experiences. Cards appear only if you both said "want".'}};
var RU_LABELS={want:'Да',maybe:'Может быть',no:'Нет',all:'Все'};
var EN_LABELS={want:'Yes',maybe:'Maybe',no:'No',all:'All'};
var $=function(s){return document.querySelector(s)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
var ruText={};
$$('[data-i]').forEach(function(e){ruText[e.dataset.i]=e.textContent});
$$('[data-ph]').forEach(function(e){ruText['ph_'+e.dataset.ph]=e.placeholder});
function t(k){return LANG==='en'&&T.en[k]?T.en[k]:ruText[k]}
function txt(c){return LANG==='en'?c.text_en:c.text_ru}
function catName(c){return LANG==='en'?CAT[c].en:c}
function whoName(w){return LANG==='en'?WHO[w].en:w}
function lab(k){return (LANG==='en'?EN_LABELS:RU_LABELS)[k]}

function applyLang(){
  document.documentElement.lang=LANG;
  $$('[data-i]').forEach(function(e){e.textContent=t(e.dataset.i)});
  $$('[data-ph]').forEach(function(e){e.placeholder=LANG==='en'?T.en[e.dataset.ph]:ruText['ph_'+e.dataset.ph]});
  $('#brand2').textContent=BRAND[LANG];if(BRAND[LANG]!=='YesYes')$('#brand').textContent=BRAND[LANG];
  document.title=BRAND[LANG]+(LANG==='en'?' - say yes to each other. A couples game 18+':' - скажите «да» друг другу. Игра для пар 18+');
  renderStatic();renderLevels();renderSurvey();
  if(game.list.length&&$('#v-game').classList.contains('active'))renderCard(true);
  if($('#v-end').classList.contains('active'))renderEnd();if($('#v-fallback').classList.contains('active'))renderFallback();
}
$('#v-levels h2'); // noop

/* views */
function go(v){
  if(RM.active&&RM.leaveGuard&&RM.leaveGuard(v))return;
  if(v!=='game'&&v!=='end'&&bgTimers.length)bgClear();
  $$('.view').forEach(function(e){e.classList.remove('active')});
  $('#v-'+v).classList.add('active');window.scrollTo(0,0);
  var nextHash='#'+v;
  if(v==='room'){
    var iq=new URLSearchParams(location.search), ic=iq.get('room')||iq.get('join')||'';
    var ih=location.hash;
    // keep the invite target (#join=CODE) while the guest has not joined yet
    if(ic&&!document.body.classList.contains('inroom')&&(ih.indexOf('#join=')===0||ih==='#room'||ih===''))nextHash='#join='+encodeURIComponent(ic.toUpperCase());
  }
  var nextUrl=(v==='room'?location.search:'')+nextHash;
  if(location.pathname+location.search+location.hash!==location.pathname+nextUrl)history.replaceState(null,'',nextUrl);
  if(v==='survey')trackGameEvent('survey_started','1-phone survey',{pack:PACK});
  if(v==='game'&&!game.list.length)startGame();
  if(v==='levels'){ensureLevelsPackBar();renderPackPickers();}
  if(v==='room'&&RM.onShow)RM.onShow();
}
document.addEventListener('click',function(e){var g=e.target.closest('[data-go]');if(g){e.preventDefault();go(g.dataset.go==='gallery'?'home':g.dataset.go);return}
  var a=e.target.closest('a[href="#modes"]');if(a){e.preventDefault();if(!$('#v-home').classList.contains('active'))go('home');$('#modes').scrollIntoView({behavior:'smooth'})}});
/* mobile stacked-deck carousel */
(function(){var el=$('#examples'),mq=matchMedia('(max-width:760px)'),raf;
  function fx(){var cs=el.children,best=0,bd=1e9,mid=el.scrollLeft+el.clientWidth/2;
    for(var i=0;i<cs.length;i++){var c=cs[i];
      if(!mq.matches){c.style.transform=c.style.zIndex=c.style.filter='';continue}
      var d=(c.offsetLeft+c.offsetWidth/2-mid)/c.offsetWidth,a=Math.min(Math.abs(d),2);
      if(Math.abs(d)<bd){bd=Math.abs(d);best=i}
      c.style.transform='translateY('+(a*18)+'px) rotate('+(Math.max(-2,Math.min(2,d))*5)+'deg) scale('+(1-a*.09)+')';
      c.style.zIndex=String(100-Math.round(a*10));c.style.filter=a>.05?'brightness('+(1-a*.25)+')':''}
    $$('#exDots button').forEach(function(b,i){b.classList.toggle('on',i===best)})}
  window.deckFx=fx;
  el.addEventListener('scroll',function(){cancelAnimationFrame(raf);raf=requestAnimationFrame(fx)},{passive:true});
  window.addEventListener('resize',fx);fx()})();
window.addEventListener('scroll',function(){document.body.classList.toggle('scrolled',scrollY>10)},{passive:true});

/* age gate */
var gate=$('#gate');
if(localStorage.getItem('adult')!=='1'){gate.hidden=false}
$('#gateYes').onclick=function(){localStorage.setItem('adult','1');gate.hidden=true};

/* static cards: home examples, 3 curated cards per level with level tabs */
var EX_PICK={nezhno:['n-001','n-033','n-044'],teplo:['t-007','t-034','t-013'],smelo:['s-023','s-050','s-080']};
var exLevel='nezhno';
function mini(c){return '<article class="mini"><span class="cat">'+catName(c.category)+'</span><p>'+txt(c)+'</p></article>'}
function pcard(c,i){var lv=LVI[c.level];
  return '<article class="pcard ex" style="--acc:'+lv.acc+';--r:'+((i-1)*2.2)+'deg"><div class="pc-head"><span class="pc-cat">'+catName(c.category)+'</span><span class="pc-ico">'+CAT[c.category].i+'</span></div><p class="pc-txt">'+txt(c)+'</p><div class="pc-foot"><span>'+lv.i+' '+(LANG==='en'?lv.en:lv.ru)+'</span><span>'+(LANG==='en'?'for ':'')+whoName(c.who)+(c.timer_sec?' · ⏱ '+fmt(c.timer_sec):'')+'</span></div></article>'}
function renderStatic(){
  var tabsEl=$('#exTabs');
  if(tabsEl){
    tabsEl.innerHTML=LV.map(function(l){return '<button type="button" class="extab'+(l.id===exLevel?' on':'')+'" role="tab" aria-selected="'+(l.id===exLevel)+'" data-ex="'+l.id+'" style="--acc:'+l.acc+'">'+l.i+' '+(LANG==='en'?l.en:l.ru)+'</button>'}).join('');
    $$('#exTabs .extab').forEach(function(b){b.onclick=function(){exLevel=b.dataset.ex;renderStatic()}});
  }
  var pick=(EX_PICK[exLevel]||[]).map(function(id){return CARDS.filter(function(c){return c.id===id})[0]}).filter(Boolean);
  $('#examples').innerHTML=pick.map(pcard).join('');
  $('#exDots').innerHTML=pick.map(function(_,i){return '<button data-d="'+i+'"'+(i===0?' class="on"':'')+' tabindex="-1"></button>'}).join('');
  $$('#exDots button').forEach(function(b){b.onclick=function(){var el=$('#examples'),c=el.children[+b.dataset.d];el.scrollTo({left:c.offsetLeft-(el.clientWidth-c.offsetWidth)/2,behavior:'smooth'})}});
  if(window.deckFx)requestAnimationFrame(window.deckFx);
  renderHomeLevels();
}

function renderHomeLevels(){
  var en=LANG==='en';
  $('#homeLevels').innerHTML=LV.map(function(l){
    var cards=packCards().filter(function(c){return c.level===l.id}),cats={};cards.forEach(function(c){cats[c.category]=1});
    var nCards=packCards().filter(function(c){return c.level===l.id}).length;var badge='<span class="tag free">'+nCards+(en?' cards':' карт.')+'</span>';
    var chips=Object.keys(cats).slice(0,5).map(function(c){return '<span class="hl-chip">'+CAT[c].i+' '+catName(c)+'</span>'}).join('');
    var heat='<span class="heat">'+[0,1,2].map(function(k){return '<i'+(k<=l.n?' class="on"':'')+'></i>'}).join('')+'</span>';
    var btn='<button class="btn primary" data-b="single" data-l="'+l.n+'">'+(en?'Choose "'+l.en+'"':'Выбрать «'+l.ru+'»')+'</button>';
    return '<article class="hl" data-level="'+l.id+'" style="--acc:'+l.acc+'"><div class="hl-top"><span class="hl-ico">'+l.i+'</span>'+badge+'</div><h3>'+(en?l.en:l.ru)+'</h3><div class="hl-meta">'+heat+'<span>'+cards.length+(en?' cards':' карточек')+'</span></div><p>'+(en?LVX[l.id].de:LVX[l.id].dr)+'</p><div class="hl-chips">'+chips+'</div>'+btn+'</article>'}).join('');
  $$('#homeLevels [data-b]').forEach(function(b){b.onclick=function(e){e.stopPropagation();chooseLevelFromHome(+b.dataset.l)}});
  $$('#homeLevels .hl').forEach(function(card){card.onclick=function(){var l=LVI[card.dataset.level];if(l)chooseLevelFromHome(l.n)}});
}
/* game */
var RM={active:false}; // two-phone room hooks (lib/room.js)
var game={fixed:null,warm:{},tag:{},list:[],i:0,liked:{},turn:0,timer:null,sel:{mode:'ceiling',lvl:0},total:20,drop:0,streak:0,used:{}};
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=a[i];a[i]=a[j];a[j]=x}return a}
/* planned level for position p (0..11): first 4 gentle, then rises to the ceiling; single = fixed level */
function planned(p){
  var set=levelSet(game.sel),m=set.length;if(m===1)return set[0];
  var n=game.total,span=m-1,w=Math.round(n/3);if(p<w)return set[0];return set[Math.min(span,Math.ceil((p-w+1)*span/(n-w)))];
}
function targetLevel(p){return Math.max(0,planned(p)-game.drop)}
function pickCard(p){
  if(game.fixed)return game.fixed[p];
  var want=targetLevel(p),order=[want],k;
  for(k=1;k<LV.length;k++){if(want-k>=0)order.push(want-k);if(want+k<LV.length)order.push(want+k)}
  for(var o=0;o<order.length;o++){
    var activePool=packCards();var pool=activePool.filter(function(c){return c.level===LV[order[o]].id&&!game.used[c.id]});if(!pool.length)pool=CARDS.filter(function(c){return c.level===LV[order[o]].id&&!game.used[c.id]});
    if(pool.length){var c=pool[Math.floor(Math.random()*pool.length)];game.used[c.id]=1;return c}
  }
}
function startGame(){
  bgClear();
  game.list=[];game.i=0;game.liked={};game.turn=0;game.drop=0;game.streak=0;game.used={};
  game.list.push(pickCard(0));
  renderCard(false);
}
/* home level card: open the setup screen with only this level checked */
function chooseLevelFromHome(n){CEIL=setSel([n]);go('levels');renderLevels();window.scrollTo(0,0)}
function beginSel(sel){begin('range',0,setSel(levelSet(sel)))}
function begin(mode,lvl,range){bgClear();var set=range?levelSet(range):levelSet({mode:mode,lvl:lvl});game.sel=setSel(set);CEIL=game.sel;var d=buildSessionDeck({cards:CARDS,len:LEN,sel:game.sel,answers:null});game.fixed=d.cards;game.warm={};game.tag={};game.note='';game.total=d.cards.length;game.list=[];trackGameEvent('game_started','Quick start '+LEN,{len:LEN,level:set.map(function(i){return LV[i].id}).join('+'),mode:set.length===1?'single':'set'});go('game')}
function beginDeck(cards,warm,tag,note){if(!(RM.active&&bgTimers.length&&game.fixed&&game.fixed.length===cards.length&&game.fixed.every(function(x,j){return x&&cards[j]&&x.id===cards[j].id})))bgClear();game.fixed=cards;game.warm=warm||{};game.tag=tag||{};game.note=note||'';game.total=cards.length;game.list=[];go('game')}
if($('#shareEndBtn'))$('#shareEndBtn').onclick=function(){try{trackGameEvent('share_end_click','Share with friends from end screen',{mode:RM.active?'duo':'solo',stopped:!!game.stopped})}catch(e){}shareWithFriends()};
$('#again').onclick=function(){bgClear();if(RM.active){RM.act('again');return}game.list=[];go(game.fixed?'game':'game')};
function names(){if(RM.active)return RM.names();return [$('#n1').value.trim()||(LANG==='en'?'Partner 1':'Девушка'),$('#n2').value.trim()||(LANG==='en'?'Partner 2':'Парень')]}
function hasNames(){return RM.active?true:!!($('#n1').value.trim()||$('#n2').value.trim())}
function escH(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
/* put the partner's name into a card: EN replaces "your partner", RU keeps the declined word and adds the name */
function personalize(text,pn){
  if(!pn)return text;var n='<b class="pname">'+escH(pn)+'</b>';
  if(LANG==='en')return text.replace(/\b([Yy])our partner's\b/g,function(){return n+"'s"}).replace(/\b([Yy])our partner\b/g,n).replace(/\bpartner's\b/g,n+"'s").replace(/\bthe partner\b/g,n);
  return text.replace(/([Пп]артн[её]р(?:а|у|ом|е)?)(?![а-яё])/g,'$1 '+n);
}
  /* ---------- background timers for long cards (5+ min), option 2: mini-card docked under the action buttons ---------- */
  var bgTimers=[],bgTick=null,bgSeq=0,TMIN={on:false,left:0,id:null};
  function bgFind(k){for(var i=0;i<bgTimers.length;i++)if(bgTimers[i].k===k)return bgTimers[i];return null}
  function bgRem(t){if(t.paused||t.done)return t.rem;return Math.max(0,Math.ceil((t.endAt-Date.now())/1000))}
  function bgTitle(s){
    s=String(s||'').replace(/<[^>]+>/g,'').trim();
    var m=s.slice(0,40).match(/«([^»]{2,40})»/)||(LANG==='en'?s.slice(0,40).match(/"([^"]{2,40})"/):null);
    if(m)return m[1];
    if(s.length<=36)return s.replace(/[\s.!?,;:]+$/,'');
    var cut=s.slice(0,34),sp=cut.lastIndexOf(' ');
    if(sp>14)cut=cut.slice(0,sp);
    return cut.replace(/[\s.!?,;:«"-]+$/,'')+'…';
  }
  function bgSync(op,t,extra){
    if(!(RM.active&&RM.bgSend))return;
    var m={op:op,k:t.k,id:t.id,turn:t.turn,total:t.total,rem:bgRem(t)};
    if(extra)for(var x in extra)m[x]=extra[x];
    RM.bgSend(m);
  }
  function bgEnsureTick(){
    if(bgTick||!bgTimers.length)return;
    bgTick=setInterval(bgUpdate,500);
  }
  function bgStopTick(){if(bgTick){clearInterval(bgTick);bgTick=null}}
  function bgAdd(o,remote){
    if(bgFind(o.k))return;
    var rem=Math.max(0,Math.min(o.total,Math.round(o.rem)));
    var t={k:o.k,id:o.id,turn:o.turn||0,total:o.total,rem:rem,endAt:Date.now()+rem*1000,paused:!!o.paused,done:rem<=0,open:false,html:o.html,title:o.title};
    bgTimers.push(t);
    bgRender();bgEnsureTick();
    if(!remote)bgSync('add',t,{paused:t.paused});
  }
  function bgRemove(k,remote){
    var t=bgFind(k);if(!t)return;
    bgTimers=bgTimers.filter(function(x){return x!==t});
    if(!bgTimers.length)bgStopTick();
    bgRender();
    if(!remote)bgSync('done',t);
  }
  function bgPause(k,remote,force){
    var t=bgFind(k);if(!t||t.done)return;
    var want=force==null?!t.paused:!!force;
    if(want===t.paused)return;
    if(want){t.rem=bgRem(t);t.paused=true}
    else{t.paused=false;t.endAt=Date.now()+t.rem*1000}
    bgRender();
    if(!remote)bgSync('pause',t,{paused:t.paused});
  }
  function bgClear(){
    bgTimers=[];bgStopTick();bgRender();
  }
  function bgLaunch(){
    var c=game.list[game.i];
    if(!c||!(c.timer_sec>=300)||game.i>=game.total-1)return;
    var rem=(TMIN.on&&TMIN.id===c.id)?TMIN.left:c.timer_sec;
    clearInterval(game.timer);TMIN.on=false;
    var n=names();
    bgAdd({k:c.id+'#'+(++bgSeq),id:c.id,turn:game.turn,total:c.timer_sec,rem:rem,title:bgTitle(txt(c)),html:personalize(escH(txt(c)),hasNames()?n[1-game.turn]:'')},false);
    try{trackGameEvent('bg_timer_started','Long card sent to background',{card:c.id,mode:RM.active?'duo':'solo'})}catch(e){}
    if(RM.active){RM.act('done');return}
    next(false);
  }
  /* two-phone mode: the partner's phone mirrors background timers */
  function bgRemote(m){
    if(!m||!m.k)return;
    if(m.op==='add'){
      var c=null;for(var i=0;i<CARDS.length;i++)if(CARDS[i].id===m.id)c=CARDS[i];
      if(!c||bgFind(m.k))return;
      var n=names(),turn=(m.turn===1?1:0);
      bgAdd({k:String(m.k),id:c.id,turn:turn,total:c.timer_sec||(+m.total||0),rem:+m.rem||0,paused:!!m.paused,title:bgTitle(txt(c)),html:personalize(escH(txt(c)),hasNames()?n[1-turn]:'')},true);
    }else if(m.op==='done')bgRemove(m.k,true);
    else if(m.op==='pause'){
      var t=bgFind(m.k);if(!t)return;
      if(typeof m.rem==='number'&&m.paused){t.rem=m.rem}
      bgPause(m.k,true,!!m.paused);
    }else if(m.op==='need')bgSendAll();
    else if(m.op==='sync'&&m.list&&m.list.length){
      m.list.forEach(function(x){bgRemote({op:'add',k:x.k,id:x.id,turn:x.turn,total:x.total,rem:x.rem,paused:x.paused})});
    }
  }
  function bgAskSync(){if(RM.active&&RM.bgSend&&!bgTimers.length)RM.bgSend({op:'need'})}
  function bgSendAll(){if(RM.active&&RM.bgSend&&bgTimers.length)RM.bgSend({op:'sync',list:bgTimers.map(function(t){return {k:t.k,id:t.id,turn:t.turn,total:t.total,rem:bgRem(t),paused:t.paused}})})}
  function bgRender(){
    var box=$('#bgTimers');if(!box)return;
    var en=LANG==='en';
    if(!bgTimers.length){box.hidden=true;box.innerHTML='';$('#v-game').classList.remove('hasbg');return}
    box.hidden=false;$('#v-game').classList.add('hasbg');
    box.innerHTML=bgTimers.map(function(t){
      var rem=bgRem(t),up=rem<=0;
      return '<div class="bgmini'+(t.open?' open':'')+(up?' up':'')+(t.paused?' paused':'')+'" data-k="'+escH(t.k)+'">'+
        '<div class="bgmain" data-bg="toggle" role="button" tabindex="0" aria-expanded="'+(t.open?'true':'false')+'">'+
          '<div class="bgtop"><span class="bgstat"><i class="bgdot"></i><span class="bgstatxt">'+(up?(en?'Time is up':'Время вышло'):t.paused?(en?'Paused':'На паузе'):(en?'Active in background':'Активно в фоне'))+'</span></span>'+
          '<span class="bghint"><span class="bghintxt">'+(t.open?(en?'Collapse':'Свернуть'):(en?'Tap to expand':'Нажми, чтобы раскрыть'))+'</span><span class="bgchev" aria-hidden="true">'+(t.open?'⌄':'⌃')+'</span></span></div>'+
          '<div class="bgtitle">'+escH(t.title)+'</div><div class="bgrow"><div class="bginfo"><div class="bgfrom">'+(en?'Out of ':'Осталось из ')+fmt(t.total)+'</div></div>'+
          '<div class="bgclock">'+fmt(rem)+'</div>'+
          '<button type="button" class="bgfin" data-bg="done">✓ '+(en?'Done':'Готово')+'</button></div>'+
          '<div class="bgbar"><i style="width:'+(t.total?Math.max(0,Math.min(100,rem/t.total*100)):0)+'%"></i></div>'+
        '</div>'+
        (t.open?'<div class="bgmore"><p class="bgtext">'+t.html+'</p><button type="button" class="btn small ghost bgpause" data-bg="pause"'+(up?' disabled':'')+'>'+(t.paused?(en?'Resume':'Продолжить'):(en?'Pause':'Пауза'))+'</button></div>':'')+
      '</div>';
    }).join('');
  }
  function bgUpdate(){
    var box=$('#bgTimers');if(!box||!bgTimers.length){bgStopTick();return}
    var rerender=false;
    bgTimers.forEach(function(t){
      var rem=bgRem(t);
      if(rem<=0&&!t.done){t.done=true;t.paused=false;rerender=true;if(navigator.vibrate)try{navigator.vibrate([200,100,200])}catch(e){}}
      var el=box.querySelector('.bgmini[data-k="'+t.k.replace(/"/g,'')+'"]');if(!el)return;
      var ck=el.querySelector('.bgclock');if(ck)ck.textContent=fmt(rem);
      var bar=el.querySelector('.bgbar i');if(bar)bar.style.width=(t.total?Math.max(0,Math.min(100,rem/t.total*100)):0)+'%';
    });
    if(rerender)bgRender();
  }
  document.addEventListener('visibilitychange',function(){if(!document.hidden)bgUpdate()});
  (function(){
    var box=$('#bgTimers');if(!box)return;
    box.addEventListener('click',function(e){
      var mini=e.target.closest('.bgmini');if(!mini)return;
      var k=mini.dataset.k,act=e.target.closest('[data-bg]');
      var a=act?act.dataset.bg:'toggle';
      if(a==='done'){bgRemove(k,false);return}
      if(a==='pause'){bgPause(k,false);return}
      var t=bgFind(k);if(!t)return;
      t.open=!t.open;bgRender();
    });
    box.addEventListener('keydown',function(e){
      if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('bgmain')){e.preventDefault();e.target.click()}
    });
  })();
  function renderCard(keep){
  clearInterval(game.timer);TMIN.on=false;
  setTimeout(yySave,0);
  var c=game.list[game.i],n=names();
  $('#counter').textContent=(game.i+1)+' / '+game.total;
  var lv=LVI[c.level];$('#lvBadge').textContent=lv.i+' '+(LANG==='en'?lv.en:lv.ru);$('#v-game').style.setProperty('--acc',lv.acc);$('#v-game').dataset.level=c.level;
  var mine=RM.active?(RM.role==='host'?game.turn===0:game.turn===1):game.turn===0;
  var who=mine?(LANG==='en'?'Your turn':'Твой ход'):(LANG==='en'?'Partner\'s turn':'Ход партнёра');
  if(!RM.active||hasNames())who=(LANG==='en'?(n[game.turn]+'\'s turn'):('Ход: '+n[game.turn]))+(RM.active&&mine?(LANG==='en'?' (you)':' (ты)'):'');
  $('#turn').textContent=who;
  var dn=$('#deckNote');if(dn){dn.hidden=!game.note;dn.textContent=game.note||''}
  var tm=c.timer_sec?'<div class="timer"><button class="btn small ghost" id="tStart">'+(LANG==='en'?'Start timer':'Запустить таймер')+'</button>'+(c.timer_sec>=300&&game.i<game.total-1?'<button type="button" class="btn small ghost bggo" id="tBg">⏱ '+(LANG==='en'?'Run &amp; continue':'Запустить и дальше')+'</button>':'')+'<div class="ring"><svg width="56" height="56"><circle class="bg" cx="28" cy="28" r="24"/><circle class="fg" id="tFg" cx="28" cy="28" r="24" stroke-dasharray="150.8" stroke-dashoffset="0"/></svg><span id="tNum">'+fmt(c.timer_sec)+'</span></div></div>':'';
  $('#cardFront').innerHTML='<div class="head"><span class="cat">'+catName(c.category)+'</span><span class="cico">'+CAT[c.category].i+'</span></div><div class="txt"><span>'+personalize(escH(txt(c)),hasNames()?n[1-game.turn]:'')+'</span></div>'+tm+'<span class="who">'+(LANG==='en'?'for ':'')+whoName(c.who)+'</span>'+(game.warm[c.id]?'<span class="warmtag">'+(LANG==='en'?'for warm-up':'для разогрева')+'</span>':'')+(game.tag[c.id]?'<span class="warmtag">'+game.tag[c.id][LANG==='en'?1:0]+'</span>':'');
  var ts=$('#tStart');if(ts)ts.onclick=function(e){e.stopPropagation();runTimer(c.timer_sec)};
  var tb=$('#tBg');if(tb)tb.onclick=function(e){e.stopPropagation();bgLaunch()};
  $('#likeBtn').classList.toggle('on',!!game.liked[c.id]);$('#likeBtn').textContent=game.liked[c.id]?'♥':'♡';
  var card=$('#card');
  if(!keep){card.classList.remove('flipped');setTimeout(function(){card.classList.add('flipped')},350)}
}
function fmt(s){return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function runTimer(total){
  var left=total,fg=$('#tFg'),num=$('#tNum');clearInterval(game.timer);
  var cur=game.list[game.i];TMIN.on=true;TMIN.left=total;TMIN.id=cur?cur.id:null;
  game.timer=setInterval(function(){left--;TMIN.left=Math.max(left,0);num.textContent=fmt(Math.max(left,0));fg.style.strokeDashoffset=150.8*(1-left/total);if(left<=0){clearInterval(game.timer);if(navigator.vibrate)navigator.vibrate(200)}},1000);
}
$('#card').onclick=function(){this.classList.toggle('flipped')};
function next(skipped){
  if(skipped===true&&!game.fixed){game.streak++;if(game.streak>=2){game.drop++;game.streak=0}}else game.streak=0;
  game.i++;game.turn=1-game.turn;
  if(game.i>=game.total){end(false)}else{game.list.push(pickCard(game.i));renderCard(false)}
}
$('#doneBtn').onclick=function(){if(RM.active){RM.act('done');return}next(false)};$('#skipBtn').onclick=function(){if(RM.active){RM.act('skip');return}next(true)};
$('#likeBtn').onclick=function(){var c=game.list[game.i];if(game.liked[c.id])delete game.liked[c.id];else game.liked[c.id]=c;renderCard(true)};
$('#stopBtn').onclick=function(){if(RM.active){RM.act('stop');return}end(true)};
function end(stopped){clearInterval(game.timer);bgClear();game.stopped=stopped;go('end');renderEnd();yyClear()}
function renderEnd(){
  var l=Object.keys(game.liked).map(function(k){return game.liked[k]}),en=LANG==='en',st=!!game.stopped;
  $('#endP').textContent=st?(en?'The game is over. Thank you for the evening.':'Игра окончена. Спасибо за вечер.'):(en?'You went through all '+game.total+' cards.':'Вы прошли все '+game.total+' карточек.');
  $('#endSafe').hidden=!st;$('#endSafe').textContent=en?'If you need to, you can say your safe word at any time.':'Если нужно, в любой момент можно сказать стоп-слово.';
  if(RM.active&&RM.endNote)$('#endP').textContent+=' '+RM.endNote(st);
  $('#likedH').hidden=st;$('#likedList').hidden=st;
  $('#likedList').innerHTML=l.length?l.map(mini).join(''):'<p class="lead">'+(en?'No liked cards this time.':'В этот раз без отмеченных.')+'</p>';
}

/* gallery */
var filt='all',lfilt='all';
function renderFilters(){
  $('#lvFilters').innerHTML=['all'].concat(LV.map(function(l){return l.id})).map(function(id){return '<button class="chip lvchip'+(id===lfilt?' on':'')+'" data-l="'+id+'"'+(id!=='all'?' style="--acc:'+LVI[id].acc+'"':'')+'>'+(id==='all'?lab('all'):LVI[id].i+' '+(LANG==='en'?LVI[id].en:LVI[id].ru))+'</button>'}).join('');
  $$('#lvFilters .chip').forEach(function(b){b.onclick=function(){lfilt=b.dataset.l;filt='all';renderFilters();renderGrid()}});
  var cats={};packCards().forEach(function(c){if(lfilt==='all'||c.level===lfilt)cats[c.category]=1});
  if(filt!=='all'&&!cats[filt])filt='all';
  $('#filters').innerHTML=['all'].concat(Object.keys(cats)).map(function(c){return '<button class="chip'+(c===filt?' on':'')+'" data-f="'+c+'">'+(c==='all'?lab('all'):CAT[c].i+' '+catName(c))+'</button>'}).join('');
  $$('#filters .chip').forEach(function(b){b.onclick=function(){filt=b.dataset.f;renderFilters();renderGrid()}});
}
function renderGrid(){
  $('#grid').innerHTML=packCards().filter(function(c){return (lfilt==='all'||c.level===lfilt)&&(filt==='all'||c.category===filt)}).map(function(c){
    var lv=LVI[c.level];
    return '<article class="gcard" style="--acc:'+lv.acc+'" data-level="'+c.level+'"><span class="cat">'+CAT[c.category].i+' '+catName(c.category)+'</span><span class="lvdot">'+(LANG==='en'?lv.en:lv.ru)+'</span><p>'+txt(c)+'</p><div class="meta">'+(LANG==='en'?'for ':'')+whoName(c.who)+(c.timer_sec?' · ⏱ '+fmt(c.timer_sec):'')+'</div></article>'}).join('');
}
/* levels screen */
function ensureLevelsPackBar(){
  return; // Stage 1: pack picker hidden (valentine / ldr inactive)
  var lvEl=$('#levels');
  if(!lvEl||$('#levelsPackBar'))return;
  var d=document.createElement('div');
  d.id='levelsPackBar';
  d.className='packpick';
  d.setAttribute('data-packpick','');
  lvEl.parentNode.insertBefore(d,lvEl);
}
function ensureGalleryPackBar(){
  var fEl=$('#filters');
  if(!fEl||$('#galleryPackBar'))return;
  var d=document.createElement('div');
  d.id='galleryPackBar';
  d.className='packpick';
  d.setAttribute('data-packpick','');
  fEl.parentNode.insertBefore(d,fEl);
}
function renderLevels(){
  var en=LANG==='en';
  renderLenPickers();
  var cp=$('#ceilPick');
  if(cp){
    CEIL=setSel(levelSet(CEIL));
    mountLevelChecks(cp,{levels:LV,selected:CEIL.levels,en:en,onChange:function(sel){CEIL=setSel(sel);updateLvHint()}});
  }
  $('#levels').innerHTML='';
  updateLvHint();
  renderSetupMode();
}
function updateLvHint(){var h=$('#lvHint');if(!h)return;h.textContent='';h.hidden=true} /* the summary line lives inside the level checkboxes */
/* setup screen: one phone / two phones switch, optional secret survey, one main start button */
var PLAYMODE='solo',SURVEY_OPT=false;
function renderSetupMode(){
  var en=LANG==='en',duo=PLAYMODE==='duo';
  [].slice.call(document.querySelectorAll('#modePick [data-playmode]')).forEach(function(b){
    var on=b.dataset.playmode===PLAYMODE;b.classList.toggle('on',on);b.setAttribute('aria-checked',on?'true':'false');
    b.onclick=function(){PLAYMODE=b.dataset.playmode;renderSetupMode()};
  });
  var tg=$('#svToggle'),dn=$('#duoNote'),opt=$('#svOpt'),nb=$('#namesBox');
  if(nb)nb.hidden=duo;
  if(tg)tg.hidden=duo; if(dn)dn.hidden=!duo;
  if(opt){opt.checked=SURVEY_OPT;opt.onchange=function(){SURVEY_OPT=opt.checked;renderSetupMode()}}
  var sn=document.querySelector('#v-levels .setupcta .btn'),st=$('#startNowTxt'); if(!sn)return;
  sn.id=duo?'roomEntry':(SURVEY_OPT?'startSurvey':'startNow');
  if(st)st.textContent=duo?(en?'Create a room':'Создать комнату'):(SURVEY_OPT?(en?'Take the survey and start':'Пройти опрос и начать'):(en?'Start the game':'Начать игру'));
  sn.onclick=function(){
    if(PLAYMODE==='duo'){go('room');return}
    if(SURVEY_OPT){SV={step:0,a:[{},{}]};go('survey');renderSurvey();return}
    beginSel(CEIL);
  };
}

/* survey demo: two people answer in turn on one screen; only SHARED yeses are ever shown */
var SV={step:0,a:[{},{}]};            // step 0: first partner, 1: second partner, 2: result
var SVN=THEMES.length,MIN_MATCH=5,DECK_SIZE=20,LEN=DEFAULT_LEN,LENS=[[12,'short'],[20,'medium'],[30,'long']];
var CEIL={levels:[0,1,2],min:0,max:2}; /* chosen levels of the evening (checkbox set), default all three rising */
var WARM_TAGS=['комплименты','массаж рук','массаж плеч и спины','объятия','держать за руки','благодарности'];
var TXT={
  pass:{ru:'Передайте телефон партнёру. Ответы первого не показываются.',en:'Pass the phone to your partner. The first answers stay hidden.'},
  p1:{ru:'Опрос · партнёр 1 из 2',en:'Survey · partner 1 of 2'},p2:{ru:'Опрос · партнёр 2 из 2',en:'Survey · partner 2 of 2'},
  next:{ru:'Готово - передать партнёру',en:'Done - pass to partner'},fin:{ru:'Готово - показать общее',en:'Done - show what we share'},
  shared:{ru:'Общее «да»: ',en:'Shared yeses: '},play:{ru:'Играть колодой',en:'Play this deck'},
  warmNote:{ru:'Совпадений немного, поэтому мы добавили мягкие карточки «для разогрева».',en:'There are only a few matches, so we added soft "for warm-up" cards.'},
  retake:{ru:'Пройти опрос заново вместе',en:'Retake together'},retakeNote:{ru:'Заново отвечают оба - по очереди, ответы не сохраняются.',en:'Both of you answer again, in turn. Answers are not saved.'},
  fbT:{ru:'Сегодня вы хотите разного - и это нормально.',en:'Tonight you want different things - and that\'s okay.'},
  fbP:{ru:'Выберите, как провести вечер дальше. Никто не узнает, кто что ответил.',en:'Choose how to spend the evening. Nobody will see who answered what.'},
  o1:{ru:'Уровень ниже',en:'One level down'},o1d:{ru:'Самые мягкие карточки, без спешки.',en:'The softest cards, no rush.'},
  o2:{ru:'Мягкая «Правда или действие»',en:'Soft Truth or Dare'},o2d:{ru:'Тёплые вопросы и ласковые задания.',en:'Warm questions and tender tasks.'},
  o3:{ru:'Свидание',en:'Date cards'},o3d:{ru:'Разговоры и романтика - без раздевания.',en:'Talk and romance - no undressing.'},
  truth:{ru:'Правда',en:'Truth'},dare:{ru:'Действие',en:'Dare'},
  short:{ru:'Короткий (12)',en:'Short (12)'},medium:{ru:'Обычный (20)',en:'Regular (20)'},long:{ru:'Долгий (30)',en:'Long (30)'},
  lenT:{ru:'Длина вечера',en:'Evening length'},cards:{ru:'карточек',en:'cards'},lenHost:{ru:'выбирает создатель комнаты',en:'the room creator picks'}};
/* game length chips (12 / 24 / 36); in a room only the host can change it, the choice syncs */
function renderLenPickers(){
  var ro=RM.active&&RM.role!=='host';
  $$('[data-lenpick]').forEach(function(el){
    el.innerHTML='<span class="lenlab">'+tx('lenT')+(ro?' · '+tx('lenHost'):'')+'</span><div class="lenrow">'+LENS.map(function(L){return '<button class="chip lenchip'+(L[0]===LEN?' on':'')+'" data-len="'+L[0]+'"'+(ro?' disabled':'')+'>'+tx(L[1])+'</button>'}).join('')+'</div>';
    [].slice.call(el.querySelectorAll('[data-len]')).forEach(function(b){b.onclick=function(){if(ro)return;setLen(+b.dataset.len,true)}});
  });
}
function setLen(n,local){LEN=n;renderLenPickers();if(local&&RM.active&&RM.setLen)RM.setLen(n)}
function tx(k){return TXT[k][LANG==='en'?'en':'ru']}
function svTags(){return THEMES.map(function(x){return {tag:x.id,tag_en:x.id,question_ru:x.i+' '+x.ru,question_en:x.ru,hint:x.q}})}
function renderSurvey(){
  var a=SV.a[SV.step]||{},en=LANG==='en',sn=names();
  if(SV.step>1){svDecide();return}
  var svHead=SV.step?(en?'Survey · '+escH(sn[1])+' (2 of 2)':'Опрос · отвечает '+escH(sn[1])+' (2 из 2)'):(en?'Survey · '+escH(sn[0])+' (1 of 2)':'Опрос · отвечает '+escH(sn[0])+' (1 из 2)');
  var svPass=en?'Now '+escH(sn[1])+' answers. Previous answers stay hidden.':'Сейчас отвечает '+escH(sn[1])+'. Прошлые ответы скрыты.';
  var svBtn=SV.step?tx('fin'):(en?'Done - pass to '+escH(sn[1]):'Готово - дальше отвечает '+escH(sn[1]));
  $('#survey').innerHTML='<p class="svhint">'+svHead+'</p>'+(SV.step===1?'<p class="muted svpass">'+svPass+'</p>':'')+svTags().map(function(x,i){
    return '<div class="sq"><h3>'+x.question_ru+'</h3><p class="sq-hint">'+THEMES[i].q+'</p><div class="opts">'+['want','maybe','no'].map(function(k){return '<button class="opt'+(a[i]===k?' sel':'')+'" data-q="'+i+'" data-k="'+k+'">'+lab(k)+'</button>'}).join('')+'</div></div>'}).join('');
  $('#svCtl').innerHTML='<div class="lenpick" data-lenpick></div><button class="btn primary" id="svNext">'+svBtn+'</button>';
  renderLenPickers();
  $$('#survey .opt').forEach(function(b){b.onclick=function(){SV.a[SV.step][b.dataset.q]=b.dataset.k;renderSurvey()}});
  $('#svNext').onclick=function(){
    svTags().forEach(function(x,i){if(!a[i])a[i]='maybe'}); // unanswered = «может быть», never a hidden «нет»
    SV.step++;window.scrollTo(0,0);
    if(SV.step===1)renderSurvey();else svDecide()};
}
function pickN(list,n){return shuffle(list).slice(0,n)}
function svDecide(){
  var d=buildSessionDeck({cards:CARDS,len:LEN,sel:CEIL,answers:[SV.a[0],SV.a[1]]});
  SV.a=[{},{}]; // raw answers are dropped right after the deck is built
  trackGameEvent('survey_completed','Theme survey layer '+d.layer,{layer:d.layer,len:LEN});
  beginDeck(d.cards,{}, {}, d.note);
}
function warmUp(exclude,n,shared){return []}
function svDeck(matched,shared,size){
  var d=buildSessionDeck({cards:CARDS,len:size||LEN,sel:CEIL,answers:matched&&matched.answers?matched.answers:null});
  return {cards:d.cards,warm:{},hasWarm:false,note:d.note,layer:d.layer};
}
/* kept for the room API: the match preview is no longer shown, the evening starts right away */
function mountMatchPreview(container){if(container)container.innerHTML=''}
function renderSvResult(){svDecide()}
function retakeTogether(){SV={step:0,a:[{},{}]};go('survey');renderSurvey()}
/* fallback screen: no per-person info, only a calm choice */
function softPool(tags){return CARDS.filter(function(c){return c.level==='nezhno'&&c.seo_ok&&tags.indexOf(c.survey_tag)>=0})}
function renderFallback(){
  renderLenPickers();
  $('#fbT').textContent=tx('fbT');$('#fbP').textContent=tx('fbP');
  $('#fbOpts').innerHTML=[['o1','o1d','down'],['o2','o2d','tod'],['o3','o3d','date']].map(function(o){return '<button class="fbopt" data-o="'+o[2]+'"><b>'+tx(o[0])+'</b><span>'+tx(o[1])+'</span></button>'}).join('');
  $('#fbRetake').textContent=tx('retake');$('#fbRetakeNote').textContent=tx('retakeNote');
  $('#fbRetake').onclick=function(){if(RM.active){RM.act('retake');return}retakeTogether()};
  $$('#fbOpts .fbopt').forEach(function(b){b.onclick=function(){
    var o=b.dataset.o;
    if(RM.active){RM.act('pick',o);return}
    if(o==='down'){begin('single',0);return}   // survey level is Gentle (0): the softest level that exists
    var d=fallbackDeck(o);beginDeck(d.cards,d.warm,d.tag);
  }});
}
/* fixed deck for a fallback option (used by one phone and by the room host) */
function fallbackDeck(o){
  var M=opts.modes;
  var half=Math.floor(LEN/2);
  if(o==='down')return {cards:pickN(CARDS.filter(function(c){return c.level==='nezhno'&&c.seo_ok}),LEN),warm:{},tag:{}};
  if(o==='tod'){
    var tr=pickN(M.truth_dare.filter(function(c){return c.mode==='truth'}),half),da=pickN(M.truth_dare.filter(function(c){return c.mode==='dare'}),half),deck=[],tg={};
    for(var i=0;i<Math.min(tr.length,da.length);i++){[tr[i],da[i]].forEach(function(c,j){deck.push(c);tg[c.id]=j?[TXT.dare.ru,TXT.dare.en]:[TXT.truth.ru,TXT.truth.en]})}
    return {cards:deck,warm:{},tag:tg}}
  return {cards:pickN(M.date,LEN),warm:{},tag:{}};
}
applyLang();
var BYID={};CARDS.concat(opts.modes.truth_dare,opts.modes.date).forEach(function(c){BYID[c.id]=c});
initRoom(RM,{lang:LANG,base:opts.base,$:$,$:$,go:go,game:game,beginDeck:beginDeck,end:end,next:next,renderCard:renderCard,renderFallback:renderFallback,
  svTags:svTags,setLen:setLen,getLen:function(){return LEN},renderLenPickers:renderLenPickers,escH:escH,cards:CARDS,byId:BYID,svDeck:svDeck,fallbackDeck:fallbackDeck,minMatch:MIN_MATCH,deckSize:DECK_SIZE,lab:lab,tx:tx,
  track:trackGameEvent,mountMatchPreview:mountMatchPreview,onBg:function(m){bgRemote(m)},onRoomState:function(st){if(st&&st.ph==='end'){yyClear();bgClear()}else if(st&&st.ph==='game'){setTimeout(yySave,0);if(!bgTimers.length)bgAskSync()}else if(st&&st.ph!=='game'&&bgTimers.length)bgClear()}});
var TG=initTelegram();
/* ---------- saved evening (Telegram CloudStorage + localStorage) ---------- */
var YY_HOLD=true; // do not save while the resume screen is deciding
function yyClear(){if(!YY_HOLD)clearSession()}
function yySave(){
  if(YY_HOLD)return;
  if(!$('#v-game').classList.contains('active')||!game.fixed||!game.fixed.length)return;
  var info=RM.info?RM.info():null, inRoom=!!(RM.active&&info);
  var lsv=levelSet(inRoom&&info.H?info.H:CEIL);
  var ceil=lsv[lsv.length-1], mode=lsv.length===1?'single':(lsv[0]===0&&lsv.length===ceil+1?'ceiling':'set');
  saveSession({v:1,roomCode:inRoom?info.code:'',role:inRoom?info.role:'solo',length:LEN,ceiling:ceil,mode:mode,minLevel:lsv[0],maxLevel:ceil,levels:lsv,
    deckIds:game.fixed.map(function(c){return c.id}),warm:game.warm||{},tag:game.tag||{},note:game.note||'',
    cardIndex:game.i,turn:game.turn||0,updatedAt:Date.now(),done:false});
}
function yyCards(ids){return ids.map(function(id){return BYID[id]}).filter(Boolean)}
function yyRestoreSolo(s){
  var cards=yyCards(s.deckIds);if(!cards.length)return false;
  LEN=s.length||LEN;var rrs=levelSet(Array.isArray(s.levels)&&s.levels.length?{levels:s.levels}:(s.minLevel!=null&&s.maxLevel!=null?{min:s.minLevel,max:s.maxLevel}:{mode:s.mode||(s.ceiling===0?'single':'ceiling'),lvl:s.ceiling==null?2:s.ceiling}));CEIL=setSel(rrs);game.sel=CEIL;
  game.fixed=cards;game.warm=s.warm||{};game.tag=s.tag||{};game.note=s.note||'';game.total=cards.length;game.liked={};
  game.i=Math.max(0,Math.min(s.cardIndex||0,cards.length-1));game.turn=s.turn||0;game.list=cards.slice(0,game.i+1);
  go('game');renderCard(false);return true;
}
var LVNAME=['Нежно','Тепло','Смело'];
function yyShowResume(s){
  var old=$('#yyResume');if(old)old.remove();
  var n=(s.cardIndex||0)+1,total=s.deckIds.length;
  var lv=LVNAME[s.ceiling==null?2:s.ceiling]||'Смело';
  var el=document.createElement('div');el.id='yyResume';el.className='yy-resume';el.setAttribute('role','dialog');
  el.innerHTML='<div class="rcard narrow yy-resume-card"><p class="eyebrow"><span class="dot"></span>YesYes</p>'+
    '<h1>С возвращением! Ваш вечер на паузе</h1>'+
    '<p class="yy-pill">Карточка '+n+' из '+total+' · '+lv+(s.roomCode?' · Комната '+escH(s.roomCode):'')+'</p>'+
    '<div class="cta yy-resume-cta"><button class="btn primary big" id="yyResumeGo">Продолжить с '+n+'-й карточки</button>'+
    '<button class="btn ghost big" id="yyResumeNew">Начать новый вечер</button></div></div>';
  document.body.appendChild(el);
  $('#yyResumeGo').onclick=function(){
    el.remove();YY_HOLD=false;
    if(s.roomCode&&s.role&&s.role!=='solo'&&RM.resumeRoom){RM.resumeRoom(s);return}
    yyRestoreSolo(s);
  };
  $('#yyResumeNew').onclick=function(){el.remove();clearSession();YY_HOLD=false;go('levels')};
}
var sp=new URLSearchParams(location.search);
var qRoom=sp.get('room')||sp.get('join')||'';
var qVia=sp.get('via')||'';
var h=location.hash.slice(1);
var hashJoin=h.indexOf('join=')===0?h.slice(5):(h.indexOf('room=')===0?h.slice(5):'');
var tgRoom=startRoomCode();
var initRoomCode=qRoom||hashJoin;
if(tgRoom&&TG){YY_HOLD=false;loadSession(function(sess){
  var rs=validSession(sess)&&sess.roomCode===tgRoom?sess:null;
  RM.enterShared(tgRoom,{restore:rs});
})}
else if(initRoomCode){YY_HOLD=false;RM.openJoin(initRoomCode,qVia||(qRoom?'link':'qr'));}
else if(h==='room'||(['game','end','fallback'].indexOf(h)>=0&&RM.canResume())){YY_HOLD=false;RM.openRoom();}
else loadSession(function(sess){
  if(validSession(sess)){yyShowResume(sess);return}
  YY_HOLD=false;
  if(wantsResume()){go('levels');return}
  if(h==='gallery')go('home'); // full-deck gallery removed: old #gallery links land on home
  else if(['levels','survey','game'].indexOf(h)>=0)go(h);
});
window.addEventListener('hashchange',function(){var h=location.hash.slice(1);
  if(h.indexOf('join=')===0){RM.openJoin(h.slice(5));return}
  if(h==='gallery'){go('home');return}
  if(['home','levels','survey','game','room'].indexOf(h)>=0&&!$('#v-'+h).classList.contains('active'))go(h)});
}
