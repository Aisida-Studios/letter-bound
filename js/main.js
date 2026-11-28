import {Game} from './game.js?v=20261128-offline-suite-6';
import {getLevelData,getGroups,generateDailyChallenge,makeWordSearch,SEARCH_DIRS,seeded,hash} from './puzzleGenerator.js?v=20261128-offline-suite-6';
import {loadProgress,saveProgress,completeLevel,resetProgress} from './progress.js?v=20261128-offline-suite-6';
import {$,$$,toast,modal} from './ui.js?v=20261128-offline-suite-6';

let progress=loadProgress(),game=null;
saveProgress(progress); // Persist schema migration immediately, including the old campaign archive.
const groups=getGroups();
const totalLevels=groups.reduce((n,g)=>n+g.levelCount,0);
const completedCount=()=>Object.keys(progress.completed||{}).filter(n=>Number(n)>=1&&Number(n)<=totalLevels).length;
const groupLevels=group=>Array.from({length:group.levelCount},(_,i)=>group.firstLevel+i);
const groupComplete=group=>groupLevels(group).every(level=>!!progress.completed[level]);
const canAccessGroup=index=>index===0||groups.slice(0,index).every(groupComplete);
const canAccessLevel=level=>{const data=getLevelData(level);return canAccessGroup(data.groupIndex);};
const systemDark=window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)'):null;
// settings.dark: true/false once the player chooses; null follows the device.
const isDark=()=>progress.settings.dark??!!systemDark?.matches;
systemDark?.addEventListener?.('change',()=>setTheme());
function setTheme(){
 document.body.classList.toggle('dark',isDark());
 document.body.classList.toggle('reduced-motion',!!progress.settings.reducedMotion);
 document.body.classList.toggle('large-text',!!progress.settings.largeText);
 document.body.classList.toggle('high-contrast',!!progress.settings.highContrast);
 $('#theme-toggle').textContent=isDark()?'☼':'◐';
 $('#sound-toggle').textContent=progress.settings.sound?'♫':'♪';
}
function home(){
 if(game){game.persist?.();game.destroy();game=null;}
 $('#top-level').textContent='YOUR PUZZLE JOURNEY';
 const done=completedCount(),pct=Math.round(done/totalLevels*100);
 const activeGroup=groups.find(g=>!groupComplete(g))||groups[groups.length-1];
 const nextLevel=groupLevels(activeGroup).find(level=>!progress.completed[level])||activeGroup.firstLevel;
 const allDone=done===totalLevels;
 $('#app').innerHTML=`
 <section class="hero">
  <div class="eyebrow">THE LETTERBOUND CAMPAIGN</div>
  <h1>Every world has<br><em>a story to solve.</em></h1>
  <p>Explore four story collections, each with ten chapters. Choose any chapter in your current collection, replay it and improve your personal best.</p>
  <div class="hero-actions">
   <button class="btn primary" data-action="continue">${progress.inProgress?'Resume chapter '+String(progress.inProgress.level).padStart(2,'0'):allDone?'Explore the library':'Continue campaign'} →</button>
   <button class="btn" data-action="daily">Today's daily challenge</button>
  </div>
 </section>
 <section class="progress-card">
  <div class="progress-head"><span>Campaign progress</span><span>${done} / ${totalLevels} CHAPTERS</span></div>
  <div class="account-strip"><span>ACCOUNT SCORE<strong>${(progress.account?.score||0).toLocaleString()}</strong></span><span>COLLECTION<strong>${activeGroup.title}</strong></span></div>
  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
  <div class="progress-foot"><span>${allDone?'All story collections completed':activeGroup.title+' · '+groupLevels(activeGroup).filter(n=>progress.completed[n]).length+'/10 chapters'}</span><span>${pct}% complete</span></div>
 </section>
 <section class="menu-grid">
  <button class="menu-tile" data-action="levels"><div class="tile-icon">▦</div><div class="tile-title">Story collections</div><div class="tile-desc">Explore chapters and difficulty stars</div></button>
  <button class="menu-tile" data-action="stats"><div class="tile-icon">↗</div><div class="tile-title">Account & history</div><div class="tile-desc">Scores, personal bests and replays</div></button>
  <button class="menu-tile" data-action="archive"><div class="tile-icon">▤</div><div class="tile-title">Daily archive</div><div class="tile-desc">Look back at completed daily challenges</div></button>
  <button class="menu-tile" data-action="achievements"><div class="tile-icon">✦</div><div class="tile-title">Achievements</div><div class="tile-desc">Milestones and personal bests</div></button>
  <button class="menu-tile" data-action="custom"><div class="tile-icon">✎</div><div class="tile-title">Puzzle maker</div><div class="tile-desc">Build and share your own word searches</div></button>
  <button class="menu-tile" data-action="challenges"><div class="tile-icon">◷</div><div class="tile-title">Quick challenges</div><div class="tile-desc">Beat a target time in a word-search sprint</div></button>
  <button class="menu-tile" data-action="how"><div class="tile-icon">⌘</div><div class="tile-title">How to play</div><div class="tile-desc">Campaign, scoring and daily rules</div></button>
  <button class="menu-tile" data-action="settings"><div class="tile-icon">⚙</div><div class="tile-title">Settings</div><div class="tile-desc">Sound and appearance</div></button>
  <button class="menu-tile" data-action="reset"><div class="tile-icon">↺</div><div class="tile-title">Reset progress</div><div class="tile-desc">Start the campaign again</div></button>
 </section>`;
 bindHome();
}
function bindHome(){
 $$('[data-action]',$('#app')).forEach(button=>button.addEventListener('click',()=>{
  const action=button.dataset.action;
  if(action==='continue'){
   if(completedCount()===totalLevels)levels();
   else if(progress.inProgress&&canAccessLevel(progress.inProgress.level))start(progress.inProgress.level);
   else {const group=groups.find(g=>!groupComplete(g));const next=groupLevels(group).find(n=>!progress.completed[n]);start(next);}
  }
  if(action==='daily')daily();
  if(action==='levels')levels();
  if(action==='stats')stats();
  if(action==='archive')dailyArchive();
  if(action==='achievements')achievements();
  if(action==='custom')customBuilder();
  if(action==='challenges')challengeMode();
  if(action==='how')how();
  if(action==='settings')settings();
  if(action==='reset')resetConfirm();
 }));
}
function start(level,options={}){
 if(options.customPuzzle||options.challengeMode){
  // Custom word searches and time trials are standalone local sessions.
 }else if(options.dailyChallenge){
  if(progress.daily?.completed?.[options.dailyChallenge]&&!options.replay){toast('You have already completed this daily challenge. Choose Replay to practise again.');return;}
 }else if(!canAccessLevel(level)){
  toast('Complete the previous story collection to unlock this one');levels();return;
 }
 if(!options.dailyChallenge&&!options.customPuzzle&&!options.challengeMode&&progress.inProgress&&progress.inProgress.level!==level){progress.inProgress=null;saveProgress(progress);}
 game?.destroy();
 const nextChapter=n=>{start(n+1);};
 nextChapter.available=n=>n<totalLevels&&canAccessLevel(n+1);
 game=new Game({
  progress,
  onHome:home,
  onComplete:(n,result)=>{
   const oldBest=progress.completed[n]?.best||0;
   const dailyAlreadyRecorded=!!(result.dailyChallenge&&progress.daily?.completed?.[result.dailyChallenge]);
   result.earned=result.dailyChallenge?(dailyAlreadyRecorded?0:result.score):Math.max(0,result.score-oldBest);
   if(!result.dailyChallenge&&!result.customChallenge&&!result.challengeMode&&progress.inProgress?.level===n)progress.inProgress=null;
   progress=completeLevel(progress,n,result);
  },
  onSave:state=>{progress.inProgress=state;saveProgress(progress);},
  onNext:nextChapter,
  onChapters:groupLevelsPage,
  difficulty:'auto'
 });
 const resume=!options.dailyChallenge&&!options.customPuzzle&&!options.challengeMode&&!options.fresh&&progress.inProgress?.level===level?progress.inProgress:null;
 game.start(level,{...options,resume});
}
function levels(){
 $('#top-level').textContent='STORY COLLECTIONS';
 $('#app').innerHTML=`
 <div class="page-head"><div><div class="eyebrow">THE CAMPAIGN</div><h1>Story collections</h1><p>Complete every chapter in a collection to open the next story.</p></div><button class="btn small" data-action="home">← Home</button></div>
 <div class="story-collection-grid">
 ${groups.map((group,index)=>{
  const done=groupLevels(group).filter(n=>progress.completed[n]).length;
  const locked=!canAccessGroup(index);
  return `<button class="story-card mood-${group.mood} ${locked?'locked':''}" data-group="${index}" ${locked?'disabled':''}>
   <span class="story-index">COLLECTION 0${index+1} · 10 CHAPTERS</span>
   <span class="story-symbol">${['♨','♧','⌖','✿'][index]}</span>
   <strong>${group.title}</strong><small>${group.subtitle}</small>
   <span class="story-progress">${locked?'LOCKED · FINISH THE PREVIOUS STORY':done+'/10 CHAPTERS COMPLETE'}</span>
  </button>`;
 }).join('')}
 </div>`;
 $('[data-action="home"]').addEventListener('click',home);
 $$('[data-group]').forEach(button=>button.addEventListener('click',()=>groupLevelsPage(Number(button.dataset.group))));
}
function groupLevelsPage(index){
 const group=groups[index];
 if(!canAccessGroup(index)){toast('Finish the previous collection first');return;}
 const done=groupLevels(group).filter(n=>progress.completed[n]).length;
 $('#top-level').textContent='COLLECTION '+String(index+1).padStart(2,'0');
 $('#app').innerHTML=`
 <section class="group-hero mood-${group.mood}">
  <button class="back-btn" data-action="levels">← All collections</button>
  <div class="eyebrow">COLLECTION ${String(index+1).padStart(2,'0')} · THE STORY</div>
  <h1>${group.title}</h1><p>${group.subtitle}</p>
  <div class="group-story">${group.story}</div>
  <div class="group-progress"><span>${done} / 10 CHAPTERS COMPLETE</span><span>${Math.round(done/10*100)}%</span></div>
  <div class="progress-track"><div class="progress-fill" style="width:${done*10}%"></div></div>
 </section>
 <div class="chapter-heading"><div><div class="eyebrow">THE CHAPTERS</div><h2>Choose your next puzzle</h2></div><span>Replay any completed chapter to beat your score.</span></div>
 <div class="chapter-grid">
 ${groupLevels(group).map((level,i)=>{
  const data=getLevelData(level),result=progress.completed[level],stars=data.stars;
  return `<button class="chapter-card ${result?'completed':''}" data-level="${level}">
   <span class="chapter-top"><span>CHAPTER ${String(i+1).padStart(2,'0')}</span><span class="chapter-stars">${'★'.repeat(stars)}<span>${'☆'.repeat(3-stars)}</span></span></span>
   <strong>${data.theme}</strong>
   <small>${data.difficulty} · ${data.stars+5}×${data.stars+5} grid</small>
   <span class="chapter-best">${progress.inProgress?.level===level?'IN PROGRESS · TAP TO RESUME':result?'PERSONAL BEST · '+result.best.toLocaleString()+' PTS':'NOT COMPLETED'}</span>
  </button>`;
 }).join('')}
 </div>`;
 $('[data-action="levels"]').addEventListener('click',levels);
 $$('[data-level]').forEach(button=>button.addEventListener('click',()=>start(Number(button.dataset.level))));
}
function stats(){
 const history=progress.history||[];
 const avgSeconds=history.length?Math.round(history.reduce((sum,item)=>sum+(item.seconds||0),0)/history.length):0;
 const avgHints=history.length?(history.reduce((sum,item)=>sum+(item.hints||0),0)/history.length).toFixed(1):'—';
 const avgAccuracy=history.length?Math.round(history.reduce((sum,item)=>sum+(item.accuracy||0),0)/history.length)+'%':'—';
 $('#app').innerHTML=`
 <div class="page-head"><div><div class="eyebrow">YOUR PUZZLE JOURNEY</div><h1>Account & history</h1><p>Campaign scores, daily runs and personal-best improvements.</p></div><button class="btn small" data-action="home">← Home</button></div>
 <div class="stats-grid">
  <div class="stat-card"><div class="eyebrow">ACCOUNT SCORE</div><div class="stat-value">${(progress.account?.score||0).toLocaleString()}</div><div class="stat-label">campaign bests + daily scores</div></div>
  <div class="stat-card"><div class="eyebrow">CHAPTERS CLEARED</div><div class="stat-value">${completedCount()}</div><div class="stat-label">of ${totalLevels}</div></div>
  <div class="stat-card"><div class="eyebrow">CURRENT CHAPTER</div><div class="stat-value">${String(Math.min(progress.account?.currentLevel||1,totalLevels)).padStart(2,'0')}</div><div class="stat-label">highest chapter cleared</div></div>
  <div class="stat-card"><div class="eyebrow">DAILY STREAK</div><div class="stat-value">${progress.dailyStats?.streak||0}</div><div class="stat-label">best ${progress.dailyStats?.bestStreak||0} days</div></div>
  <div class="stat-card"><div class="eyebrow">AVERAGE TIME</div><div class="stat-value">${avgSeconds?Math.floor(avgSeconds/60)+'m '+String(avgSeconds%60).padStart(2,'0')+'s':'—'}</div><div class="stat-label">across recent completions</div></div>
  <div class="stat-card"><div class="eyebrow">AVERAGE HINTS</div><div class="stat-value">${avgHints}</div><div class="stat-label">per completed puzzle</div></div>
  <div class="stat-card"><div class="eyebrow">AVERAGE ACCURACY</div><div class="stat-value">${avgAccuracy}</div><div class="stat-label">across recent completions</div></div>
 </div>
 <section class="panel community-panel"><div class="eyebrow">COMMUNITY COMPARISON</div><h2>How do you rank?</h2><p>Global rankings are not available yet. Letterbound currently saves scores in this browser only, so it cannot reliably compare your results with other players. Your personal bests and history below are accurate for this device.</p></section>
 <section class="panel history-panel"><p class="instruction">Recent completion history</p>
 ${history.length?history.map(item=>{
  const label=item.type==='daily'?'Daily · '+(item.dailyTheme||'Challenge '+item.challenge):item.type==='challenge'?'Time trial · '+(item.theme||'Challenge'):item.type==='custom'?'Custom puzzle · '+(item.theme||'Word search'):item.type==='legacy'?'Previous version · Level '+String(item.level).padStart(2,'0'):'Chapter '+String(item.level).padStart(2,'0')+' · '+(item.theme||'Campaign');
  return `<div class="history-row"><span><strong>${label}</strong><small>${new Date(item.completedAt).toLocaleDateString()} · run score ${item.score.toLocaleString()} · ${Math.floor(item.seconds/60)}m ${item.seconds%60}s · ${item.hints} hints · ${item.accuracy?item.accuracy+'% accuracy':'accuracy n/a'}</small></span><strong>+${(item.earned??item.score).toLocaleString()} account pts</strong></div>`;
 }).join(''):'<p class="helper">Complete a chapter or daily challenge to start your history.</p>'}
 </section>`;
 $('[data-action="home"]').addEventListener('click',home);
}
function dailyArchive(){
 const today=new Date();today.setHours(0,0,0,0);
 const launch=new Date(2026,10,28);
 const entries=[];
 for(let day=new Date(launch);day<today;day.setDate(day.getDate()+1)){
  const date=new Date(day),dateKey=localDateKey(date);
  const challenge=Math.floor((Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())-Date.UTC(2026,10,28))/86400000)+1;
  const result=progress.daily?.completed?.[challenge];
  const data=generateDailyChallenge(dateKey);
  entries.push({challenge,dateKey,dateLabel:date.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}),theme:data.theme,result});
 }
 entries.reverse();
 $('#top-level').textContent='DAILY ARCHIVE';
 $('#app').innerHTML=`
 <div class="page-head"><div><div class="eyebrow">PAST DAILY CHALLENGES</div><h1>Daily archive</h1><p>Browse previous daily puzzles. Unplayed challenges can still be attempted.</p></div><button class="btn small" data-action="home">← Home</button></div>
 <section class="panel history-panel"><div class="archive-summary"><strong>${entries.length}</strong><span>past daily challenges</span></div>
 ${entries.length?entries.map(item=>`<div class="history-row archive-row"><span><strong>DAILY ${String(item.challenge).padStart(3,'0')} · ${item.theme}</strong><small>${item.dateLabel}${item.result?' · Best '+item.result.score.toLocaleString()+' pts':' · Not completed'}</small></span><button class="btn small ${item.result?'':'primary'}" data-archive-date="${item.dateKey}" data-archive-challenge="${item.challenge}" data-replay="${item.result?'true':'false'}">${item.result?'Replay':'Play'}</button></div>`).join(''):'<p class="helper">Past daily challenges will appear here after 28 November 2026.</p>'}
 </section>`;
 $('[data-action="home"]').addEventListener('click',home);
 $$('[data-archive-date]').forEach(button=>button.addEventListener('click',()=>start(0,{dailyChallenge:Number(button.dataset.archiveChallenge),dailyDate:button.dataset.archiveDate,replay:button.dataset.replay==='true'})));
}
function challengeMode(){
 const presets=[
  {id:'sprint-five',name:'Quick five',description:'Five familiar words. A short warm-up.',target:90,words:['CAT','DOG','BIRD','FISH','HORSE']},
  {id:'word-rush',name:'Word rush',description:'Seven words. Keep your eyes moving.',target:150,words:['APPLE','BREAD','WATER','MUSIC','PLANT','HOUSE','TRAIN']},
  {id:'big-grid',name:'Big grid',description:'Nine words and a bigger search area.',target:240,words:['GARDEN','SCHOOL','WINDOW','FRIEND','SUMMER','ROCKET','ORANGE','CAMERA','PLANET']}
 ];
 $('#top-level').textContent='QUICK CHALLENGES';
 $('#app').innerHTML=`
  <div class="page-head"><div><div class="eyebrow">PLAY YOUR WAY</div><h1>Quick challenges</h1><p>Short word-search rounds with a target time. Your best results are saved on this device.</p></div><button class="btn small" data-action="home">← Home</button></div>
  <div class="challenge-grid">${presets.map((item,i)=>`
   <article class="challenge-card"><span class="eyebrow">TIME TRIAL 0${i+1}</span><h2>${item.name}</h2><p>${item.description}</p><div class="challenge-meta"><strong>${item.words.length} WORDS</strong><strong>${Math.floor(item.target/60)}:${String(item.target%60).padStart(2,'0')} TARGET</strong></div><div class="challenge-best">${progress.custom?.completed?.['challenge-'+item.id]?'PERSONAL BEST · '+Math.floor(progress.custom.completed['challenge-'+item.id].seconds/60)+':'+String(progress.custom.completed['challenge-'+item.id].seconds%60).padStart(2,'0'):'NO ATTEMPT YET'}</div><button class="btn primary" data-challenge="${item.id}">Start challenge →</button></article>
  `).join('')}</div>`;
 $('[data-action="home"]').addEventListener('click',home);
 $$('[data-challenge]').forEach(button=>button.addEventListener('click',()=>{
  const item=presets.find(p=>p.id===button.dataset.challenge);
  const seed=hash('letterbound-time-trial-'+item.id);
  const search=makeWordSearch(item.words,Math.max(9,Math.max(...item.words.map(w=>w.length))+1),SEARCH_DIRS.Hard,seeded(seed));
  const data={dailyMode:true,level:0,theme:item.name,collection:'TIME TRIAL',difficulty:'Challenge',words:item.words,searchWords:item.words,search,key:null,keyClue:null,challengeTitle:item.name,seed};
  start(0,{customPuzzle:data,challengeMode:true,customId:'challenge-'+item.id,challengeTarget:item.target});
 }));
}
function customBuilder(){
 $('#top-level').textContent='PUZZLE MAKER';
 $('#app').innerHTML=`
  <div class="page-head"><div><div class="eyebrow">MAKE SOMETHING TO SHARE</div><h1>Puzzle maker</h1><p>Create a word search from your own theme and words. Everything stays in this browser unless you share the code.</p></div><button class="btn small" data-action="home">← Home</button></div>
  <section class="panel custom-builder">
   <label for="custom-theme">Puzzle theme</label><input id="custom-theme" maxlength="36" placeholder="e.g. Football" value="My word search">
   <label for="custom-words">Words (4–10 words, separated by commas or new lines)</label><textarea id="custom-words" rows="6" placeholder="GOAL, TEAM, PITCH, PLAYER, MATCH"></textarea>
   <p class="helper">Use familiar words between 3 and 10 letters. Spaces and punctuation are removed from words.</p>
   <button class="btn primary" id="make-custom">Create word search</button>
   <div class="custom-error" id="custom-error" role="status" aria-live="polite"></div>
   <div class="divider"></div>
   <label for="custom-code">Shared puzzle code</label><textarea id="custom-code" rows="3" placeholder="Paste a Letterbound puzzle code here"></textarea>
   <div class="hero-actions custom-actions"><button class="btn" id="load-custom-code">Load shared code</button><button class="btn" id="copy-custom-code" disabled>Copy my puzzle code</button></div>
  </section>`;
 $('[data-action="home"]').addEventListener('click',home);
 let lastCode='',pendingPuzzle=null;
 const error=$('#custom-error');
 const build=(theme,words)=>{
  const cleanTheme=String(theme||'My word search').replace(/[^A-Za-z0-9 &'\-]/g,'').trim().slice(0,36)||'My word search';
  const cleanWords=[...new Set(words.map(word=>String(word).toUpperCase().replace(/[^A-Z]/g,'' )).filter(Boolean))];
  if(cleanWords.length<4||cleanWords.length>10)throw new Error('Enter between 4 and 10 different words.');
  if(cleanWords.some(word=>word.length<3||word.length>10))throw new Error('Every word must contain 3–10 letters.');
  const seed=hash(cleanTheme+'|'+cleanWords.join('|'));
  const search=makeWordSearch(cleanWords,Math.max(9,Math.max(...cleanWords.map(word=>word.length))+1),SEARCH_DIRS.Hard,seeded(seed));
  const data={dailyMode:true,level:0,theme:cleanTheme,collection:'CUSTOM PUZZLE',difficulty:'Custom',words:cleanWords,searchWords:cleanWords,search,key:null,keyClue:null,challengeTitle:'Custom word search',seed};
  lastCode=btoa(JSON.stringify({v:1,theme:cleanTheme,words:cleanWords}));
  $('#copy-custom-code').disabled=false;
  error.textContent='Puzzle ready. Your words have been placed in the grid.';
  return {data,id:String(seed)};
 };
 $('#make-custom').addEventListener('click',()=>{
  try{
   const words=$('#custom-words').value.split(/[\s,;]+/).filter(Boolean);
   pendingPuzzle=build($('#custom-theme').value,words);
   let play=$('#play-custom');
   if(!play){play=document.createElement('button');play.id='play-custom';play.className='btn primary';play.textContent='Play this puzzle';$('#make-custom').after(play);play.addEventListener('click',()=>{if(pendingPuzzle)start(0,{customPuzzle:pendingPuzzle.data,customId:pendingPuzzle.id});});}
   error.textContent='Puzzle ready. Copy the code to share it, or play your new word search.';
  }catch(e){pendingPuzzle=null;error.textContent=e.message;}
 });
 $('#load-custom-code').addEventListener('click',()=>{
  try{
   const payload=JSON.parse(atob($('#custom-code').value.trim()));
   if(payload.v!==1||!Array.isArray(payload.words))throw new Error('That code is not a supported Letterbound puzzle.');
   $('#custom-theme').value=payload.theme||'Shared puzzle';
   $('#custom-words').value=payload.words.join(', ');
   error.textContent='Shared puzzle loaded. Select Create word search to play it.';
  }catch(e){error.textContent=e.message||'Could not read that puzzle code.';}
 });
 $('#copy-custom-code').addEventListener('click',async()=>{
  if(!lastCode){error.textContent='Create a puzzle first.';return;}
  try{await navigator.clipboard.writeText(lastCode);error.textContent='Puzzle code copied. Send it to a friend so they can load your puzzle.';}
  catch{const field=$('#custom-code');field.value=lastCode;field.focus();field.select();error.textContent='Your puzzle code is selected. Copy it to share.';}
 });
}
function achievements(){
 const history=progress.history||[];
 const campaign=history.filter(item=>item.type==='campaign');
 const daily=history.filter(item=>item.type==='daily');
 const badges=[
  ['First words','Complete your first campaign chapter.',campaign.length>=1,'✦'],
  ['Getting started','Complete five campaign chapters.',completedCount()>=5,'▦'],
  ['Halfway there','Complete twenty campaign chapters.',completedCount()>=20,'◆'],
  ['Story keeper','Complete all forty campaign chapters.',completedCount()>=totalLevels,'★'],
  ['Daily visitor','Complete a daily challenge.',daily.length>=1,'☀'],
  ['Time trial finisher','Complete a quick challenge.',history.some(item=>item.type==='challenge'),'◷'],
  ['Three-day rhythm','Reach a three-day daily streak.',(progress.dailyStats?.bestStreak||0)>=3,'↗'],
  ['Week in words','Reach a seven-day daily streak.',(progress.dailyStats?.bestStreak||0)>=7,'♧'],
  ['No clues needed','Complete a campaign chapter without using a hint.',campaign.some(item=>item.hints===0),'◎'],
  ['Perfect focus','Complete a campaign chapter without a wrong selection.',campaign.some(item=>item.mistakes===0&&item.accuracy===100),'✓'],
  ['Quick thinker','Complete a campaign chapter in under two minutes.',campaign.some(item=>item.seconds>0&&item.seconds<=120),'⌁']
 ];
 const earned=badges.filter(item=>item[2]).length;
 $('#top-level').textContent='ACHIEVEMENTS';
 $('#app').innerHTML=`
  <div class="page-head"><div><div class="eyebrow">YOUR MILESTONES</div><h1>Achievements</h1><p>Personal goals earned through campaign chapters and daily puzzles.</p></div><button class="btn small" data-action="home">← Home</button></div>
  <section class="progress-card achievement-summary"><div class="progress-head"><span>Achievements unlocked</span><span>${earned} / ${badges.length}</span></div><div class="progress-track"><div class="progress-fill" style="width:${earned/badges.length*100}%"></div></div></section>
  <div class="achievement-grid">${badges.map(([name,description,unlocked,symbol])=>`
   <article class="achievement-card ${unlocked?'unlocked':'locked'}"><span class="achievement-symbol">${symbol}</span><div><strong>${name}</strong><p>${description}</p></div><span class="achievement-status">${unlocked?'UNLOCKED':'LOCKED'}</span></article>
  `).join('')}</div>`;
 $('[data-action="home"]').addEventListener('click',home);
}
function how(){
 modal('How Letterbound works',`
 <p><strong>Campaign stories</strong><br>Each story collection has ten chapters. You can play the chapters in any order inside your current collection. Complete all ten to unlock the next story.</p>
 <p><strong>Difficulty stars</strong><br>One star is easier, two stars are medium and three stars are hard. Higher-star chapters use larger grids and award a higher score multiplier.</p>
 <p><strong>Replay and scoring</strong><br>Replay completed chapters whenever you like. Your account score only increases when you improve a chapter’s personal-best score, so faster solves and fewer hints are worthwhile.</p>
 <p><strong>Selection controls</strong><br>Switch between click mode, where you tap letters one at a time, and drag mode, where you trace a word across the grid. Your choice is saved.</p><p><strong>Daily challenges</strong><br>Daily puzzles are separate from the campaign: seven words in a mixed word-search grid, no bridge keys and no campaign unlocks. Completed daily challenges are saved in the Daily archive. Global rankings are not available yet because scores are currently stored locally.</p><p><strong>Quick challenges and Puzzle maker</strong><br>Quick challenges are timed word searches with target times. Puzzle maker lets you create a word search from your own words and share it with a short code. These results are saved locally and do not affect campaign points.</p>
 `,[{label:'Got it',primary:true}]);
}
function settings(){
 const panel=modal('Settings',`
 <div class="settings-row"><span>Dark appearance${progress.settings.dark==null?' <small>(following your device)</small>':''}</span><button class="switch ${isDark()?'on':''}" id="set-dark" role="switch" aria-checked="${isDark()}" aria-label="Dark appearance"></button></div>
 <div class="settings-row"><span>Sound effects</span><button class="switch ${progress.settings.sound?'on':''}" id="set-sound" role="switch" aria-checked="${!!progress.settings.sound}" aria-label="Sound effects"></button></div>
 <div class="settings-row"><span>Reduced motion</span><button class="switch ${progress.settings.reducedMotion?'on':''}" id="set-motion" role="switch" aria-checked="${!!progress.settings.reducedMotion}" aria-label="Reduced motion"></button></div>
 <div class="settings-row"><span>Larger text</span><button class="switch ${progress.settings.largeText?'on':''}" id="set-text" role="switch" aria-checked="${!!progress.settings.largeText}" aria-label="Larger text"></button></div>
 <div class="settings-row"><span>High contrast</span><button class="switch ${progress.settings.highContrast?'on':''}" id="set-contrast" role="switch" aria-checked="${!!progress.settings.highContrast}" aria-label="High contrast"></button></div>
 <div class="settings-row"><span>Default letter selection</span><button class="btn small" id="set-selection">${progress.settings.selectionMode==='click'?'Tap letters':'Drag letters'}</button></div>
 <p>Settings and progress are saved in this browser.</p>`,[{label:'Done',primary:true}]);
 $('#set-dark').addEventListener('click',()=>{progress.settings.dark=!isDark();saveProgress(progress);setTheme();panel.close();settings();});
 $('#set-sound').addEventListener('click',()=>{progress.settings.sound=!progress.settings.sound;saveProgress(progress);panel.close();settings();});
 const bindSetting=(id,key)=>$('#'+id).addEventListener('click',()=>{progress.settings[key]=!progress.settings[key];saveProgress(progress);setTheme();panel.close();settings();});
 bindSetting('set-motion','reducedMotion');
 bindSetting('set-text','largeText');
 bindSetting('set-contrast','highContrast');
 $('#set-selection').addEventListener('click',()=>{progress.settings.selectionMode=progress.settings.selectionMode==='click'?'drag':'click';saveProgress(progress);panel.close();settings();});
}
function localDateKey(date){
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
function daily(){
 const launch=new Date(2026,10,28);
 const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const todayUtc=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
 const launchUtc=Date.UTC(2026,10,28);
 const challenge=Math.floor((todayUtc-launchUtc)/86400000)+1;
 if(challenge<1){
  modal('Daily challenges',`<p>The first daily challenge unlocks on <strong>28 November 2026</strong>.</p><p>Challenge 1 is date-locked until launch day.</p>`,[{label:'Understood',primary:true}]);return;
 }
 const dateKey=localDateKey(today);
 const dailyData=generateDailyChallenge(dateKey);
 const completed=progress.daily?.completed?.[challenge];
 modal('The daily mix',`
  <div class="daily-modal-art"><span>DAILY ${String(challenge).padStart(3,'0')}</span><strong>${dailyData.theme}</strong></div>
  <p>${today.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
  <p>${completed?'You have already cleared today’s mix.':'Seven words, one mixed grid and a separate daily score. This puzzle does not affect campaign progress.'}</p>
  ${completed?`<p><strong>Recorded score:</strong> ${completed.score.toLocaleString()} points</p>`:''}
 `,[
  [{label:completed?'Replay today’s mix':'Start daily mix',primary:true,onClick:()=>start(0,{dailyChallenge:challenge,dailyDate:dateKey,replay:!!completed})}],
  {label:'Close'}
 ]);
}
function resetConfirm(){
 modal('Reset all progress?',`<p>This removes campaign progress, account score, daily history and settings saved in this browser. This cannot be undone.</p>`,[
  {label:'Cancel'},
  {label:'Reset progress',primary:true,onClick:()=>{progress=resetProgress();setTheme();home();toast('Progress reset');}}
 ]);
}
$('#theme-toggle').addEventListener('click',()=>{progress.settings.dark=!isDark();saveProgress(progress);setTheme();});
$('#sound-toggle').addEventListener('click',()=>{progress.settings.sound=!progress.settings.sound;saveProgress(progress);setTheme();toast(progress.settings.sound?'Sound on':'Sound off');});
$$('[data-action="home"]').forEach(button=>button.addEventListener('click',home));
setTheme();home();
