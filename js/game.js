
import {generateLevel,generateDailyChallenge,isTracePath,orderAsTrace} from './puzzleGenerator.js?v=20261203-0733-freshstart';
import {pathBetween} from './wordSearch.js?v=20261203-0733-freshstart';
import {$,$$,toast,modal,formatTime} from './ui.js?v=20261203-0733-freshstart';
import {sound} from './audio.js?v=20261203-0733-freshstart';
import {showCoach} from './coach.js?v=20261203-0733-freshstart';
import {drawTraces,drawLive,wordInk,confetti,countUp,floatLabel,reducedMotion} from './fx.js?v=20261203-0733-freshstart';
import {earnedStars,starRule,STREAK_WINDOW,STREAK_POINTS} from './rewards.js?v=20261203-0733-freshstart';

// Hint ladders: each press reveals a little more, and costs a little more.
const HINT_COSTS={theme:[25,50,75,100],search:[50,100],key:[25,50,100],daily:[50,100]};
const ARROWS={right:'→',left:'←',down:'↓',up:'↑','down-right':'↘','down-left':'↙','up-right':'↗','up-left':'↖'};

export class Game {
 constructor({progress,onComplete,onHome,onSave,onNext,onChapters,onTour,difficulty='auto'}) {
  Object.assign(this,{progress,onComplete,onHome,onSave,onNext,onChapters,onTour,difficulty});
  this.tour=progress.settings?.tour||{};
  this.coachStep=0;
  this.timer=null;
  this.hiddenAt=null;
  // Pause while hidden; an extended absence adds a visible focus penalty on return.
  this.onVisibility=()=>{
   if(document.hidden){
    if(this.timer&&!this.paused){this.hiddenAt=Date.now();this.action('pause');}
    return;
   }
   if(this.hiddenAt){
    const awaySeconds=Math.floor((Date.now()-this.hiddenAt)/1000);
    this.hiddenAt=null;
    if(awaySeconds>=30&&!this.finished){
     this.seconds+=30;
     this.mistakes++;
     const timer=$('#timer');
     if(timer)timer.textContent=formatTime(this.seconds);
     this.persist();
     const pauseBody=$('.modal-body');
     if(pauseBody){
      const note=document.createElement('p');
      note.className='focus-penalty';
      note.textContent='Focus penalty applied: +30 seconds and one mistake for being away for 30 seconds or longer.';
      pauseBody.append(note);
     }
    }
   }
  };
  document.addEventListener('visibilitychange',this.onVisibility);
 }

 start(level,options={}) {
  this.stopTimer();
  this.dailyChallenge=options.dailyChallenge||null;
  this.challengeMode=!!options.challengeMode;
  this.customMode=!!options.customPuzzle&&!this.challengeMode;
  this.customId=options.customId||null;
  this.challengeTarget=options.challengeTarget||null;
  this.level=level;
  this.data=(this.customMode||this.challengeMode)?{...options.customPuzzle,dailyMode:true}:this.dailyChallenge?generateDailyChallenge(options.dailyDate):generateLevel(level);
  this.dailyDate=options.dailyDate||null;
  this.phase=(this.dailyChallenge||this.customMode||this.challengeMode)?'search':'theme';
  this.foundTheme=new Set();
  this.foundSearch=new Set();
  this.themePaths={};   // word index -> the path the player actually traced
  this.searchPaths={};  // word index -> the line the player actually selected
  this.hints=0;
  this.hintNotes=[];
  this.hintSteps={theme:{},search:{},daily:{}};
  this.hintHighlights=[];
  this.hintCost=0;      // points the hints have cost so far
  this.hintTarget=null; // word the player chose to get help with
  this.streak=0;this.bestStreak=0;this.streakBonus=0;this.lastFindAt=null;
  this.justFound=null;
  this.mistakes=0;
  this.seconds=0;
  this.clickSelection=[];
  this.paused=false;
  this.finished=false;
  const saved=options.resume;
  if(saved&&saved.seed===this.data.seed&&this.sameContent(saved)){
   this.phase=saved.phase;
   this.foundTheme=new Set(saved.foundTheme);
   this.foundSearch=new Set(saved.foundSearch);
   this.themePaths=saved.themePaths||{};
   this.searchPaths=saved.searchPaths||{};
   this.hints=saved.hints||0;
   this.hintNotes=saved.hintNotes||[];
   this.hintSteps=saved.hintCost===undefined?{theme:{},search:{},daily:{}}:(saved.hintSteps||{theme:{},search:{},daily:{}});
   this.hintHighlights=saved.hintHighlights||[];
   this.mistakes=saved.mistakes||0;
   this.seconds=saved.seconds||0;
   this.hintCost=saved.hintCost??(saved.hints||0)*60;
   this.bestStreak=saved.bestStreak||0;
   this.streakBonus=saved.streakBonus||0;
  }
  this.render();
  requestAnimationFrame(()=>this.revealGrid(this.phase==='search'?'#word-grid':'#theme-grid'));
  this.timer=setInterval(()=>{
   if(!this.paused){
    this.seconds++;
    const el=$('#timer');
    if(el)el.textContent=formatTime(this.seconds);
    if(this.seconds%5===0)this.persist();
   }
  },1000);
 }

 /* Snapshot of an unfinished chapter, so leaving and coming back resumes it. */
 snapshot(){
  return {level:this.level,seed:this.data.seed,words:(this.data.searchWords||[]).join(),phase:this.phase,foundTheme:[...this.foundTheme],foundSearch:[...this.foundSearch],
   themePaths:this.themePaths,searchPaths:this.searchPaths,hints:this.hints,hintNotes:this.hintNotes,hintSteps:this.hintSteps,hintHighlights:this.hintHighlights,hintCost:this.hintCost,bestStreak:this.bestStreak,streakBonus:this.streakBonus,mistakes:this.mistakes,seconds:this.seconds};
 }
 persist(){
  if(this.data.dailyMode||this.finished)return;
  this.onSave?.(this.snapshot());
 }

 stopTimer(){
  if(this.timer){
   clearInterval(this.timer);
   this.timer=null;
  }
 }

 render() {
  const d=this.data;
  $('#top-level').textContent=this.challengeMode?'TIME TRIAL':this.customMode?'CUSTOM PUZZLE':this.data.dailyMode?'DAILY '+String(this.dailyChallenge).padStart(3,'0'):'CHAPTER '+String(this.level).padStart(2,'0');
  $('#app').innerHTML=`
   <div class="game-wrap ${this.data.dailyMode?'daily-mode':''}">
    <button class="back-btn" data-action="home">← Back to menu</button>
    <div class="game-heading">
     <div class="eyebrow">${this.challengeMode?'LETTERBOUND TIME TRIAL':this.customMode?'LETTERBOUND CUSTOM PUZZLE':d.dailyMode?'LETTERBOUND DAILY · '+d.challengeTitle:d.groupTitle+' · CHAPTER '+d.chapter+' · '+d.difficulty}</div>
     <h1>${d.dailyMode?d.theme:d.title}</h1>
     ${d.dailyMode?'':`<div class="theme-chip"><span>THEME</span><strong>${d.theme}</strong></div>`}
     ${d.dailyMode?'':`<p class="chapter-beat">${d.beat}</p>`}
     <p ${d.dailyMode?'':'hidden'}>${this.challengeMode?'Beat the '+this.challengeTarget+'-second target. Your result is saved locally.':this.customMode?'A puzzle made by you or shared by another player.':d.dailyMode?'Seven unexpected words. One fresh grid. A new challenge every day.':'Find the theme words, then uncover the hidden bridge word.'}</p>
     ${this.challengeMode?'<div class="daily-rule">TIME TRIAL · TARGET '+this.challengeTarget+' SECONDS</div>':this.customMode?'<div class="daily-rule">CUSTOM WORD SEARCH · PRACTICE SCORE</div>':d.dailyMode?'<div class="daily-rule">DAILY MIX · NO CAMPAIGN KEYS · PERSONAL BEST SCORE</div>':`<div class="level-rating"><span class="difficulty-dots" aria-hidden="true">${'●'.repeat(d.stars)}${'○'.repeat(3-d.stars)}</span> <span>${d.difficulty} · ×${d.stars===1?'1.0':d.stars===2?'1.5':'2.0'} score${this.progress.completed?.[this.level]?.bestStars?' · best '+'★'.repeat(this.progress.completed[this.level].bestStars)+'☆'.repeat(3-this.progress.completed[this.level].bestStars):''}</span></div>`}
    </div>
    ${(d.dailyMode)?`<div class="stepper"><span class="step active">${this.challengeMode?'TIME TRIAL':this.customMode?'CUSTOM WORD HUNT':'DAILY WORD HUNT'}</span></div>`:`<div class="stepper"><span class="step ${this.phase==='theme'?'active':''}">01 · THEME GRID</span><span class="step ${this.phase==='search'?'active':''}">02 · WORD SEARCH</span></div>`}
    <div class="game-meta">
     <span>${this.challengeMode?'TIME TRIAL':this.customMode?'CUSTOM PUZZLE':d.dailyMode?'DAILY CHALLENGE '+String(this.dailyChallenge).padStart(3,'0'):'CHAPTER '+String(this.level).padStart(2,'0')+' / '+d.theme.toUpperCase()}</span>
     <span id="timer">${formatTime(this.seconds)}</span>
    </div>
    ${this.phase==='theme'?this.themeMarkup():this.searchMarkup()}
   </div>`;
  this.bindCommon();
  if(this.phase==='theme')this.bindTheme();
  else this.bindSearch();
  this.drawOverlays();
  showCoach(this);
 }

 /* Coloured lines over found words: traces in the letter grid, highlighter strokes in the word search. */
 drawOverlays(){
  const just=this.justFound;
  this.justFound=null;
  if(this.phase==='theme'){
   drawTraces($('#theme-grid'),[...this.foundTheme].map(i=>({cells:this.themePaths[i]||this.data.themePlacements[i],ink:wordInk(i),animate:just?.phase==='theme'&&just.index===i})),'trace');
  }else{
   const keyIndex=this.data.dailyMode?-1:this.data.words.length;
   drawTraces($('#word-grid'),[...this.foundSearch].map(i=>({cells:this.searchPaths[i]||this.data.search.placements[i],ink:wordInk(i,i===keyIndex),animate:just?.phase==='search'&&just.index===i})),'capsule');
  }
  if(just&&!reducedMotion()){
   const grid=just.phase==='theme'?$('#theme-grid'):$('#word-grid');
   (just.cells||[]).forEach(([r,c],i)=>{
    const el=grid?.querySelector(`[data-r="${r}"][data-c="${c}"]`);
    if(!el)return;
    el.style.setProperty('--i',i);
    el.classList.add('pop');
    setTimeout(()=>el.classList.remove('pop'),600+i*45);
   });
  }
 }

 /* Which word the next hint helps with, what it will reveal next and what that costs. */
 hintPlan(){
  const d=this.data;
  const phaseKey=d.dailyMode?'daily':this.phase;
  const keyIndex=d.words.length;
  const allListed=d.words.every((_,i)=>this.foundSearch.has(i));
  const found=this.phase==='theme'?this.foundTheme:this.foundSearch;
  const ladder=i=>d.dailyMode?HINT_COSTS.daily:this.phase==='theme'?HINT_COSTS.theme:i===keyIndex?HINT_COSTS.key:HINT_COSTS.search;
  const usable=i=>{
   if(i==null||found.has(i))return false;
   if(i===keyIndex){if(d.dailyMode||this.phase!=='search'||!allListed)return false;}
   else if(i<0||i>=d.words.length)return false;
   return (this.hintSteps[phaseKey]?.[i]||0)<ladder(i).length;
  };
  let index=usable(this.hintTarget)?this.hintTarget:null;
  if(index==null){
   const order=this.phase==='search'&&!d.dailyMode&&allListed?[keyIndex]:d.words.map((_,i)=>i);
   index=order.find(usable)??null;
  }
  if(index==null)return {phaseKey,index:null,cost:null};
  const step=(this.hintSteps[phaseKey]?.[index]||0);
  return {phaseKey,index,step,cost:ladder(index)[step],isKey:index===keyIndex};
 }
 hintButton(){
  const plan=this.hintPlan();
  return `<button class="btn small hint-btn" data-action="hint" ${plan.index==null?'aria-disabled="true"':''}>Hint <span class="hint-count">${plan.index==null?'none left':'−'+plan.cost+' pts'}</span></button>`;
 }
 hintStep(phaseKey,index){return this.hintSteps[phaseKey]?.[index]||0;}
 direction(placement){
  if(!placement||placement.length<2)return '';
  const dr=placement[1][0]-placement[0][0],dc=placement[1][1]-placement[0][1];
  if(dr===0)return dc>0?'right':'left';
  if(dc===0)return dr>0?'down':'up';
  return dr>0?(dc>0?'down-right':'down-left'):(dc>0?'up-right':'up-left');
 }

 slots() {
  const target=this.hintPlan().index;
  return `<div class="answer-list">${this.data.words.map((word,i)=>{
   const found=this.foundTheme.has(i);
   const step=this.hintStep('theme',i);
   const shown=j=>found||step>=4||(step>=2&&j===0)||(step>=3&&j===word.length-1);
   const fill=this.justFound?.phase==='theme'&&this.justFound.index===i;
   return `<div class="answer-row ${found?'solved':''} ${!found&&target===i?'hint-target':''}" ${found?'':`data-hint-target="${i}" role="button" tabindex="0" aria-pressed="${target===i}" aria-label="Word ${i+1}, ${word.length} letters${[...word].some((_,j)=>shown(j))?', shows '+[...word].map((ch,j)=>shown(j)?ch:'blank').join(' '):''}${step>=1&&this.data.clues?.[i]?'. Meaning: '+this.data.clues[i]:''}. Select for hints."`} style="--word:${wordInk(i)}">
    <span class="answer-length">${word.length}</span>
    <div class="answer-boxes">${[...word].map((ch,j)=>
     `<span class="answer-box ${!found&&shown(j)?'hint-letter':''} ${fill?'fill':''}" style="--i:${j}">${shown(j)?ch:''}</span>`
    ).join('')}</div>
    <span class="answer-status">${found?'✓':''}</span>
    ${!found&&step>=1&&this.data.clues?.[i]?`<span class="answer-clue">${this.data.clues[i]}</span>`:''}
   </div>`;
  }).join('')}</div>`;
 }

 selectionTools() {
  const found=this.phase==='theme'?this.foundTheme:this.foundSearch;
  const targetWords=this.phase==='theme'||this.foundSearch.size<this.data.words.length?this.data.words:this.data.searchWords;
  const remaining=targetWords.filter((_,i)=>!found.has(i));
  const max=remaining.length?Math.max(...remaining.map(w=>w.length)):0;

  const mode=this.progress.settings.selectionMode||'click';
  return `<div class="selection-tools">
   <span id="selection-status" aria-live="polite">${mode==='click'?'Tap letters in any order':'Drag through touching letters'} · 0/${max} selected</span>
   <div class="selection-controls"><button class="btn small mode-toggle" data-action="toggle-selection">${mode==='click'?'Use drag':'Use tap'}</button><button class="btn small" data-action="clear-selection">Clear</button></div>
  </div>`;
 }

 themeMarkup() {
  return `<section class="panel">
   <p class="instruction">Find ${this.data.words.length} words that fit the theme.</p>
   <p class="helper">A word can move between any letters that touch — side-to-side, above/below, or diagonally, including turns. It does not have to be a straight line. Drag through the letters in order, or tap them in any order. You cannot use the same tile twice in one word, but different words can share tiles.</p>
   <div class="theme-layout">
    <div class="letter-grid theme-grid" id="theme-grid" style="grid-template-columns:repeat(${this.data.themeGrid.length},minmax(0,1fr))" role="grid" aria-label="Themed letter grid">
     ${this.data.themeGrid.flatMap((row,r)=>row.map((ch,c)=>{
      const memberships=Object.values(this.themePaths).filter(p=>p.some(([rr,cc])=>rr===r&&cc===c)).length;
      const hinted=this.isHintCell('theme',r,c);
      return `<button type="button" class="letter-cell theme-cell ${memberships?'selected':''} ${memberships>1?'shared-letter':''} ${hinted?'hinted':''}" data-r="${r}" data-c="${c}" role="gridcell" tabindex="${r===0&&c===0?0:-1}" aria-label="${ch}, row ${r+1}, column ${c+1}${memberships?', part of '+memberships+' found words':''}${hinted?', hint highlight':''}">${ch}${memberships>1?`<span class="overlap-count" aria-hidden="true">${memberships}</span>`:''}${hinted?'<span class="hint-marker" aria-hidden="true">•</span>':''}</button>`;
     })).join('')}
    </div>
    <aside class="answer-panel">
     ${this.selectionTools()}
     <div class="answer-heading">THEME WORDS <span>${this.foundTheme.size}/${this.data.words.length}</span></div>
     ${this.slots()}
     <p class="hint-help">Stuck? Tap a word’s boxes, then <strong>Hint</strong>. The first hint gives its meaning.</p>
    </aside>
   </div>
   <div class="game-actions">
    <div class="action-left">
     ${this.hintButton()}
     <button class="btn small" data-action="pause">Pause</button>
    </div>
    <div class="action-right">
     <button class="btn primary" data-action="next" ${this.foundTheme.size!==this.data.words.length?'aria-disabled="true"':''}>Find them in the word search →</button>
    </div>
   </div>
  </section>
  <div class="game-meta">
   <span>WORDS FOUND: ${this.foundTheme.size}/${this.data.words.length}</span>
   <span>SECOND STAGE: DISCOVER THE HIDDEN CONNECTION</span>
  </div>`;
 }

 searchMarkup() {
  const listedFound=this.data.words.every((_,i)=>this.foundSearch.has(i));
  const daily=this.data.dailyMode;
  return `<section class="panel">
   <p class="instruction">${daily?`Find all ${this.data.words.length} words hidden in ${this.challengeMode?'your challenge grid':this.customMode?'your custom grid':'today’s mixed grid'}.`:listedFound?'All five words found. Now solve the clue to uncover the hidden word.':`Find the five words from the first stage in this larger grid.`}</p>
   <p class="helper">${daily?((this.customMode||this.challengeMode)?'Find every word in the grid. Words may run forwards, backwards, vertically or diagonally.':'The words come from an unexpected daily theme. Find them in any direction; there is no campaign key or second stage.'):'Select letters in any order or drag in a straight line. Words may run forwards, backwards, vertically or diagonally.'}</p>
   <div class="word-layout">
    <div class="word-grid-wrap">
     <div class="word-grid" id="word-grid" style="grid-template-columns:repeat(${this.data.search.size},minmax(0,1fr))" role="grid" aria-label="Word search grid">
      ${this.data.search.grid.flatMap((row,r)=>row.map((ch,c)=>
       `<button type="button" class="ws-cell ${this.isFoundCell(r,c)?'found':''} ${this.isHintCell('search',r,c)?'hinted':''}" data-r="${r}" data-c="${c}" role="gridcell" tabindex="${r===0&&c===0?0:-1}" aria-label="${ch}, row ${r+1}, column ${c+1}">${ch}${this.isHintCell('search',r,c)?'<span class="hint-marker" aria-hidden="true">•</span>':''}</button>`
      )).join('')}
     </div>
    </div>
    <aside class="word-list">
     ${this.selectionTools()}
     <h3>Find these words <small>${Math.min(this.foundSearch.size,this.data.words.length)}/${this.data.words.length}</small></h3>
     ${(()=>{const target=this.hintPlan().index;const phaseKey=daily?'daily':'search';return this.data.words.map((word,i)=>{
      const done=this.foundSearch.has(i);
      const step=this.hintStep(phaseKey,i);
      return `<div class="word-item ${done?'done':''} ${!done&&target===i?'hint-target':''}" style="--word:${wordInk(i)}" ${done?'':`data-hint-target="${i}" role="button" tabindex="0" aria-pressed="${target===i}" aria-label="${word}${step>=1?', runs '+this.direction(this.data.search.placements[i]).replace('-',' ')+' from the highlighted tile':''}. Select for hints."`}>
       <span><span class="word-swatch" aria-hidden="true"></span>${[...word].map(ch=>`<span class="word-char">${ch}</span>`).join('')}</span>
       <span>${done?'✓':step>=1?`<span class="word-dir" title="Starts on the highlighted tile">${ARROWS[this.direction(this.data.search.placements[i])]||'•'}</span>`:'—'}</span>
      </div>`;}).join('');})()}
     ${!daily&&listedFound?(()=>{const keyIndex=this.data.words.length;const step=this.hintStep('search',keyIndex);const key=this.data.key;const target=this.hintPlan().index===keyIndex;return `<div class="hidden-word-clue ${target?'hint-target':''}"><span class="eyebrow">HIDDEN WORD · CLUE</span><p>${this.data.keyClue}</p><div class="key-blanks" aria-label="${key.length} letters">${[...key].map((ch,j)=>`<span class="${(step>=1&&j===0)||step>=3?'hint-letter':''}">${(step>=1&&j===0)||step>=3?ch:''}</span>`).join('')}</div><small>${step>=2?'It starts on the highlighted tile and runs '+ARROWS[this.direction(this.data.search.placements[keyIndex])]+'.':'Find the word that fits this clue somewhere in the grid.'}</small></div>`;})():''}
    </aside>
   </div>
   <div class="game-actions">
    <div class="action-left">
     ${this.hintButton()}
     <button class="btn small" data-action="pause">Pause</button>
    </div>
    <div class="action-right">
     <span class="search-progress">${daily?`Find all ${this.data.words.length} words`:listedFound?'One hidden word remains':`Find all five listed words to reveal the clue`}</span>
    </div>
   </div>
  </section>
  <div class="game-meta">
   <span>WORDS FOUND: ${Math.min(this.foundSearch.size,this.data.words.length)}/${this.data.words.length}</span>
   <span>${daily?''+(this.challengeMode?'TIME TRIAL':this.customMode?'CUSTOM PUZZLE':'DAILY MIX')+' · '+this.foundSearch.size+'/'+this.data.words.length:listedFound?'HIDDEN CONNECTION UNLOCKED':'FIND THE FIVE WORDS FIRST'}</span>
  </div>`;
 }

 isHintCell(phase,r,c){
  return this.hintHighlights.some(h=>h.phase===phase&&h.cells.some(([rr,cc])=>rr===r&&cc===c));
 }

 bindCommon() {
  $$('[data-action]',$('#app')).forEach(button=>
   button.addEventListener('click',()=>this.action(button.dataset.action))
  );
  $$('[data-hint-target]',$('#app')).forEach(row=>{
   const choose=()=>{
    const index=Number(row.dataset.hintTarget);
    this.hintTarget=this.hintTarget===index?null:index;
    sound.tap();
    this.render();
    $(`[data-hint-target="${index}"]`)?.focus({preventScroll:true});
   };
   row.addEventListener('click',choose);
   row.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();choose();}});
  });
 }

 bindTheme(){
  this.bindGridInput($('#theme-grid'),'theme');
 }

 bindSearch(){
  this.bindGridInput($('#word-grid'),'search');
 }

 // One pointer pipeline handles mouse, touch and pen.
 // A stationary pointer-up is a tap; actual movement is a drag.
 bindGridInput(grid,phase) {
  let activePointer=null;
  let start=null;
  let path=[];
  let moved=false;
  let lastCell=null;

  // While dragging in the letter grid, a tile only counts once the pointer is near its centre.
  // A diagonal drag passes close to the corners of the two tiles beside it; without this inner
  // zone those tiles would be picked up by accident and the trace would fail.
  const cellAt=(x,y,strict=false)=>{
   const el=document.elementFromPoint(x,y)?.closest(
    phase==='theme'?'.theme-cell':'.ws-cell'
   );
   if(!el||!grid.contains(el))return null;
   if(strict&&phase==='theme'){
    const box=el.getBoundingClientRect();
    const dx=x-(box.left+box.width/2),dy=y-(box.top+box.height/2);
    if(Math.hypot(dx,dy)>Math.min(box.width,box.height)*.42)return null;
   }
   return [Number(el.dataset.r),Number(el.dataset.c)];
  };

  const paint=coords=>{
   $$('.dragging',grid).forEach(el=>el.classList.remove('dragging'));
   coords.forEach(([r,c])=>
    grid.querySelector(`[data-r="${r}"][data-c="${c}"]`)?.classList.add('dragging')
   );
   drawLive(grid,coords.length>1?coords:[],phase==='theme'?'trace':'capsule');
  };

  const reset=()=>{
   activePointer=null;
   start=null;
   path=[];
   lastCell=null;
   moved=false;
   paint([]);
  };

  const acceptPath=()=>{
   if(!moved)return;

   const placements=phase==='theme'
    ?this.data.themePlacements
    :this.data.search.placements;

   const found=phase==='theme'
    ?this.foundTheme
    :this.foundSearch;

   const index=phase==='theme'
    ?this.findThemeMatch(path,true)
    :this.findSearchWord(path);

   if(index!==-1)this.markFound(index,phase,phase==='theme'?this.orientPath(path,this.data.words[index]):path);
   else if(path.length>=3){
    this.wrongGuess(grid,path);
    toast('That selection does not match a word');
   }
  };

  grid.addEventListener('pointerdown',event=>{
   if(event.button!==undefined&&event.button!==0)return;

   const cell=cellAt(event.clientX,event.clientY);
   if(!cell)return;

   activePointer=event.pointerId;
   start=cell;
   lastCell=cell;
   path=[cell];
   moved=false;

   try{grid.setPointerCapture(event.pointerId)}catch{}
  });

  grid.addEventListener('pointermove',event=>{
   if((this.progress.settings.selectionMode||'click')!=='drag')return;
   if(activePointer!==event.pointerId||!start)return;

   const cell=cellAt(event.clientX,event.clientY,true);
   if(!cell||this.sameCell(cell,lastCell))return;

   if(phase==='theme'){
    if(path.length>1&&this.sameCell(cell,path[path.length-2])){
     path.pop();
     lastCell=cell;
     sound.untick(path.length);
    }else{
     const bridge=this.adjacentPath(lastCell,cell);
     if(!bridge)return;
     const additions=bridge.slice(1);
     if(additions.some(point=>path.some(old=>this.sameCell(old,point))))return;
     path.push(...additions);
     lastCell=cell;
     sound.tick(path.length-1);
    }
   }else{
    const candidate=pathBetween(start,cell);
    if(!candidate)return;

    const grew=candidate.length!==path.length;
    path=candidate;
    lastCell=cell;
    if(grew)sound.tick(path.length-1);
   }

   moved=path.length>1;
   paint(path);
  });

  grid.addEventListener('pointerup',event=>{
   if(activePointer!==event.pointerId||!start)return;

   const tapCell=start;

   if((this.progress.settings.selectionMode||'click')==='drag'&&moved)acceptPath();
   else this.selectAnyOrder(tapCell,phase);

   reset();
  });

  grid.addEventListener('pointercancel',event=>{
   if(activePointer===event.pointerId)reset();
  });

  grid.addEventListener('lostpointercapture',event=>{
   if(activePointer===event.pointerId)reset();
  });

  // Arrow keys move between tiles (one tab stop per grid); Enter or Space selects.
  grid.addEventListener('keydown',event=>{
   const moves={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
   const cellEl=event.target.closest('[data-r]');
   if(!cellEl||!moves[event.key])return;
   event.preventDefault();
   const [dr,dc]=moves[event.key];
   const next=grid.querySelector(`[data-r="${Number(cellEl.dataset.r)+dr}"][data-c="${Number(cellEl.dataset.c)+dc}"]`);
   if(next){cellEl.tabIndex=-1;next.tabIndex=0;next.focus();}
  });

  grid.addEventListener('click',event=>{
   // detail === 0 identifies keyboard activation.
   // Pointer taps are handled on pointerup.
   if(event.detail!==0)return;

   const cellEl=event.target.closest(
    phase==='theme'?'.theme-cell':'.ws-cell'
   );

   if(cellEl){
    this.selectAnyOrder(
     [Number(cellEl.dataset.r),Number(cellEl.dataset.c)],
     phase
    );
   }
  });
 }

 sameCell(a,b){
  return a[0]===b[0]&&a[1]===b[1];
 }

 adjacentPath(a,b){
  const dr=b[0]-a[0];
  const dc=b[1]-a[1];
  const steps=Math.max(Math.abs(dr),Math.abs(dc));

  if(!steps||!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc)))return null;

  return Array.from({length:steps+1},(_,i)=>[
   a[0]+Math.sign(dr)*i,
   a[1]+Math.sign(dc)*i
  ]);
 }

 /* Tap mode. Tiles are collected freely; nothing reveals whether a single tile belongs to a word.
  * A selection is checked only once it could be a complete word. */
 selectAnyOrder(cell,phase) {
  const grid=phase==='theme'?$('#theme-grid'):$('#word-grid');
  const key=([r,c])=>`${r},${c}`;
  const selected=this.clickSelection;
  const already=selected.findIndex(point=>key(point)===key(cell));
  if(already>=0)selected.splice(already,1);
  else selected.push(cell);
  if(already<0)sound.tap();

  const match=phase==='theme'
   ?this.findThemeMatch(selected,false)
   :this.findSetMatch(selected);
  if(match!==-1){
   const path=phase==='theme'?orderAsTrace(this.data.themeGrid,selected,this.data.words[match]):this.lineOrder(selected);
   this.clickSelection=[];
   this.markFound(match,phase,path);
   return;
  }

  const max=this.longestRemaining();
  if(selected.length>=max&&selected.length>0){
   this.clickSelection=[];
   toast(`No ${phase==='theme'?'theme ':''}word uses exactly those ${selected.length} tiles`);
   this.wrongGuess(grid,selected);
  }
  this.paintClickSelection(grid);
  this.updateSelectionStatus();
 }

 longestRemaining(){
  const found=this.phase==='theme'?this.foundTheme:this.foundSearch;
  const targetWords=this.phase==='theme'||this.foundSearch.size<this.data.words.length?this.data.words:this.data.searchWords;
  const remaining=targetWords.map((w,i)=>found.has(i)?'':w).filter(Boolean);
  return remaining.length?Math.max(...remaining.map(w=>w.length)):0;
 }

 /* Theme grid: any chain of touching tiles that spells a remaining word counts,
  * not only the path the generator happened to record. */
 findThemeMatch(cells,ordered){
  return this.data.words.findIndex((word,i)=>{
   if(this.foundTheme.has(i)||cells.length!==word.length)return false;
   if(ordered)return isTracePath(this.data.themeGrid,cells,word)||isTracePath(this.data.themeGrid,[...cells].reverse(),word);
   return !!orderAsTrace(this.data.themeGrid,cells,word);
  });
 }
 orientPath(path,word){
  return isTracePath(this.data.themeGrid,path,word)?path:[...path].reverse();
 }

 /* Word search tap mode: the tapped tiles must form one straight, unbroken line that spells a word. */
 sameContent(saved){
  // Chapter words can change between releases; never resume a save against different words.
  if(saved.words!==undefined)return saved.words===(this.data.searchWords||[]).join();
  const grid=this.data.themeGrid;
  return Object.entries(saved.themePaths||{}).every(([i,path])=>
   grid&&path.map(([r,c])=>grid[r]?.[c]).join('')===this.data.words[i]);
 }

 revealGrid(selector){
  // A drag cannot scroll the page, so scroll just far enough that the whole grid is on screen.
  const grid=document.querySelector(selector);
  if(!grid)return;
  const box=grid.getBoundingClientRect();
  const margin=16;
  let delta=0;
  if(box.bottom>window.innerHeight-margin)delta=box.bottom-window.innerHeight+margin;
  if(box.top-delta<margin)delta=box.top-margin;
  if(delta>0){
   // Snap to a clean edge (stage tabs, chapter line or panel) rather than slicing through the title.
   const edge=['.stepper','.game-meta','.panel']
    .map(sel=>document.querySelector(sel)?.getBoundingClientRect().top-8)
    .find(top=>top>=delta&&box.top-top>=margin);
   if(edge!==undefined)delta=edge;
  }
  if(Math.abs(delta)<2)return;
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollBy({top:delta,behavior:reduce?'auto':'smooth'});
 }

 findSetMatch(cells){
  const line=this.lineOrder(cells);
  return line?this.findSearchWord(line):-1;
 }

 /* Order tiles along a straight line (across, down or diagonal) with no gaps, or return null. */
 lineOrder(cells){
  if(cells.length<2)return null;
  const sorted=[...cells].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const dr=sorted[1][0]-sorted[0][0],dc=sorted[1][1]-sorted[0][1];
  if(Math.max(Math.abs(dr),Math.abs(dc))!==1)return null;
  for(let i=1;i<sorted.length;i++){
   if(sorted[i][0]-sorted[i-1][0]!==dr||sorted[i][1]-sorted[i-1][1]!==dc)return null;
  }
  return sorted;
 }

 /* Any straight line that spells an unfound word counts, read either way. This matters when a short
  * word also sits inside a longer one (BEE inside BEETLE): the player may pick either copy. */
 findSearchWord(line){
  const grid=this.data.search.grid;
  const text=line.map(([r,c])=>grid[r][c]).join('');
  const back=[...text].reverse().join('');
  return this.data.searchWords.findIndex((word,index)=>!this.foundSearch.has(index)&&(word===text||word===back));
 }

 wrongGuess(grid,cells){
  this.mistakes++;
  this.streak=0;
  sound.wrong();
  this.flashWrong(grid,cells);
  this.persist();
 }

 /* Finds close together build a streak; every find inside the window adds a small bonus. */
 countStreak(){
  if(this.lastFindAt!=null&&this.seconds-this.lastFindAt<=STREAK_WINDOW)this.streak++;
  else this.streak=1;
  this.lastFindAt=this.seconds;
  this.bestStreak=Math.max(this.bestStreak,this.streak);
  if(this.streak<2)return 0;
  const bonus=Math.min(50,STREAK_POINTS*(this.streak-1));
  this.streakBonus+=bonus;
  return bonus;
 }
 celebrateStreak(bonus){
  if(!bonus)return;
  sound.streak(this.streak);
  floatLabel(this.phase==='theme'?$('#theme-grid'):$('#word-grid'),`Streak ×${this.streak} · +${bonus}`);
 }

 flashWrong(grid,cells){
  if(!grid)return;
  cells.forEach(([r,c])=>{
   const el=grid.querySelector(`[data-r="${r}"][data-c="${c}"]`);
   if(!el)return;
   el.classList.remove('wrong');void el.offsetWidth;el.classList.add('wrong');
   setTimeout(()=>el.classList.remove('wrong'),450);
  });
 }

 paintClickSelection(grid) {
  if(!grid)return;

  $$('.click-selected',grid).forEach(el=>
   el.classList.remove('click-selected')
  );

  this.clickSelection.forEach(([r,c])=>
   grid.querySelector(`[data-r="${r}"][data-c="${c}"]`)?.classList.add('click-selected')
  );
 }

 updateSelectionStatus() {
  const status=$('#selection-status');
  if(!status)return;

  const found=this.phase==='theme'
   ?this.foundTheme
   :this.foundSearch;

  const max=this.longestRemaining();

  status.textContent=`${this.clickSelection.length} / ${max} letters selected`;
 }

 clearSelection() {
  this.clickSelection=[];
  this.paintClickSelection(
   this.phase==='theme'?$('#theme-grid'):$('#word-grid')
  );
  this.updateSelectionStatus();
 }

 markFound(index,phase,path) {
  const found=phase==='theme'?this.foundTheme:this.foundSearch;
  const keyIndex=this.data.dailyMode?-1:this.data.words.length;
  if(phase==='theme')this.themePaths[index]=path||this.data.themePlacements[index];
  else if(path&&!(index===keyIndex&&!this.data.words.every((_,i)=>this.foundSearch.has(i))))this.searchPaths[index]=path;
  const cells=phase==='theme'?this.themePaths[index]:(this.searchPaths[index]||this.data.search.placements[index]);

  if(index===keyIndex&&phase==='search'&&!this.data.words.every((_,i)=>this.foundSearch.has(i))){
   this.clickSelection=[];
   toast('Find all five listed words before attempting the hidden word');
   this.render();
   return;
  }

  found.add(index);
  this.clickSelection=[];
  if(this.hintTarget===index)this.hintTarget=null;
  this.hintHighlights=this.hintHighlights.filter(h=>!(h.phase===phase&&h.wordIndex===index));
  this.justFound={phase,index,cells};
  const bonus=this.countStreak();

  if(this.data.dailyMode&&phase==='search'){
   sound.found();
   if(found.size===this.data.words.length){this.render();this.finish();return;}
   toast(`${this.data.words[index]} found`);
   this.persist();this.render();this.celebrateStreak(bonus);
   return;
  }

  if(index===keyIndex){
   sound.keyFound();
   this.render();
   this.finish();
   return;
  }

  if(phase==='theme'&&found.size===this.data.words.length){
   this.persist();
   this.render();
   sound.stage();
   const notice=document.createElement('div');
   notice.className='stage-complete';
   notice.innerHTML=`<span class="completion-mark">✓</span><strong>Theme complete</strong><div class="stage-words">${this.data.words.map((w,i)=>`<span style="--i:${i};--word:${wordInk(i)}">${w}</span>`).join('')}</div><span>Now find them in the word search…</span>`;
   $('.game-wrap')?.append(notice);
   clearTimeout(this.transitionTimer);
   const advance=()=>{
    if(this.finished||this.phase!=='theme')return;
    if(this.paused){this.transitionTimer=setTimeout(advance,400);return;}
    this.phase='search';
    this.clickSelection=[];
    this.hintTarget=null;
    this.persist();
    this.render();
    this.revealGrid('#word-grid');
    toast('Now find those words in the word search.');
   };
   this.transitionTimer=setTimeout(advance,1700);
   return;
  }

  sound.found();
  if(phase==='search'&&found.size===this.data.words.length){
   this.hintTarget=null;
   toast('Clue revealed. Find the hidden word.');
   setTimeout(()=>sound.hint(),260);
  }else{
   toast(`${this.data.words[index]} found`);
  }
  this.persist();
  this.render();
  this.celebrateStreak(bonus);
 }

 action(action) {
  if(action==='clear-selection'){
   this.clearSelection();
   return;
  }
  if(action==='toggle-selection'){
   this.progress.settings.selectionMode=(this.progress.settings.selectionMode||'click')==='click'?'drag':'click';
   this.clearSelection();
   this.onSave?.();
   this.render();
   toast(this.progress.settings.selectionMode==='drag'?'Drag selection enabled':'Click selection enabled');
   return;
  }

  if(action==='home'){
   this.stopTimer();
   this.onHome();
   return;
  }

  if(action==='pause'){
   if(this.paused)return;
   this.paused=true;
   this.persist();
   $('.game-wrap')?.classList.add('is-paused');
   const resume=()=>{this.paused=false;$('.game-wrap')?.classList.remove('is-paused');};
   modal('Game paused',
    `<p>The timer is stopped at ${formatTime(this.seconds)} and the grid is hidden. Your progress is saved.</p>`,
    [
     {label:'Resume',primary:true,onClick:resume},
     {label:'Save and leave',onClick:()=>{
      this.stopTimer();
      this.onHome();
     }}
    ],
    {onDismiss:resume}
   );
   return;
  }

  if(action==='next'&&this.foundTheme.size!==this.data.words.length){
   toast(`Find all ${this.data.words.length} theme words first (${this.foundTheme.size}/${this.data.words.length} found)`);
   return;
  }
  if(action==='next'&&this.foundTheme.size===this.data.words.length){
   clearTimeout(this.transitionTimer);
   $('.stage-complete')?.remove();
   this.phase='search';
   this.hintTarget=null;
   this.clickSelection=[];
   this.persist();
   this.render();
   toast('Find the five listed words. Then use the clue to discover the hidden word.');
   return;
  }

  if(action==='hint'){
   const plan=this.hintPlan();
   if(plan.index==null){toast('There are no hints left for this stage');return;}
   const {phaseKey,index,step,isKey}=plan;
   const next=step+1;
   this.hintSteps[phaseKey]??={};
   this.hintSteps[phaseKey][index]=next;
   this.hints++;
   this.hintCost+=plan.cost;
   this.hintTarget=index;
   const phase=this.phase==='theme'?'theme':'search';
   const placement=phase==='theme'?this.data.themePlacements[index]:this.data.search.placements[index];
   let cells=[],message='';
   if(phase==='theme'){
    if(next===1)message=`Meaning: ${this.data.clues?.[index]||'shown under the word'}.`;
    if(next===2){cells=placement.slice(0,1);message='First letter shown, and its tile is marked.';}
    if(next===3){cells=placement.slice(0,2);message='Last letter shown, and the first two tiles are marked.';}
    if(next===4){cells=placement;message='The whole route is marked. Trace it to claim the word.';}
   }else if(isKey){
    if(next===1)message='The hidden word’s first letter is shown.';
    if(next===2){cells=placement.slice(0,1);message='Its first tile is marked, with the direction it runs.';}
    if(next===3){cells=placement;message='The hidden word is marked in the grid.';}
   }else{
    if(next===1){cells=placement.slice(0,1);message='Its first tile is marked. The arrow shows which way it runs.';}
    if(next===2){cells=placement;message='The whole word is marked in the grid.';}
   }
   this.hintHighlights=this.hintHighlights.filter(h=>!(h.phase===phase&&h.wordIndex===index));
   if(cells.length)this.hintHighlights.push({phase,wordIndex:index,cells});
   this.streak=0;
   sound.hint();
   this.persist();
   this.render();
   toast(message+` −${plan.cost} pts`);
   return;
  }

  if(action==='finish'&&this.foundSearch.size===this.data.searchWords.length){
   this.finish();
  }
 }

 isFoundCell(r,c) {
  return [...this.foundSearch].some(index=>
   (this.searchPaths[index]||this.data.search.placements[index]).some(([rr,cc])=>rr===r&&cc===c)
  );
 }

 findPlacementIndex(path,placements,found) {
  const canonical=coords=>coords.map(([r,c])=>`${r},${c}`).join('|');

  const selected=canonical(path);
  const reversed=canonical([...path].reverse());

  return placements.findIndex((placement,index)=>
   !found.has(index)&&
   (canonical(placement)===selected||canonical(placement)===reversed)
  );
 }

 finish() {
  this.stopTimer();
  clearTimeout(this.transitionTimer);
  this.finished=true;
  const d=this.data;
  const campaign=!d.dailyMode;
  // Accuracy counts wrong guesses; hints are charged by what they revealed.
  const correct=d.words.length*(d.dailyMode?1:2)+(d.dailyMode?0:1);
  const accuracy=Math.round(correct/(correct+this.mistakes)*100);
  const accuracyPoints=accuracy*4;
  const timePoints=Math.max(0,300-Math.floor(this.seconds/3));
  const hintPenalty=this.hintCost;
  const streakPoints=this.streakBonus;
  const baseScore=600+accuracyPoints+timePoints+streakPoints-hintPenalty;
  const multiplier=(this.customMode||this.challengeMode)?1:d.dailyMode?1.25:d.stars===3?2:d.stars===2?1.5:1;
  const score=Math.max(100,Math.round(baseScore*multiplier));
  const stars=campaign?earnedStars({hintCost:this.hintCost,accuracy,seconds:this.seconds,difficultyStars:d.stars}):0;

  const result={
   score,
   customChallenge:this.customMode,
   challengeMode:this.challengeMode,
   challengeTarget:this.challengeTarget,
   targetMet:this.challengeMode?this.seconds<=this.challengeTarget:false,
   customId:this.customId,
   seconds:this.seconds,
   hints:this.hints,
   hintCost:this.hintCost,
   mistakes:this.mistakes,
   accuracy,
   earnedStars:stars,
   bestStreak:this.bestStreak,
   key:d.key,stars:d.stars||0,
   dailyChallenge:this.dailyChallenge||null,dailyDate:this.dailyDate||null,theme:d.theme
  };

  this.onComplete(this.level,result);
  const rewards=result.rewards||{};
  const rank=rewards.rankAfter;
  const rankUp=rank&&rewards.rankBefore&&rank.index>rewards.rankBefore.index;
  const label=this.challengeMode?'TIME TRIAL':this.customMode?'CUSTOM PUZZLE':d.dailyMode?'DAILY CHALLENGE · '+this.dailyChallenge:d.groupTitle+' · CHAPTER '+d.chapter;
  const summary=this.challengeMode?(result.targetMet?'You beat the time target.':'You finished. Try again to beat the target.'):this.customMode?'You completed your custom word search.':d.dailyMode?'You cleared today’s seven-word daily mix.':`You finished “${d.title}” and found the hidden word.`;
  const feedback=this.challengeMode?(result.targetMet?'Target achieved · '+this.challengeTarget+' seconds.':'Target missed · '+this.challengeTarget+' seconds.'):this.customMode?'Custom puzzle results are saved locally and do not affect campaign points.':d.dailyMode?(result.earned>0?'Daily score added to your account.':'Practice replay · your original daily score is unchanged.'):result.earned>0?'Personal best improved · +'+result.earned.toLocaleString()+' account points.':'Personal best unchanged · beat your previous score to earn more points.';

  modal(campaign?'Chapter complete':this.challengeMode?'Challenge complete':'Puzzle complete',`
   <div class="eyebrow">${label}</div>
   ${campaign?`<div class="star-row" aria-label="${stars} of 3 stars">${[0,1,2].map(i=>`<span class="earned-star ${i<stars?'on':''}" style="--i:${i}">★</span>`).join('')}</div>`:'<div class="completion-mark">✓</div>'}
   <div class="result-score"><span id="score-count">${score.toLocaleString()}</span> <small>PTS</small></div>
   <p>${summary}</p>
   <p class="score-feedback">${feedback}</p>
   <div class="result-details">
    <div><strong>${formatTime(this.seconds)}</strong><span>Time</span></div>
    <div><strong>${accuracy}%</strong><span>Accuracy</span></div>
    <div><strong>${this.hints}</strong><span>Hints</span></div>
    <div><strong>×${Math.max(1,this.bestStreak)}</strong><span>Best streak</span></div>
   </div>
   <div class="score-breakdown"><span>Base score <strong>600</strong></span><span>Accuracy <strong>+${accuracyPoints}</strong></span><span>Time bonus <strong>+${timePoints}</strong></span><span>Streak bonus <strong>+${streakPoints}</strong></span><span>Hints <strong>−${hintPenalty}</strong></span><span>Multiplier <strong>×${multiplier.toFixed(2)}</strong></span></div>
   ${campaign&&stars<3?`<p class="star-rule">${starRule(d.stars)}</p>`:''}
   ${campaign?`<p class="bridge-reveal"><span class="eyebrow">Hidden word</span><strong>${d.key}</strong></p>`:''}
   ${rank?`<div class="rank-block ${rankUp?'rank-up':''}"><div class="rank-line"><span>${rankUp?'NEW RANK · ':'RANK · '}<strong>${rank.name}</strong></span><span>${rank.nextName?rank.toNext.toLocaleString()+' pts to '+rank.nextName:'Top rank reached'}</span></div><div class="progress-track"><div class="progress-fill" style="width:${Math.round((rewards.rankBefore&&!rankUp?rewards.rankBefore.progress:0)*100)}%" data-to="${Math.round(rank.progress*100)}"></div></div></div>`:''}
   ${rewards.newBadges?.length?`<div class="new-badges"><span class="eyebrow">ACHIEVEMENT UNLOCKED</span>${rewards.newBadges.map((b,i)=>`<span class="badge-chip" style="--i:${i}"><b>${b.symbol}</b>${b.name}</span>`).join('')}</div>`:''}
   ${rewards.collection?`<div class="epilogue"><span class="eyebrow">COLLECTION COMPLETE · ${rewards.collection.title}</span><p>${rewards.collection.epilogue}</p></div>`:''}`,
   (d.dailyMode||this.customMode||this.challengeMode)
    ?[{label:'Back to menu',primary:true,onClick:()=>this.onHome()}]
    :[
     ...(this.onNext&&this.onNext.available(this.level)?[{label:'Next chapter →',primary:true,onClick:()=>this.onNext(this.level)}]:[]),
     {label:'Chapters',primary:!(this.onNext&&this.onNext.available(this.level)),onClick:()=>this.onChapters?this.onChapters(d.groupIndex):this.onHome()},
     {label:'Replay',onClick:()=>this.start(this.level,{fresh:true})}
    ],
   {dismissible:false}
  );

  // Celebrate in sequence: fanfare, score count-up, stars stamping in, rank bar filling, badges.
  sound.finish();
  confetti((d.dailyMode?d.words.join(''):d.words.join('')+d.key));
  countUp($('#score-count'),score,1000);
  if(campaign)[0,1,2].forEach(i=>{if(i<stars)setTimeout(()=>sound.star(i),650+i*280);});
  const fill=$('.rank-block .progress-fill');
  if(fill)setTimeout(()=>{fill.style.width=fill.dataset.to+'%';},500);
  if(rewards.newBadges?.length||rankUp)setTimeout(()=>sound.unlock(),650+stars*280+250);
 }

 destroy(){
  document.querySelector('.coach')?.remove();
  document.querySelectorAll('.coach-target').forEach(el=>el.classList.remove('coach-target'));
  this.stopTimer();
  clearTimeout(this.transitionTimer);
  document.removeEventListener('visibilitychange',this.onVisibility);
 }
}
