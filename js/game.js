
import {generateLevel} from './puzzleGenerator.js';
import {pathBetween,matchPath} from './wordSearch.js';
import {$,$$,toast,modal,formatTime} from './ui.js';

export class Game{
 constructor({progress,onComplete,onHome,onSave,difficulty='auto'}){
  Object.assign(this,{progress,onComplete,onHome,onSave,difficulty});
  this.timer=null;
 }

 start(level){
  this.level=level;
  this.data=generateLevel(level,this.difficulty);
  this.phase='theme';
  this.foundTheme=new Set();
  this.foundSearch=new Set();
  this.hints=0;
  this.seconds=0;
  this.dragStart=null;
  this.dragPath=[];
  this.clickSelection=[];
  this.suppressClick=false;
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

 stopTimer(){clearInterval(this.timer)}

 render(){
  const d=this.data;
  $('#top-level').textContent='LEVEL '+String(this.level).padStart(2,'0');
  $('#app').innerHTML=`
   <div class="game-wrap">
    <button class="back-btn" data-action="home">← Back to menu</button>
    <div class="game-heading">
     <div class="eyebrow">${d.collection} · ${d.difficulty}</div>
     <h1>${d.theme}</h1>
     <p>Trace each themed word through the letter grid, then find the same words below.</p>
    </div>
    <div class="stepper">
     <span class="step ${this.phase==='theme'?'active':''}">01 · THEME GRID</span>
     <span class="step ${this.phase==='search'?'active':''}">02 · WORD SEARCH</span>
    </div>
    <div class="game-meta">
     <span>LEVEL ${String(this.level).padStart(2,'0')} / ${d.theme.toUpperCase()}</span>
     <span id="timer">${formatTime(this.seconds)}</span>
    </div>
    ${this.phase==='theme'?this.themeMarkup():this.searchMarkup()}
   </div>`;
  this.bindCommon();
  if(this.phase==='theme')this.bindTheme();
  else this.bindSearch();
 }

 slots(){
  return `<div class="answer-list">${this.data.words.map((w,i)=>{
   const found=this.foundTheme.has(i);
   return `<div class="answer-row ${found?'solved':''}">
    <span class="answer-length">${w.length}</span>
    <div class="answer-boxes">${[...w].map((ch,j)=>
     `<span class="answer-box ${j===this.data.keyPositions[i]?'key-position':''}">${found?ch:''}</span>`
    ).join('')}</div>
    <span class="answer-status">${found?'✓':''}</span>
   </div>`;
  }).join('')}</div>`;
 }

 themeMarkup(){
  return `<section class="panel">
   <p class="instruction">Find the ${this.data.words.length} words that match the theme.</p>
   <p class="helper">Drag through neighbouring letters, or click every letter of a word in any order. Repeated letters must use separate tiles. Use Clear selection to start again. The outlined box in each answer marks the letter used in the final key.</p>
   <div class="theme-layout">
    <div class="letter-grid theme-grid" id="theme-grid" role="grid" aria-label="Five by five themed letter grid">
     ${this.data.themeGrid.flatMap((row,r)=>row.map((ch,c)=>{
      const owners=this.data.themePlacements.map((p,i)=>({p,i})).filter(({p,i})=>
       this.foundTheme.has(i)&&p.some(([rr,cc])=>rr===r&&cc===c)
      );
      return `<button class="letter-cell theme-cell ${owners.length?'selected':''}" data-r="${r}" data-c="${c}" role="gridcell" aria-label="${ch}, row ${r+1}, column ${c+1}">${ch}</button>`;
     })).join('')}
    </div>
    <aside class="answer-panel">
     <div class="selection-tools">
      <span>Click letters in any order</span>
      <button class="btn small" data-action="clear-selection">Clear selection</button>
     </div>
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
   <span>KEY: ${this.foundTheme.size===this.data.words.length?this.data.key:'?????'}</span>
  </div>`;
 }

 searchMarkup(){
  return `<section class="panel">
   <p class="instruction">Now find those same ${this.data.words.length} words.</p>
   <p class="helper">Drag in a straight line, or click all the letters of a word in any order. Repeated letters must use separate tiles. Words may run forwards, backwards, vertically or diagonally. The highlighted letter positions from the word list spell your key.</p>
   <div class="word-layout">
    <div class="word-grid" id="word-grid" style="grid-template-columns:repeat(${this.data.search.size},minmax(0,1fr))" role="grid" aria-label="Word search grid">
     ${this.data.search.grid.flatMap((row,r)=>row.map((ch,c)=>
      `<button class="ws-cell ${this.isFoundCell(r,c)?'found':''}" data-r="${r}" data-c="${c}" role="gridcell" aria-label="${ch}, row ${r+1}, column ${c+1}">${ch}</button>`
     )).join('')}
    </div>
    <aside class="word-list">
     <div class="selection-tools">
      <span>Click letters in any order</span>
      <button class="btn small" data-action="clear-selection">Clear selection</button>
     </div>
     <h3>Find these words <small>${this.foundSearch.size}/${this.data.words.length}</small></h3>
     ${this.data.words.map((w,i)=>
      `<div class="word-item ${this.foundSearch.has(i)?'done':''}">
       <span>${[...w].map((ch,j)=>
        `<span class="word-char ${j===this.data.keyPositions[i]?'key-char':''}">${ch}</span>`
       ).join('')}</span>
       <span>${this.foundSearch.has(i)?'✓':'—'}</span>
      </div>`
     ).join('')}
    </aside>
   </div>
   <div class="game-actions">
    <div class="action-left">
     <button class="btn small" data-action="hint">Hint <span class="hint-count">${this.hintLimit()-this.hints} left</span></button>
     <button class="btn small" data-action="pause">Pause</button>
    </div>
    <div class="action-right">
     <button class="btn primary" data-action="finish" ${this.foundSearch.size!==this.data.words.length?'disabled':''}>Complete level</button>
    </div>
   </div>
  </section>
  <div class="game-meta">
   <span>HINTS USED: ${this.hints}</span>
   <span>FINAL KEY: ${this.foundSearch.size===this.data.words.length?this.data.key:'— — — — —'}</span>
  </div>`;
 }

 hintLimit(){
  return this.data.difficulty==='Easy'?4:this.data.difficulty==='Medium'?3:2;
 }

 bindCommon(){
  $$('[data-action]',$('#app')).forEach(b=>
   b.addEventListener('click',()=>this.action(b.dataset.action))
  );
 }

 bindTheme(){
  const grid=$('#theme-grid');
  let start=null,path=[],moved=false;

  const cellAt=e=>{
   const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.theme-cell');
   return el&&grid.contains(el)?[+el.dataset.r,+el.dataset.c]:null;
  };

  const paint=()=>{
   $$('.theme-cell',grid).forEach(x=>x.classList.remove('dragging'));
   path.forEach(([r,c])=>
    grid.querySelector(`[data-r="${r}"][data-c="${c}"]`)?.classList.add('dragging')
   );
  };

  const finishPath=()=>{
   if(!moved||!start)return;
   const index=this.findPlacementIndex(path,this.data.themePlacements,this.foundTheme);
   if(index!==-1)this.markFound(index,'theme');
   else if(path.length>1){
    toast('That chain is not an available theme word');
    this.beep(180);
   }
   start=null;
   path=[];
   moved=false;
   paint();
  };

  grid.addEventListener('pointerdown',e=>{
   const p=cellAt(e);
   if(!p)return;
   start=p;
   path=[p];
   moved=false;
   grid.setPointerCapture?.(e.pointerId);
  });

  grid.addEventListener('pointermove',e=>{
   if(!start)return;
   const p=cellAt(e);
   if(!p)return;
   const last=path[path.length-1];
   if(p[0]===last[0]&&p[1]===last[1])return;
   if(Math.abs(p[0]-last[0])<=1&&Math.abs(p[1]-last[1])<=1&&!path.some(([r,c])=>r===p[0]&&c===p[1])){
    path.push(p);
    moved=true;
    paint();
   }
  });

  grid.addEventListener('pointerup',()=>{
   if(moved){
    this.suppressClick=true;
    finishPath();
   }else{
    start=null;
    path=[];
   }
  });

  grid.addEventListener('pointercancel',()=>{
   start=null;
   path=[];
   moved=false;
   paint();
  });

  grid.addEventListener('click',e=>{
   if(e.detail===0||this.suppressClick){
    this.suppressClick=false;
    return;
   }
   const el=e.target.closest('.theme-cell');
   if(!el)return;
   this.selectAnyOrder([+el.dataset.r,+el.dataset.c],this.data.themePlacements,'theme');
  });
 }

 pathAdjacent(a,b){
  const dr=b[0]-a[0],dc=b[1]-a[1];
  const n=Math.max(Math.abs(dr),Math.abs(dc));
  if(n===0)return [a];
  const sr=Math.sign(dr),sc=Math.sign(dc);
  if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc)))return null;
  return Array.from({length:n+1},(_,i)=>[a[0]+sr*i,a[1]+sc*i]);
 }

 bindSearch(){
  const grid=$('#word-grid');

  const cellAt=e=>{
   const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.ws-cell');
   return el&&grid.contains(el)?[+el.dataset.r,+el.dataset.c]:null;
  };

  const paint=path=>{
   $$('.ws-cell.dragging',grid).forEach(x=>x.classList.remove('dragging'));
   path.forEach(([r,c])=>
    grid.querySelector(`[data-r="${r}"][data-c="${c}"]`)?.classList.add('dragging')
   );
  };

  let start=null,path=[],moved=false;

  const end=()=>{
   if(!moved||!start)return;
   const index=this.findPlacementIndex(path,this.data.search.placements,this.foundSearch);
   if(index!==-1)this.markFound(index,'search');
   else if(path.length>1){
    toast('No word found there');
    this.beep(180);
   }
   start=null;
   path=[];
   moved=false;
   paint([]);
  };

  grid.addEventListener('pointerdown',e=>{
   const p=cellAt(e);
   if(!p)return;
   start=p;
   path=[p];
   moved=false;
   grid.setPointerCapture?.(e.pointerId);
  });

  grid.addEventListener('pointermove',e=>{
   if(!start)return;
   const p=cellAt(e);
   if(!p)return;
   const candidate=pathBetween(start,p);
   if(candidate){
    path=candidate;
    moved=path.length>1;
    paint(path);
   }
  });

  grid.addEventListener('pointerup',()=>{
   if(moved)this.suppressClick=true;
   end();
  });

  grid.addEventListener('pointercancel',()=>{
   start=null;
   path=[];
   moved=false;
   paint([]);
  });

  grid.addEventListener('click',e=>{
   if(e.detail===0||this.suppressClick){
    this.suppressClick=false;
    return;
   }
   const el=e.target.closest('.ws-cell');
   if(!el)return;
   this.selectAnyOrder([+el.dataset.r,+el.dataset.c],this.data.search.placements,'search');
  });

  grid.addEventListener('contextmenu',e=>e.preventDefault());
 }

 selectAnyOrder(cell,placements,phase){
  const found=phase==='theme'?this.foundTheme:this.foundSearch;
  const selection=this.clickSelection;
  const grid=phase==='theme'?$('#theme-grid'):$('#word-grid');
  const cellKey=([r,c])=>`${r},${c}`;
  const existing=selection.findIndex(p=>cellKey(p)===cellKey(cell));

  // A grid cell can only be selected once within a single word attempt.
  // Clicking it again removes it from the current selection.
  if(existing!==-1)selection.splice(existing,1);
  else selection.push(cell);

  $$('.click-selected',grid).forEach(el=>el.classList.remove('click-selected'));
  selection.forEach(([r,c])=>
   grid.querySelector(`[data-r="${r}"][data-c="${c}"]`)?.classList.add('click-selected')
  );

  const letterAt=([r,c])=>phase==='theme'?this.data.themeGrid[r][c]:this.data.search.grid[r][c];
  const sortedLetters=letters=>letters.split('').sort().join('');
  const selectedLetters=sortedLetters(selection.map(letterAt).join(''));

  // Match by letter collection, not click order. Unique coordinates ensure
  // repeated letters must come from separate physical tiles.
  const index=placements.findIndex((placement,i)=>
   !found.has(i)&&placement.length===selection.length&&
   sortedLetters(placement.map(letterAt).join(''))===selectedLetters
  );

  if(index!==-1){
   this.clickSelection=[];
   this.markFound(index,phase);
   return;
  }

  const maxLength=Math.max(0,...placements.filter((_,i)=>!found.has(i)).map(p=>p.length));
  if(selection.length>maxLength){
   this.clickSelection=[];
   $$('.click-selected',grid).forEach(el=>el.classList.remove('click-selected'));
  }
 }

 clearSelection(){
  this.clickSelection=[];
  $$('.click-selected').forEach(el=>el.classList.remove('click-selected'));
  toast('Selection cleared');
 }

 markFound(index,phase){
  const found=phase==='theme'?this.foundTheme:this.foundSearch;
  found.add(index);
  this.clickSelection=[];
  this.beep(phase==='theme'?620:660);
  const word=this.data.words[index];
  toast(`${word} found`);
  this.render();
 }

 action(a){
  if(a==='clear-selection'){
   this.clearSelection();
   return;
  }
  if(a==='home'){
   this.stopTimer();
   this.onHome();
   return;
  }
  if(a==='pause'){
   this.paused=true;
   modal('Game paused','<p>Your progress on this puzzle is still here. The timer is paused.</p>',[
    {label:'Resume',primary:true,onClick:()=>this.paused=false},
    {label:'Leave level',onClick:()=>{
     this.stopTimer();
     this.onHome();
    }}
   ]);
   return;
  }
  if(a==='next'&&this.foundTheme.size===this.data.words.length){
   this.phase='search';
   this.render();
   toast(`Key revealed: ${this.data.key}`);
   return;
  }
  if(a==='hint'){
   if(this.hints>=this.hintLimit()){
    toast('No hints remaining');
    return;
   }
   this.hints++;
   if(this.phase==='theme'){
    const i=this.data.words.findIndex((_,i)=>!this.foundTheme.has(i));
    if(i!==-1){
     const p=this.data.themePlacements[i][0];
     toast(`Try starting with ${this.data.themeGrid[p[0]][p[1]]} at row ${p[0]+1}, column ${p[1]+1}`);
    }
   }else{
    const i=this.data.words.findIndex((_,i)=>!this.foundSearch.has(i));
    if(i!==-1){
     const [r,c]=this.data.search.placements[i][0];
     toast(`Look near row ${r+1}, column ${c+1}`);
    }
   }
   this.render();
   return;
  }
  if(a==='finish'&&this.foundSearch.size===this.data.words.length)this.finish();
 }

 beep(f){
  if(!this.progress.settings.sound)return;
  try{
   const C=window.AudioContext||window.webkitAudioContext;
   this.audio??=new C();
   const o=this.audio.createOscillator(),g=this.audio.createGain();
   o.frequency.value=f;
   g.gain.value=.035;
   o.connect(g);
   g.connect(this.audio.destination);
   o.start();
   o.stop(this.audio.currentTime+.08);
  }catch{}
 }

 isFoundCell(r,c){
  return [...this.foundSearch].some(i=>
   this.data.search.placements[i].some(([rr,cc])=>rr===r&&cc===c)
  );
 }

 findPlacementIndex(path,placements,found){
  const key=p=>p.map(([r,c])=>`${r},${c}`).join('|');
  const selected=key(path);
  const reversed=key([...path].reverse());
  return placements.findIndex((p,i)=>
   !found.has(i)&&(key(p)===selected||key(p)===reversed)
  );
 }

 finish(){
  this.stopTimer();
  const accuracy=Math.max(0,100-this.hints*8);
  const score=Math.max(100,Math.round(
   600+accuracy*4+Math.max(0,300-Math.floor(this.seconds/3))
  ));
  const result={score,seconds:this.seconds,hints:this.hints,accuracy};
  this.onComplete(this.level,result);
  modal('Puzzle complete',`
   <div class="completion-mark">✓</div>
   <div class="eyebrow">${this.data.theme} · LEVEL ${this.level}</div>
   <div class="result-score">${score.toLocaleString()} <small>PTS</small></div>
   <p>You found every theme word and completed the word search.</p>
   <div class="result-details">
    <div><strong>${formatTime(this.seconds)}</strong><span>Time</span></div>
    <div><strong>${this.hints}</strong><span>Hints</span></div>
    <div><strong>${this.data.key}</strong><span>Final key</span></div>
   </div>`,[
   {label:'Back to menu',primary:true,onClick:()=>this.onHome()},
   {label:'Next level',onClick:()=>{
    this.onHome();
    setTimeout(()=>document.querySelector('[data-action="play"]')?.click(),0);
   }}
  ]);
 }

 destroy(){
  this.stopTimer();
  this.audio?.close?.();
 }
}
