import {CHAPTERS,WORD_CLUES,EPILOGUES} from './chapterText.js?v=20261202-2026-starlight';
// Letterbound campaign: five story collections, ten approachable chapters per collection.
const GROUPS = [
 {id:'flour-hearth',title:'The Flour & Hearth',subtitle:'A journey through a bustling old bakery.',story:'The old town bakery is preparing for its grand reopening. Help the team rediscover familiar recipes, fill the counters and welcome the neighbourhood back.',mood:'bakery',levels:[
  ['Bread basics',['BREAD','LOAF','ROLL','TOAST','CRUMB'],'OVEN','The hot machine used to bake bread and cakes.'],
  ['Morning treats',['MUFFIN','WAFFLE','SCONE','BAGEL','CEREAL'],'JAM','A sweet fruit spread often put on toast.'],
  ['Cake time',['CAKE','SPONGE','ICING','CREAM','CANDLE'],'PARTY','A celebration with guests, food and games.'],
  ['Biscuits & cookies',['COOKIE','BISCUIT','WAFER','CRACKER','MACAROON'],'TEA','A hot drink often served with biscuits.'],
  ['Sweet treats',['HONEY','SYRUP','FUDGE','TOFFEE','CANDY'],'JAR','A glass container that honey and sweets are kept in.'],
  ['Bakery tools',['WHISK','SPOON','TONGS','TRAY','MIXER'],'APRON','Something a baker wears to protect their clothes.'],
  ['Pies & tarts',['PUMPKIN','CHERRY','LEMON','TART','CRUST'],'PASTRY','A dough used to make pies and tarts.'],
  ['Chocolate treats',['COCOA','TRUFFLE','BROWNIE','MOUSSE','CHIP'],'MILK','A drink that can also be used in hot chocolate.'],
  ['Breads around the world',['PITA','NAAN','BAGUETTE','TORTILLA','PRETZEL'],'WHEAT','The grain that most bread is made from.'],
  ['The grand opening',['RIBBON','CROWD','GUEST','BANNER','SCISSORS'],'SMILE','The friendly expression that welcomes a customer.']
 ]},
 {id:'wildwood',title:'The Wildwood Expedition',subtitle:'A field journal from forests, oceans and distant habitats.',story:'Join the expedition team as they explore familiar habitats, spot wildlife and restore the Wildwood reserve. Every chapter adds a page to the field journal.',mood:'wildwood',levels:[
  ['Forest animals',['FOX','DEER','BEAR','WOLF','MOOSE'],'TREE','A tall plant that gives woodland animals shelter.'],
  ['Common birds',['ROBIN','SPARROW','DUCK','PIGEON','SWAN'],'NEST','A home that a bird builds for its eggs.'],
  ['Ocean animals',['WHALE','SHARK','SEAL','CRAB','SQUID'],'CORAL','Colourful sea life that forms reefs.'],
  ['Pond & river life',['FROG','TOAD','SNAKE','TURTLE','OTTER'],'WATER','The clear liquid found in rivers and ponds.'],
  ['Bugs & butterflies',['ANT','BEE','MOTH','FLY','BEETLE'],'FLOWER','The colourful part of a plant that bees visit.'],
  ['Grassland animals',['LION','ZEBRA','RHINO','GIRAFFE','BUFFALO'],'HERD','A large group of grazing animals that live and travel together.'],
  ['Mountain trails',['GOAT','SHEEP','YAK','PUMA','LLAMA'],'PEAK','The highest point of a mountain.'],
  ['Night-time wildlife',['OWL','BAT','HEDGEHOG','BADGER','MOUSE'],'NIGHT','The dark part of the day after sunset.'],
  ['Rainforest animals',['MONKEY','SLOTH','TIGER','PARROT','TOUCAN'],'JUNGLE','A thick tropical forest full of life.'],
  ['Wildlife protectors',['PANDA','GORILLA','ELEPHANT','LEOPARD','KOALA'],'NATURE','The plants, animals and places of the natural world.']
 ]},
 {id:'atlas',title:'The Atlas Society',subtitle:'A passport full of places, people and landmarks.',story:'The Atlas Society has lost its collection of travel journals. Visit familiar countries, recognise famous places and piece together the society’s world map.',mood:'atlas',levels:[
  ['Island places',['JAPAN','CUBA','IRELAND','ICELAND','JAMAICA'],'SEA','The salt water that surrounds every island.'],
  ['European cities',['LONDON','PARIS','ROME','MADRID','BERLIN'],'TRAIN','A vehicle that carries passengers along a railway.'],
  ['Famous landmarks',['PYRAMID','TEMPLE','CASTLE','TOWER','BRIDGE'],'STONE','A hard natural material used to build old landmarks.'],
  ['African places',['SAHARA','NILE','CAIRO','KENYA','SAFARI'],'DESERT','A very dry place with little rainfall.'],
  ['Asian journeys',['TOKYO','BEIJING','DELHI','BANGKOK','DUBAI'],'PLANE','A vehicle that flies people around the world.'],
  ['The Americas',['CANADA','BRAZIL','MEXICO','CHILE','PERU'],'MAP','A drawing that helps you find your way.'],
  ['World languages',['ENGLISH','FRENCH','SPANISH','ARABIC','GERMAN'],'WORDS','The parts of a language that carry meaning.'],
  ['Mountain routes',['ALPS','ANDES','SUMMIT','VALLEY','TRAIL'],'HIKING','Walking a long route through the countryside.'],
  ['Coastal escapes',['BEACH','SHORE','SAND','CLIFF','WAVE'],'OCEAN','A huge area of salt water.'],
  ['Our world',['EARTH','MOUNTAIN','RIVER','ISLAND','COUNTRY'],'GLOBE','A round model of the Earth.']
 ]},
 {id:'curious-kitchen',title:'The Curious Kitchen',subtitle:'A collection of ingredients, flavours and food traditions.',story:'A travelling chef is building a recipe book. Gather familiar ingredients, learn simple techniques and explore favourite foods from around the world.',mood:'kitchen',levels:[
  ['Orchard fruit',['APPLE','PEAR','PLUM','PEACH','GRAPE'],'JUICE','A drink made by squeezing fruit.'],
  ['Tropical fruit',['MANGO','BANANA','PAPAYA','LIME','MELON'],'COCONUT','A large fruit with a hard brown shell.'],
  ['Garden vegetables',['CARROT','ONION','PEA','CORN','POTATO'],'SALAD','A meal made with fresh vegetables.'],
  ['Fresh herbs',['BASIL','MINT','PARSLEY','SAGE','ROSEMARY'],'GARDEN','The outdoor patch where herbs, flowers and vegetables grow.'],
  ['Spices & flavour',['SALT','PEPPER','GARLIC','GINGER','MUSTARD'],'TASTE','The flavour you notice when eating.'],
  ['Italian favourites',['PIZZA','PASTA','RAVIOLI','RISOTTO','PESTO'],'CHEESE','A food made from milk.'],
  ['Street food',['TACO','KEBAB','NACHOS','FRIES','BURGER'],'SAUCE','A liquid topping added to food.'],
  ['Baking basics',['FLOUR','SUGAR','YEAST','BUTTER','DOUGH'],'BAKER','The person whose job is making bread and cakes.'],
  ['Global favourites',['CURRY','SUSHI','DUMPLING','NOODLE','SOUP'],'MENU','The list of dishes you choose from in a restaurant.'],
  ['The chef’s table',['RECIPE','DINNER','LUNCH','DESSERT','KITCHEN'],'TABLE','The furniture people sit at to eat.']
 ]} ,
 {id:'starlight',title:'The Starlight Observatory',subtitle:'A night-sky logbook of planets, rockets and falling stars.',story:'High on a quiet hill, an old observatory is waking up. Look through the lens, follow the planets and chart the night sky one page of the logbook at a time.',mood:'starlight',levels:[
  ['Sun & moon',['SUN','MOON','STAR','SKY','NIGHT'],'PLANET','A large world that travels around a star.'],
  ['The planets',['EARTH','MARS','VENUS','SATURN','JUPITER'],'ORBIT','The curved path one body takes around another.'],
  ['Rocket launch',['ROCKET','LAUNCH','FUEL','ENGINE','PILOT'],'SPACE','The huge emptiness beyond the air around Earth.'],
  ['Astronauts',['HELMET','SUIT','CAPSULE','CREW','FLOAT'],'MISSION','A special job or journey with a clear goal.'],
  ['The telescope',['LENS','MIRROR','TUBE','FOCUS','VIEW'],'DOME','The rounded roof of an observatory.'],
  ['Shooting stars',['COMET','METEOR','GALAXY','TAIL','DUST'],'WISH','What people make when they see a falling star.'],
  ['Constellations',['ORION','BEAR','SWAN','LION','HUNTER'],'PATTERN','A shape or design that repeats.'],
  ['Moonwatch',['CRATER','TIDE','PHASE','LUNAR','ECLIPSE'],'SHADOW','The dark shape made when light is blocked.'],
  ['Space travel',['SATELLITE','ALIEN','ROVER','STATION','SIGNAL'],'FUTURE','The time that has not happened yet.'],
  ['First light',['DAWN','HORIZON','SUNRISE','WONDER','JOURNEY'],'MORNING','The early part of the day.']
 ]}
];

const DAILY_BANK=[
 {theme:'Retro Arcade',words:['PIXEL','JOYSTICK','ARCADE','BONUS','LASER','LEVEL','COIN']},
 {theme:'Ocean Signals',words:['WAVE','ANCHOR','CORAL','CURRENT','SAILOR','BOAT','SHELL']},
 {theme:'Weather Watch',words:['THUNDER','BREEZE','TORNADO','DRIZZLE','CLOUD','FROST','SUNRISE']},
 {theme:'Mythical Creatures',words:['DRAGON','PHOENIX','UNICORN','MERMAID','GIANT','FAIRY','WIZARD']},
 {theme:'Film Night',words:['DIRECTOR','CAMERA','SCRIPT','ACTOR','SCENE','STUDIO','CINEMA']},
 {theme:'Music Festival',words:['RHYTHM','MELODY','GUITAR','DRUMMER','CHORUS','TEMPO','STAGE']},
 {theme:'Space Signals',words:['ROCKET','ORBIT','COMET','PLANET','ASTEROID','MOON','STAR']},
 {theme:'Winter Wonders',words:['MITTEN','FROST','SCARF','ICICLE','COCOA','SLEDGE','SNOWFLAKE']},
 {theme:'Sports Day',words:['SPRINT','HURDLE','MEDAL','RELAY','WHISTLE','PODIUM','JAVELIN']},
 {theme:'Mystery Objects',words:['COMPASS','LOCKET','KEY','LANTERN','MIRROR','NOTEBOOK','KEYRING']},
 {theme:'Christmas Special',words:['REINDEER','TINSEL','WREATH','STOCKING','SNOWMAN','CAROL','PRESENT']}
];

const DIRS=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
// cyrb-style string hash and mulberry32 PRNG: every chapter and daily is reproducible from its seed.
export const hash=value=>{let h1=0xdeadbeef,h2=0x41c6ce57;for(const ch of String(value)){const c=ch.charCodeAt(0);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (h1^h2)>>>0;};
export const seeded=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};};
const shuffleWith=(a,rng)=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};

export function getGroups(){return GROUPS.map((group,index)=>({...group,index,epilogue:EPILOGUES[group.id]||'',levelCount:group.levels.length,firstLevel:GROUPS.slice(0,index).reduce((n,g)=>n+g.levels.length,1)}));}
export function getLevelData(level){
 let offset=1;
 for(let gi=0;gi<GROUPS.length;gi++){
  const group=GROUPS[gi];
  if(level<offset+group.levels.length){
   const local=level-offset;
   const [theme,words,key,keyClue]=group.levels[local];
   const stars=local<3?1:local<7?2:3;
   return {level,groupId:group.id,groupTitle:group.title,groupStory:group.story,groupMood:group.mood,groupIndex:gi,chapter:local+1,stars,difficulty:stars===1?'Easy':stars===2?'Medium':'Hard',theme,collection:group.title,words,key,keyClue,groupSize:group.levels.length,
    title:CHAPTERS[level-1]?.[0]||theme,beat:CHAPTERS[level-1]?.[1]||'',clues:words.map(word=>WORD_CLUES[word]||''),groupId:group.id};
  }
  offset+=group.levels.length;
 }
 throw new RangeError('Unknown campaign level: '+level);
}
export function getDifficulty(level){return getLevelData(level).difficulty;}

function candidatePaths(word,grid,size,limit,rng){
 const out=[];
 function walk(index,r,c,path,used){
  if(out.length>=limit)return;
  if(index===word.length){out.push(path);return;}
  for(const [dr,dc] of shuffleWith(DIRS,rng)){
   const nr=r+dr,nc=c+dc,k=nr*size+nc;
   if(nr<0||nr>=size||nc<0||nc>=size||used.has(k))continue;
   const existing=grid[nr][nc];
   if(existing&&existing!==word[index])continue;
   used.add(k);walk(index+1,nr,nc,[...path,[nr,nc]],used);used.delete(k);
  }
 }
 for(let r=0;r<size;r++)for(let c=0;c<size;c++){
  if(!grid[r][c]||grid[r][c]===word[0])walk(1,r,c,[[r,c]],new Set([r*size+c]));
 }
 return shuffleWith(out,rng);
}
function canonicalPath(path){const a=path.map(([r,c])=>r+','+c).join('|'),b=[...path].reverse().map(([r,c])=>r+','+c).join('|');return a<b?a:b;}

export function makeThemeGrid(words,size=5,rng=Math.random){
 const grid=Array.from({length:size},()=>Array(size).fill(''));
 const placements=Array(words.length).fill(null);
 const ordered=words.map((word,index)=>({word,index})).sort((a,b)=>b.word.length-a.word.length);
 function solve(i){
  if(i===ordered.length)return true;
  const {word,index}=ordered[i];
  const usedPaths=new Set(placements.filter(Boolean).map(canonicalPath));
  const candidates=candidatePaths(word,grid,size,220,rng).filter(path=>!usedPaths.has(canonicalPath(path)));
  for(const path of candidates){
   let valid=true;
   for(let j=0;j<path.length;j++){const [r,c]=path[j];if(grid[r][c]&&grid[r][c]!==word[j]){valid=false;break;}}
   if(!valid)continue;
   const changed=[];
   path.forEach(([r,c],j)=>{if(!grid[r][c]){grid[r][c]=word[j];changed.push([r,c]);}});
   placements[index]=path;
   if(solve(i+1))return true;
   placements[index]=null;changed.forEach(([r,c])=>grid[r][c]='');
  }
  return false;
 }
 if(!solve(0))throw new Error('Could not construct theme grid for '+words.join(', '));
 for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(!grid[r][c])grid[r][c]=ALPHABET[Math.floor(rng()*26)];
 const result={grid,placements,size};
 const errors=validateThemeGrid(result,words);
 if(errors.length)throw new Error('Theme grid validation failed: '+errors.join('; '));
 return result;
}

function placeWord(grid,word,size,dirs,usedPaths,rng=Math.random){
 for(let attempt=0;attempt<1200;attempt++){
  const [dr,dc]=dirs[Math.floor(rng()*dirs.length)];
  const r=Math.floor(rng()*size),c=Math.floor(rng()*size);
  const er=r+dr*(word.length-1),ec=c+dc*(word.length-1);
  if(er<0||er>=size||ec<0||ec>=size)continue;
  const path=Array.from({length:word.length},(_,i)=>[r+dr*i,c+dc*i]);
  if(usedPaths.has(canonicalPath(path)))continue;
  let ok=true;
  for(let i=0;i<word.length;i++){const [rr,cc]=path[i];if(grid[rr][cc]&&grid[rr][cc]!==word[i]){ok=false;break;}}
  if(!ok)continue;
  path.forEach(([rr,cc],i)=>grid[rr][cc]=word[i]);usedPaths.add(canonicalPath(path));return path;
 }
 return null;
}
export function makeWordSearch(words,size=11,dirs=DIRS,rng=Math.random){
 size=Math.max(size,...words.map(w=>w.length));
 for(let attempt=0;attempt<120;attempt++){
  const grid=Array.from({length:size},()=>Array(size).fill(''));
  const placements=Array(words.length).fill(null),used=new Set();
  let ok=true;
  const ordered=words.map((word,index)=>({word,index})).sort((a,b)=>b.word.length-a.word.length);
  for(const {word,index} of ordered){const path=placeWord(grid,word,size,dirs,used,rng);if(!path){ok=false;break;}placements[index]=path;}
  if(!ok)continue;
  const empty=[];
  for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(!grid[r][c])empty.push([r,c]);
  // Random filler can accidentally spell a word a second time. Refill until every word is unique.
  for(let fill=0;fill<40;fill++){
   empty.forEach(([r,c])=>grid[r][c]=ALPHABET[Math.floor(rng()*26)]);
   const result={grid:grid.map(row=>[...row]),placements,words:[...words],size};
   if(validateWordSearch(result).length===0)return result;
  }
 }
 throw new Error('Word search placement failed for '+words.join(', '));
}

/* ---------- validation ---------- */
const cellKey=([r,c])=>r+','+c;
const isAdjacent=(a,b)=>Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))===1;

/* True when `path` is a chain of distinct, touching cells that spells `word`. */
export function isTracePath(grid,path,word){
 if(path.length!==word.length)return false;
 const seen=new Set();
 for(let i=0;i<path.length;i++){
  const [r,c]=path[i];
  if(!grid[r]||grid[r][c]!==word[i]||seen.has(cellKey(path[i])))return false;
  if(i&&!isAdjacent(path[i-1],path[i]))return false;
  seen.add(cellKey(path[i]));
 }
 return true;
}

/* Given an unordered set of cells, find an order that traces `word`, or null. */
export function orderAsTrace(grid,cells,word){
 if(cells.length!==word.length)return null;
 const out=[],used=new Array(cells.length).fill(false);
 const walk=i=>{
  if(i===word.length)return true;
  for(let k=0;k<cells.length;k++){
   if(used[k])continue;
   const [r,c]=cells[k];
   if(grid[r][c]!==word[i]||(i&&!isAdjacent(out[i-1],cells[k])))continue;
   used[k]=true;out.push(cells[k]);
   if(walk(i+1))return true;
   used[k]=false;out.pop();
  }
  return false;
 };
 return walk(0)?out:null;
}

export function validateThemeGrid(theme,words){
 const errors=[];
 const {grid,placements,size}=theme;
 if(grid.length!==size||grid.some(row=>row.length!==size||row.some(ch=>!/^[A-Z]$/.test(ch))))errors.push('theme grid has empty cells');
 words.forEach((word,i)=>{if(!placements[i]||!isTracePath(grid,placements[i],word))errors.push(word+' has no valid trace');});
 return errors;
}

/* Every straight-line occurrence of a word (8 directions), as sorted cell keys. */
function lineOccurrences(grid,word){
 const size=grid.length,found=new Map();
 for(let r=0;r<size;r++)for(let c=0;c<size;c++){
  if(grid[r][c]!==word[0])continue;
  for(const [dr,dc] of DIRS){
   const cells=[];
   for(let k=0;k<word.length;k++){
    const rr=r+dr*k,cc=c+dc*k;
    if(rr<0||cc<0||rr>=size||cc>=size||grid[rr][cc]!==word[k])break;
    cells.push([rr,cc]);
   }
   if(cells.length===word.length)found.set(cells.map(cellKey).sort().join('|'),cells);
  }
 }
 return [...found.values()];
}

export function validateWordSearch(search){
 const errors=[];
 const {grid,placements,words}=search;
 const placedSets=placements.map(p=>new Set(p.map(cellKey)));
 words.forEach((word,i)=>{
  const p=placements[i];
  if(!p||p.map(([r,c])=>grid[r][c]).join('')!==word){errors.push(word+' cells do not spell it');return;}
  // An occurrence that sits wholly inside a longer listed word (e.g. EAGLE inside a longer word) is not a duplicate.
  const extra=lineOccurrences(grid,word).filter(cells=>{
   const key=cells.map(cellKey).sort().join('|');
   if(key===p.map(cellKey).sort().join('|'))return false;
   return !placedSets.some((set,j)=>j!==i&&words[j].length>word.length&&cells.every(cell=>set.has(cellKey(cell))));
  });
  if(extra.length)errors.push(word+' appears '+(extra.length+1)+' times');
 });
 return errors;
}

export function validateLevel(level){
 return validateThemeGrid({grid:level.themeGrid,placements:level.themePlacements,size:level.themeGrid.length},level.words)
  .concat(validateWordSearch(level.search));
}

export const SEARCH_DIRS={
 Easy:[[0,1],[1,0],[1,1]],
 Medium:[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0]],
 Hard:DIRS
};
/* Same chapter + same seed = same puzzle, so replays are fair and in-progress games can resume. */
export function generateLevel(level,seed='v2'){
 const data=getLevelData(level);
 const rng=seeded(hash('letterbound/'+seed+'/chapter/'+level));
 // Keep every tier approachable; later chapters still grow, but avoid oversized grids.
 const themeSize=4+data.stars;
 const searchSize=7+data.stars;
 const theme=makeThemeGrid(data.words,themeSize,rng);
 const searchWords=[...data.words,data.key];
 const search=makeWordSearch(searchWords,searchSize,SEARCH_DIRS[data.difficulty],rng);
 const out={...data,seed,themeGrid:theme.grid,themePlacements:theme.placements,searchWords,search};
 const errors=validateLevel(out);
 if(errors.length)throw new Error('Chapter '+level+' failed validation: '+errors.join('; '));
 return out;
}
export function generateDailyChallenge(dateKey){
 const date=new Date(dateKey+'T12:00:00');
 const christmas=date.getMonth()===11&&date.getDate()===25;
 const index=christmas?DAILY_BANK.length-1:hash(dateKey)%(DAILY_BANK.length-1);
 const template=DAILY_BANK[index];
 const rng=seeded(hash(dateKey));
 const words=[...template.words];
 const tier=hash(dateKey)%3;
 const difficulty=['Easy','Medium','Hard'][tier];
 const directions=[SEARCH_DIRS.Easy,SEARCH_DIRS.Medium,SEARCH_DIRS.Hard][tier];
 const search=makeWordSearch(words,10+tier,directions,rng);
 return {dailyMode:true,level:0,theme:template.theme,collection:'DAILY MIX',difficulty,words,key:null,keyClue:null,searchWords:words,search,challengeDate:dateKey,challengeTitle:christmas?'Christmas Special':'The Daily Mix'};
}
