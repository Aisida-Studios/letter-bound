
import {generateLevel,generateDailyChallenge} from './puzzleGenerator.js';
import {pathBetween} from './wordSearch.js';
import {$,$$,toast,modal,formatTime} from './ui.js';

export class Game {
 constructor({progress,onComplete,onHome,onSave,difficulty='auto'}) {
  Object.assign(this,{progress,onComplete,onHome,onSave,difficulty});
  this.timer=null;
 }

 start(level,options={}) {
  this.stopTimer();
  this.dailyChallenge=options.dailyChallenge||null;
  this.level=level;
  this.data=this.dailyChallenge?generateDailyChallenge(options.dailyDate):generateLevel(level);
  this.dailyDate=options.dailyDate||null;
  this.phase=this.dailyChallenge?'search':'theme';
  this.foundTheme=new Set();
  this.foundSearch=new Set();
  this.hints=0;
  this.seconds=0;
  this.clickSelection=[];
  this.paused=false;
  this.render();
  this.timer=setInterval(()=>{
   if(!this.paused){
    this.seconds++;
    const el=$('#timer');
    if(el)el.textContent=formatTime(this.seconds);
   }
  },1000);
 }

 stopTimer(){
  if(this.timer){
   clearInterval(this.timer);
   this.timer=null;
  }
 }

 render() {
  const d=this.data;
  $('#top-level').textContent=this.data.dailyMode?'DAILY '+String(this.dailyChallenge).padStart(3,'0'):'CHAPTER '+String(this.level).padStart(2,'0');
  $('#app').innerHTML=`
   <div class="game-wrap ${this.data.dailyMode?'daily-mode':''}">
    <button class="back-btn" data-action="home">← Back to menu</button>
    <div class="game-heading">
     <div class="eyebrow">${d.dailyMode?'LETTERBOUND DAILY · '+d.challengeTitle:d.groupTitle+' · CHAPTER '+d.chapter+' · '+d.difficulty}</div>
     <h1>${d.theme}</h1>
     <p>${d.dailyMode?'Seven unexpected words. One fresh grid. A new challenge every day.':'Find the theme words, then uncover the hidden bridge word.'}</p>
     ${d.dailyMode?'<div class="daily-rule">DAILY MIX · NO CAMPAIGN KEYS · PERSONAL BEST SCORE</div>':`<div class="level-rating">${'★'.repeat(d.stars)}${'☆'.repeat(3-d.stars)} <span>${d.difficulty} · ×${d.stars===1?'1.0':d.stars===2?'1.5':'2.0'} score</span></div>`}
    </div>
    ${d.dailyMode?'<div class="stepper"><span class="step active">DAILY WORD HUNT</span></div>':`<div class="stepper"><span class="step ${this.phase==='theme'?'active':''}">01 · THEME GRID</span><span class="step ${this.phase==='search'?'active':''}">02 · WORD SEARCH</span></div>`}
    <div class="game-meta">
     <span>${d.dailyMode?'DAILY CHALLENGE '+String(this.dailyChallenge).padStart(3,'0'):'CHAPTER '+String(this.level).padStart(2,'0')+' / '+d.theme.toUpperCase()}</span>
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
   <span id="selection-status" aria-live="polite">${mode==='click'?'Tap letters in any order':'Drag through neighbouring letters'} · 0/${max} selected</span>
   <div class="selection-controls"><button class="btn small mode-toggle" data-action="toggle-selection">${mode==='click'?'Switch to drag':'Switch to click'}</button><button class="btn small" data-action="clear-selection">Clear</button></div>
  </div>`;
 }

 themeMarkup() {
  return `<section class="panel">
   <p class="instruction">Find the ${this.data.words.length} words that match the theme.</p>
   <p class="helper">Tap each letter once, in any order, or drag through neighbouring letters. Repeated letters must use different tiles. Different words may share tiles.</p>
   <div class="theme-layout">
    <div class="letter-grid theme-grid" id="theme-grid" style="grid-template-columns:repeat(${this.data.themeGrid.length},minmax(0,1fr))" role="grid" aria-label="Themed letter grid">
     ${this.data.themeGrid.flatMap((row,r)=>row.map((ch,c)=>{
      const sharedCount=this.data.themePlacements.filter(p=>
       p.some(([rr,cc])=>rr===r&&cc===c)
      ).length;
      const belongsToFound=this.data.themePlacements.some((p,i)=>
       this.foundTheme.has(i)&&p.some(([rr,cc])=>rr===r&&cc===c)
      );
      const sharedBadge=sharedCount>1
       ?`<span class="tile-overlap-badge" aria-hidden="true">${sharedCount}</span>`
       :'';
      const sharedLabel=sharedCount>1?`, shared by ${sharedCount} words`:'';
      return `<button type="button" class="letter-cell theme-cell ${belongsToFound?'selected':''}" data-r="${r}" data-c="${c}" role="gridcell" aria-label="${ch}, row ${r+1}, column ${c+1}${sharedLabel}">${ch}${sharedBadge}</button>`;
     })).join('')}
    </div>
    <aside class="answer-panel">
     ${this.selectionTools()}
     <div class="answer-heading">THEME WORDS <span>${this.foundTheme.size}/${this.data.words.length}</span></div>
     ${this.slots()}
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
   <p class="instruction">${daily?'Find all seven words hidden in today’s mixed grid.':listedFound?'All five words found. Now solve the clue to uncover the hidden word.':'Find the five words from the first stage in this larger grid.'}</p>
   <p class="helper">${daily?'The words come from an unexpected daily theme. Find them in any direction; there is no campaign key or second stage.':'Select letters in any order or drag in a straight line. Words may run forwards, backwards, vertically or diagonally.'}</p>
   <div class="word-layout">
    <div class="word-grid-wrap">
     <div class="word-grid" id="word-grid" style="grid-template-columns:repeat(${this.data.search.size},minmax(0,1fr))" role="grid" aria-label="Word search grid">
      ${this.data.search.grid.flatMap((row,r)=>row.map((ch,c)=>
       `<button type="button" class="ws-cell ${this.isFoundCell(r,c)?'found':''}" data-r="${r}" data-c="${c}" role="gridcell" aria-label="${ch}, row ${r+1}, column ${c+1}">${ch}</button>`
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
    </aside>
   </div>
   <div class="game-actions">
    <div class="action-left">
     <button class="btn small" data-action="hint">Hint <span class="hint-count">${this.hintLimit()-this.hints} left</span></button>
     <button class="btn small" data-action="pause">Pause</button>
    </div>
    <div class="action-right">
     <span class="search-progress">${daily?'Find all seven words':listedFound?'One hidden word remains':'Find all five listed words to reveal the clue'}</span>
    </div>
   </div>
  </section>
  <div class="game-meta">
   <span>WORDS FOUND: ${Math.min(this.foundSearch.size,this.data.words.length)}/${this.data.words.length}</span>
   <span>${daily?'DAILY MIX · '+this.foundSearch.size+'/'+this.data.words.length:listedFound?'HIDDEN CONNECTION UNLOCKED':'FIND THE FIVE WORDS FIRST'}</span>
  </div>`;
 }

 hintLimit(){
  return this.data.difficulty==='Easy'?4:this.data.difficulty==='Medium'?3:2;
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

  const cellAt=(x,y)=>{
   const el=document.elementFromPoint(x,y)?.closest(
    phase==='theme'?'.theme-cell':'.ws-cell'
   );
   return el&&grid.contains(el)
    ?[Number(el.dataset.r),Number(el.dataset.c)]
    :null;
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

   const index=this.findPlacementIndex(path,placements,found);

   if(index!==-1)this.markFound(index,phase);
   else{
    toast('That selection does not match a word');
    this.beep(180);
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

   const cell=cellAt(event.clientX,event.clientY);
   if(!cell||this.sameCell(cell,lastCell))return;

   if(phase==='theme'){
    const bridge=this.adjacentPath(lastCell,cell);
    if(!bridge)return;

    const additions=bridge.slice(1);

    if(additions.some(point=>path.some(old=>this.sameCell(old,point))))return;

    path.push(...additions);
    lastCell=cell;
   }else{
    const candidate=pathBetween(start,cell);
    if(!candidate)return;

    path=candidate;
    lastCell=cell;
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

 selectAnyOrder(cell,phase) {
  const placements=phase==='theme'
   ?this.data.themePlacements
   :this.data.search.placements;

  const found=phase==='theme'
   ?this.foundTheme
   :this.foundSearch;

  const grid=phase==='theme'
   ?$('#theme-grid')
   :$('#word-grid');

  const key=([r,c])=>`${r},${c}`;
  const selected=this.clickSelection;

  const already=selected.findIndex(point=>key(point)===key(cell));

  // A physical tile can only be selected once in one attempt.
  // Tapping it again removes it. Found words do not lock their tiles.
  if(already>=0)selected.splice(already,1);
  else selected.push(cell);

  // Keep only selections that are part of at least one remaining word.
  const candidates=placements.map((placement,index)=>({placement,index})).filter(({placement,index})=>
   !found.has(index)&&
   placement.length>=selected.length&&
   selected.every(point=>placement.some(candidate=>key(candidate)===key(point)))
  );

  if(!candidates.length&&selected.length){
   // If the latest tile can begin another word, keep it as a fresh start.
   const canStart=placements.some((placement,index)=>
    !found.has(index)&&placement.some(point=>key(point)===key(cell))
   );

   this.clickSelection=canStart?[cell]:[];
   this.beep(180);
   toast('Those tiles do not belong to the same word');
  }else{
   this.clickSelection=selected;
  }

  this.paintClickSelection(grid);

  const active=this.clickSelection;

  // Match exact grid coordinates, not just the letters.
  // This prevents false positives and requires separate tiles for repeated letters.
  const match=placements.findIndex((placement,index)=>
   !found.has(index)&&
   placement.length===active.length&&
   active.length>0&&
   active.every(point=>placement.some(candidate=>key(candidate)===key(point)))
  );

  if(match!==-1){
   this.clickSelection=[];
   this.markFound(match,phase);
   return;
  }

  this.updateSelectionStatus();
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

  const targetWords=this.phase==='theme'||this.foundSearch.size<this.data.words.length?this.data.words:this.data.searchWords;
  const remaining=targetWords.filter((_,i)=>!found.has(i));
  const max=remaining.length?Math.max(...remaining.map(word=>word.length)):0;

  status.textContent=`${this.clickSelection.length} / ${max} letters selected`;
 }

 clearSelection() {
  this.clickSelection=[];
  this.paintClickSelection(
   this.phase==='theme'?$('#theme-grid'):$('#word-grid')
  );
  this.updateSelectionStatus();
 }

 markFound(index,phase) {
  const found=phase==='theme'?this.foundTheme:this.foundSearch;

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

  if(phase==='search'&&found.size===this.data.words.length){
   toast('Clue revealed. Find the hidden connection.');
  }else{
   toast(`${this.data.words[index]} found`);
  }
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
   this.paused=true;

   modal('Game paused',
    '<p>Your progress on this puzzle is still here. The timer is paused.</p>',
    [
     {label:'Resume',primary:true,onClick:()=>this.paused=false},
     {label:'Leave level',onClick:()=>{
      this.stopTimer();
      this.onHome();
     }}
    ]
   );
   return;
  }

  if(action==='next'&&this.foundTheme.size===this.data.words.length){
   this.phase='search';
   this.clickSelection=[];
   this.render();
   toast('Find the five listed words. Then use the clue to discover the hidden word.');
   return;
  }

  if(action==='hint'){
   if(this.hints>=this.hintLimit()){
    toast('No hints remaining');
    return;
   }

   this.hints++;

   if(this.data.dailyMode){
    const index=this.data.words.findIndex((_,i)=>!this.foundSearch.has(i));
    const placement=this.data.search.placements[index];
    if(placement){const [r,c]=placement[0],word=this.data.words[index],stage=(this.hints-1)%3;toast(stage===0?`“${word[0]}” starts near row ${r+1}, column ${c+1}.`:stage===1?`The word has ${word.length} letters.`:`Look near row ${r+1}, column ${c+1}; the word ends in “${word.at(-1)}”.`);}
   }else if(this.phase==='theme'){
    const index=this.data.words.findIndex((_,i)=>!this.foundTheme.has(i));
    const placement=this.data.themePlacements[index];
    if(placement){
     const [r,c]=placement[0];
     const word=this.data.words[index];
     const stage=(this.hints-1)%3;
     const message=stage===0
      ? `A ${word.length}-letter word begins with “${word[0]}”. Look near row ${r+1}, column ${c+1}.`
      :stage===1
       ? `The word starts at row ${r+1}, column ${c+1} and ends with “${word.at(-1)}”.`
       : `The first two letters are “${word.slice(0,2)}”. Start at row ${r+1}, column ${c+1}.`;
     toast(message);
    }
   }else{
    const allListed=this.data.words.every((_,i)=>this.foundSearch.has(i));
    const index=this.data.words.findIndex((_,i)=>!this.foundSearch.has(i));
    const targetIndex=allListed?this.data.words.length:index;
    const placement=targetIndex>=0?this.data.search.placements[targetIndex]:null;
    if(placement){
     const [r,c]=placement[0];
     const word=allListed?null:this.data.words[index];
     const stage=(this.hints-1)%3;
     const message=allListed
      ?stage===0?`The hidden word starts near row ${r+1}, column ${c+1}.`:`Search from row ${r+1}, column ${c+1}; the hidden word has ${this.data.key.length} letters.`
      :stage===0?`“${word[0]}” is the first letter. Look near row ${r+1}, column ${c+1}.`
      :stage===1?`The word has ${word.length} letters and ends in “${word.at(-1)}”.`:`Look near row ${r+1}, column ${c+1}; its first two letters are “${word.slice(0,2)}”.`;
     toast(message);
    }
   }

   this.render();
   return;
  }

  if(action==='finish'&&this.foundSearch.size===this.data.searchWords.length){
   this.finish();
  }
 }

 beep(frequency) {
  if(!this.progress.settings.sound)return;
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
   this.data.search.placements[index].some(([rr,cc])=>rr===r&&cc===c)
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

  const accuracy=Math.max(0,100-this.hints*8);
  const baseScore=600+accuracy*4+Math.max(0,300-Math.floor(this.seconds/3));
  const multiplier=this.data.dailyMode?1.25:this.data.stars===3?2:this.data.stars===2?1.5:1;
  const score=Math.max(100,Math.round(baseScore*multiplier));

  const result={
   score,
   seconds:this.seconds,
   hints:this.hints,
   accuracy,
   key:this.data.key,stars:this.data.stars||0,
   dailyChallenge:this.dailyChallenge||null,dailyDate:this.dailyDate||null,theme:this.data.theme
  };

  this.onComplete(this.level,result);

  modal('Puzzle complete',`
   <div class="completion-mark">✓</div>
   <div class="eyebrow">${this.data.dailyMode?'DAILY CHALLENGE · '+this.dailyChallenge:this.data.groupTitle+' · CHAPTER '+this.data.chapter}</div>
   <div class="result-score">${score.toLocaleString()} <small>PTS</small></div>
   <p>${this.data.dailyMode?'You cleared today’s seven-word daily mix.':'You solved the chapter and discovered its hidden bridge word.'}</p>
   <p class="score-feedback">${this.data.dailyMode?'Daily score added to your account.':result.earned>0?'Personal best improved · +'+result.earned.toLocaleString()+' account points.':'Personal best unchanged · beat your previous score to earn more points.'}</p>
   <div class="result-details">
    <div><strong>${formatTime(this.seconds)}</strong><span>Time</span></div>
    <div><strong>${this.hints}</strong><span>Hints</span></div>
    <div><strong>${this.data.dailyMode?'DAILY':this.data.key}</strong><span>${this.data.dailyMode?'Challenge':'Bridge word'}</span></div>
   </div>`,
   [
    {label:'Back to menu',primary:true,onClick:()=>this.onHome()},
    ...(!this.data.dailyMode?[{label:'Back to chapters',onClick:()=>this.onHome()}]:[])
   ]
  );
 }

 destroy(){
  this.stopTimer();
  this.audio?.close?.();
 }
}
