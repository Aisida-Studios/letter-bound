
import {generateLevel,generateDailyChallenge,isTracePath,orderAsTrace} from './puzzleGenerator.js?v=20261129-2016-words';
import {pathBetween} from './wordSearch.js?v=20261129-2016-words';
import {$,$$,toast,modal,formatTime} from './ui.js?v=20261129-2016-words';

export class Game {
 constructor({progress,onComplete,onHome,onSave,onNext,onChapters,difficulty='auto'}) {
  Object.assign(this,{progress,onComplete,onHome,onSave,onNext,onChapters,difficulty});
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
   this.hintSteps=saved.hintSteps||{theme:{},search:{},daily:{}};
   this.hintHighlights=saved.hintHighlights||[];
   this.mistakes=saved.mistakes||0;
   this.seconds=saved.seconds||0;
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
   themePaths:this.themePaths,searchPaths:this.searchPaths,hints:this.hints,hintNotes:this.hintNotes,hintSteps:this.hintSteps,hintHighlights:this.hintHighlights,mistakes:this.mistakes,seconds:this.seconds};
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
     <h1>${d.theme}</h1>
     <p>${this.challengeMode?'Beat the '+this.challengeTarget+'-second target. Your result is saved locally.':this.customMode?'A puzzle made by you or shared by another player.':d.dailyMode?'Seven unexpected words. One fresh grid. A new challenge every day.':'Find the theme words, then uncover the hidden bridge word.'}</p>
     ${this.challengeMode?'<div class="daily-rule">TIME TRIAL · TARGET '+this.challengeTarget+' SECONDS</div>':this.customMode?'<div class="daily-rule">CUSTOM WORD SEARCH · PRACTICE SCORE</div>':d.dailyMode?'<div class="daily-rule">DAILY MIX · NO CAMPAIGN KEYS · PERSONAL BEST SCORE</div>':`<div class="level-rating">${'★'.repeat(d.stars)}${'☆'.repeat(3-d.stars)} <span>${d.difficulty} · ×${d.stars===1?'1.0':d.stars===2?'1.5':'2.0'} score</span></div>`}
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
 }

 slots() {
  return `<div class="answer-list">${this.data.words.map((word,i)=>{
   const found=this.foundTheme.has(i);
   return `<div class="answer-row ${found?'solved':''}">
    <span class="answer-length">${word.length}</span>
    <div class="answer-boxes">${[...word].map((ch,j)=>
     `<span class="answer-box">${found?ch:''}</span>`
    ).join('')}</div>
    <span class="answer-status">${found?'✓':''}</span>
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
   <p class="instruction">Find the ${this.data.words.length} words that match the theme.</p>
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
     ${this.hintNotes.length?`<div class="hint-notes"><strong>HINTS</strong>${this.hintNotes.map(note=>`<p>${note}</p>`).join('')}</div>`:''}
    </aside>
   </div>
   <div class="game-actions">
    <div class="action-left">
     <button class="btn small" data-action="hint">Hint <span class="hint-count">${this.hintLimit()-this.hints} left</span></button>
     <button class="btn small" data-action="pause">Pause</button>
    </div>
    <div class="action-right">
     <button class="btn primary" data-action="next" ${this.foundTheme.size!==this.data.words.length?'disabled':''}>Find them in the word search →</button>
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
     ${this.data.words.map((word,i)=>`
      <div class="word-item ${this.foundSearch.has(i)?'done':''}">
       <span>${[...word].map(ch=>`<span class="word-char">${ch}</span>`).join('')}</span>
       <span>${this.foundSearch.has(i)?'✓':'—'}</span>
      </div>
     `).join('')}
     ${!daily&&listedFound?`<div class="hidden-word-clue"><span class="eyebrow">HIDDEN WORD · CLUE</span><p>${this.data.keyClue}</p><small>Find the word that fits this clue somewhere in the grid.</small></div>`:''}
     ${this.hintNotes.length?`<div class="hint-notes"><strong>HINTS</strong>${this.hintNotes.map(note=>`<p>${note}</p>`).join('')}</div>`:''}
    </aside>
   </div>
   <div class="game-actions">
    <div class="action-left">
     <button class="btn small" data-action="hint">Hint <span class="hint-count">${this.hintLimit()-this.hints} left</span></button>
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

 hintLimit(){
  // Generous, tiered clues: players can ask for a nudge or reveal most of a route.
  return this.data.difficulty==='Easy'?12:this.data.difficulty==='Medium'?10:this.data.difficulty==='Hard'?8:10;
 }

 isHintCell(phase,r,c){
  return this.hintHighlights.some(h=>h.phase===phase&&h.cells.some(([rr,cc])=>rr===r&&cc===c));
 }

 bindCommon() {
  $$('[data-action]',$('#app')).forEach(button=>
   button.addEventListener('click',()=>this.action(button.dataset.action))
  );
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
    this.mistakes++;
    toast('That selection does not match a word');
    this.beep(180);
    this.persist();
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
     this.beep(360);
    }else{
     const bridge=this.adjacentPath(lastCell,cell);
     if(!bridge)return;
     const additions=bridge.slice(1);
     if(additions.some(point=>path.some(old=>this.sameCell(old,point))))return;
     path.push(...additions);
     lastCell=cell;
     this.beep(460);
    }
   }else{
    const candidate=pathBetween(start,cell);
    if(!candidate)return;

    path=candidate;
    lastCell=cell;
    this.beep(460);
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
  this.beep(already>=0?0:520);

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
   this.mistakes++;
   this.clickSelection=[];
   this.beep(180);
   toast(`No ${phase==='theme'?'theme ':''}word uses exactly those ${selected.length} tiles`);
   this.flashWrong(grid,selected);
   this.persist();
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
  if(phase==='theme')this.themePaths[index]=path||this.data.themePlacements[index];
  else if(path&&!(index===this.data.words.length&&!this.data.dailyMode&&!this.data.words.every((_,i)=>this.foundSearch.has(i))))this.searchPaths[index]=path;

  if(this.data.dailyMode&&phase==='search'){
   found.add(index);this.clickSelection=[];this.beep(660);
   if(found.size===this.data.words.length)this.finish();else{toast(`${this.data.words[index]} found`);this.render();}
   return;
  }

  if(phase==='search'&&index===this.data.words.length){
   const allListed=this.data.words.every((_,i)=>this.foundSearch.has(i));
   if(!allListed){
    this.clickSelection=[];
    toast('Find all five listed words before attempting the hidden word');
    this.render();
    return;
   }
   found.add(index);
   this.clickSelection=[];
   this.beep(880);
   this.finish();
   return;
  }

  found.add(index);
  this.clickSelection=[];
  this.beep(phase==='theme'?620:660);

  if(phase==='theme'&&found.size===this.data.words.length){
   this.persist();
   this.render();
   const notice=document.createElement('div');
   notice.className='stage-complete';
   notice.innerHTML='<span class="completion-mark">✓</span><strong>Theme complete</strong><span>Moving to the word search…</span>';
   $('.game-wrap')?.append(notice);
   this.beep(880);
   clearTimeout(this.transitionTimer);
   this.transitionTimer=setTimeout(()=>{
    if(this.finished||this.phase!=='theme')return;
    this.phase='search';
    this.clickSelection=[];
    this.persist();
    this.render();
    this.revealGrid('#word-grid');
    toast('Now find those words in the word search.');
   },1350);
   return;
  }
  if(phase==='search'&&found.size===this.data.words.length){
   toast('Clue revealed. Find the hidden connection.');
  }else{
   toast(`${this.data.words[index]} found`);
  }
  this.persist();
  this.render();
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

  if(action==='next'&&this.foundTheme.size===this.data.words.length){
   this.phase='search';
   this.clickSelection=[];
   this.persist();
   this.render();
   toast('Find the five listed words. Then use the clue to discover the hidden word.');
   return;
  }

  if(action==='hint'){
   if(this.hints>=this.hintLimit()){
    toast('You have used all available hints for this puzzle');
    return;
   }

   const phaseKey=this.data.dailyMode?'daily':this.phase;
   const found=this.phase==='theme'?this.foundTheme:this.foundSearch;
   const allListed=this.data.words.every((_,i)=>this.foundSearch.has(i));
   const targetIndex=this.data.dailyMode
    ?this.data.words.findIndex((_,i)=>!this.foundSearch.has(i))
    :this.phase==='theme'
     ?this.data.words.findIndex((_,i)=>!this.foundTheme.has(i))
     :allListed?this.data.words.length:this.data.words.findIndex((_,i)=>!this.foundSearch.has(i));
   if(targetIndex<0){toast('There are no words left to hint');return;}

   const word=targetIndex===this.data.words.length?this.data.key:this.data.words[targetIndex];
   const placement=this.phase==='theme'
    ?this.data.themePlacements[targetIndex]
    :this.data.search.placements[targetIndex];
   if(!word||!placement){toast('No hint is available for this selection');return;}

   const step=(this.hintSteps[phaseKey][targetIndex]||0)+1;
   if(step>4){toast('You have already seen every hint for this word');return;}
   this.hintSteps[phaseKey][targetIndex]=step;
   this.hints++;

   const [r,c]=placement[0];
   const direction=placement.length>1?(()=>{
    const dr=placement[1][0]-r,dc=placement[1][1]-c;
    if(dr===0)return dc>0?'right':'left';
    if(dc===0)return dr>0?'down':'up';
    return dr>0?(dc>0?'down-right':'down-left'):(dc>0?'up-right':'up-left');
   })():'';
   let message='';
   if(step===1)message=`The word has ${word.length} letters and begins with “${word[0]}”.`;
   if(step===2)message=`Its first letter is at row ${r+1}, column ${c+1}.`;
   if(step===3)message=this.phase==='theme'
    ?`Start at row ${r+1}, column ${c+1}. The next letter is “${word[1]}”; remember, the path can turn.`
    :`Start at row ${r+1}, column ${c+1} and follow the line ${direction}. The word ends with “${word.at(-1)}”.`;
   if(step===4)message=`Strong hint: the highlighted letters show the ${this.phase==='theme'?'full path':'full word location'} for “${word}”.`;

   const cells=step===2?placement.slice(0,1):step===3?placement.slice(0,2):step===4?placement:this.phase==='theme'?[]:[];
   this.hintHighlights=this.hintHighlights.filter(h=>!(h.phase===(this.phase==='theme'?'theme':'search')&&h.wordIndex===targetIndex));
   if(cells.length)this.hintHighlights.push({phase:this.phase==='theme'?'theme':'search',wordIndex:targetIndex,cells});
   this.hintNotes.push(`${word}: ${message}`);
   this.persist();
   this.render();
   toast('Hint added — see the HINTS panel and highlighted grid.');
   return;
  }

  if(action==='finish'&&this.foundSearch.size===this.data.searchWords.length){
   this.finish();
  }
 }

 beep(frequency) {
  if(!frequency||!this.progress.settings.sound)return;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   this.audio??=new Audio();
   if(this.audio.state==='suspended')this.audio.resume();
   const notes=frequency>=880?[frequency,frequency*1.25,frequency*1.5]
    :frequency>=600?[frequency,frequency*1.2]
    :[frequency];
   notes.forEach((note,index)=>{
    const oscillator=this.audio.createOscillator();
    const gain=this.audio.createGain();
    const start=this.audio.currentTime+index*.075;
    oscillator.type=frequency>=600?'sine':'triangle';
    oscillator.frequency.setValueAtTime(note,start);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(.045,start+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,start+.16);
    oscillator.connect(gain);
    gain.connect(this.audio.destination);
    oscillator.start(start);
    oscillator.stop(start+.17);
   });
  }catch{}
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

  this.finished=true;
  // Accuracy counts wrong guesses; hints are charged separately.
  const correct=this.data.words.length*(this.data.dailyMode?1:2)+(this.data.dailyMode?0:1);
  const accuracy=Math.round(correct/(correct+this.mistakes)*100);
  const accuracyPoints=accuracy*4;
  const timePoints=Math.max(0,300-Math.floor(this.seconds/3));
  const hintPenalty=this.hints*60;
  const baseScore=600+accuracyPoints+timePoints-hintPenalty;
  const multiplier=(this.customMode||this.challengeMode)?1:this.data.dailyMode?1.25:this.data.stars===3?2:this.data.stars===2?1.5:1;
  const score=Math.max(100,Math.round(baseScore*multiplier));

  const result={
   score,
   customChallenge:this.customMode,
   challengeMode:this.challengeMode,
   challengeTarget:this.challengeTarget,
   targetMet:this.challengeMode?this.seconds<=this.challengeTarget:false,
   customId:this.customId,
   seconds:this.seconds,
   hints:this.hints,
   mistakes:this.mistakes,
   accuracy,
   key:this.data.key,stars:this.data.stars||0,
   dailyChallenge:this.dailyChallenge||null,dailyDate:this.dailyDate||null,theme:this.data.theme
  };

  this.onComplete(this.level,result);

  modal(this.challengeMode?'Challenge complete':'Puzzle complete',`
   <div class="completion-mark">✓</div>
   <div class="eyebrow">${this.challengeMode?'TIME TRIAL':this.customMode?'CUSTOM PUZZLE':this.data.dailyMode?'DAILY CHALLENGE · '+this.dailyChallenge:this.data.groupTitle+' · CHAPTER '+this.data.chapter}</div>
   <div class="result-score">${score.toLocaleString()} <small>PTS</small></div>
   <p>${this.challengeMode?(result.targetMet?'You beat the time target.':'You completed the challenge; try again to beat the target.'):this.customMode?'You completed your custom word search.':this.data.dailyMode?'You cleared today’s seven-word daily mix.':'You solved the chapter and discovered its hidden bridge word.'}</p>
   <p class="score-feedback">${this.challengeMode?(result.targetMet?'Target achieved · '+this.challengeTarget+' seconds.':'Target missed · '+this.challengeTarget+' seconds.'):this.customMode?'Custom puzzle results are saved locally and do not affect campaign points.':this.data.dailyMode?(result.earned>0?'Daily score added to your account.':'Practice replay · your original daily score is unchanged.') :result.earned>0?'Personal best improved · +'+result.earned.toLocaleString()+' account points.':'Personal best unchanged · beat your previous score to earn more points.'}</p>
   <div class="result-details">
    <div><strong>${formatTime(this.seconds)}</strong><span>Time</span></div>
    <div><strong>${accuracy}%</strong><span>Accuracy</span></div>
    <div><strong>${this.hints}</strong><span>Hints</span></div>
   </div>
   <div class="score-breakdown"><span>Base score <strong>600</strong></span><span>Accuracy <strong>+${accuracyPoints}</strong></span><span>Time bonus <strong>+${timePoints}</strong></span><span>Hints <strong>−${hintPenalty}</strong></span><span>Multiplier <strong>×${multiplier.toFixed(2)}</strong></span></div>
   ${this.data.dailyMode?'':`<p class="bridge-reveal"><span class="eyebrow">Bridge word</span><strong>${this.data.key}</strong></p>`}`,
   (this.data.dailyMode||this.customMode||this.challengeMode)
    ?[{label:'Back to menu',primary:true,onClick:()=>this.onHome()}]
    :[
     ...(this.onNext&&this.onNext.available(this.level)?[{label:'Next chapter →',primary:true,onClick:()=>this.onNext(this.level)}]:[]),
     {label:'Chapters',primary:!(this.onNext&&this.onNext.available(this.level)),onClick:()=>this.onChapters?this.onChapters(this.data.groupIndex):this.onHome()},
     {label:'Replay',onClick:()=>this.start(this.level)}
    ],
   {dismissible:false}
  );
 }

 destroy(){
  this.stopTimer();
  clearTimeout(this.transitionTimer);
  document.removeEventListener('visibilitychange',this.onVisibility);
  this.audio?.close?.();
 }
}
