// Generates every campaign chapter and a year of daily puzzles, then checks each one.
// Run: node tests/validate.mjs
import {getGroups,generateLevel,generateDailyChallenge,validateLevel,validateWordSearch,orderAsTrace,isTracePath,makeWordSearch,SEARCH_DIRS,seeded} from '../js/puzzleGenerator.js';

const total=getGroups().reduce((n,g)=>n+g.levelCount,0);
let checked=0,failures=0;
const fail=(id,msg)=>{failures++;console.error('FAIL',id,msg);};

for(let level=1;level<=total;level++){
 try{
  const a=generateLevel(level),b=generateLevel(level);
  if(JSON.stringify(a.themeGrid)!==JSON.stringify(b.themeGrid)||JSON.stringify(a.search.grid)!==JSON.stringify(b.search.grid))fail(level,'not deterministic');
  const errors=validateLevel(a);
  if(errors.length)fail(level,errors.join('; '));
  // Every recorded trace must be accepted by the same checks the game uses, in order and shuffled.
  a.words.forEach((w,i)=>{
   const p=a.themePlacements[i];
   if(!isTracePath(a.themeGrid,p,w))fail(level,w+' trace rejected');
   if(!orderAsTrace(a.themeGrid,[...p].reverse(),w))fail(level,w+' unordered taps rejected');
  });
  // Story text and the meaning clue used by the first hint.
  if(!a.title||a.title===a.theme||!a.beat)fail(level,'missing chapter name or story line');
  a.words.forEach((w,i)=>{
   const clue=a.clues[i]||'';
   if(!clue)fail(level,w+' has no clue');
   if(clue.toUpperCase().replace(/[^A-Z]/g,' ').split(' ').includes(w))fail(level,w+' clue gives the word away');
  });
  checked++;
 }catch(e){fail(level,e.message);}
}
const titles=Array.from({length:total},(_,i)=>generateLevel(i+1).title);
if(new Set(titles).size!==titles.length)fail('titles','chapter names repeat');
if(getGroups().some(g=>!g.epilogue))fail('epilogue','a collection has no epilogue');
const start=new Date(2026,10,28);
for(let d=0;d<366;d++){
 const date=new Date(start.getFullYear(),start.getMonth(),start.getDate()+d);
 const key=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
 try{
  const daily=generateDailyChallenge(key);
  const errors=validateWordSearch(daily.search);
  if(errors.length)fail(key,errors.join('; '));
  checked++;
 }catch(e){fail(key,e.message);}
}
// Puzzle-maker style lists where one word sits inside another must still build and validate.
for(const words of [['CATS','CAT','DOG','BIRD','FISH'],['KEY','KEYRING','LOCKET','COMPASS'],['BEE','BEETLE','ANT','MOTH','FLY']]){
 try{
  const s=makeWordSearch(words,Math.max(9,Math.max(...words.map(w=>w.length))+1),SEARCH_DIRS.Hard,seeded(words.length*7919));
  const errors=validateWordSearch(s);
  if(errors.length)fail(words.join('/'),errors.join('; '));
  checked++;
 }catch(e){fail(words.join('/'),e.message);}
}
// Difficulty guard: no campaign word may be longer than 8 letters, so no chapter needs rare vocabulary or huge words.
for(let level=1;level<=total;level++){const d=generateLevel(level);const long=[...d.words,d.key].filter(w=>w.length>8);if(long.length)fail('level '+level,'word too long: '+long.join(', '));}
console.log(`${checked} puzzles checked, ${failures} failures`);
process.exit(failures?1:0);
