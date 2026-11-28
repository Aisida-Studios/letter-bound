// Letterbound campaign: four story collections, ten chapters per collection.
const GROUPS = [
 {id:'flour-hearth',title:'The Flour & Hearth',subtitle:'A journey through a bustling old bakery.',story:'The old town bakery is preparing for its grand reopening. Help the team rediscover recipes, stock the counters and earn the Golden Rolling Pin.',mood:'bakery',levels:[
 ['Bread basics',['LOAF','CRUST','YEAST','DOUGH','RYE'],'PASTRY','A rich dough used to make pies, tarts and other baked goods.'],
 ['Morning pastries',['CROISSANT','DANISH','ECLAIR','TURNOVER','SCONE'],'CAKE','A sweet baked centrepiece, often layered and decorated.'],
 ['Celebration cakes',['SPONGE','GATEAU','ICING','FONDANT','GANACHE'],'BISCUIT','A small crisp baked treat, often served with tea.'],
 ['Biscuits & cookies',['SHORTBREAD','GINGER','WAFER','OATCAKE','MACAROON'],'FILLING','What is placed between layers or inside a pastry.'],
 ['Sweet fillings',['CUSTARD','JAM','CREAM','LEMONCURD','MARZIPAN'],'EQUIPMENT','The tools and machines used in a bakery.'],
 ['Bakery equipment',['WHISK','SPATULA','SIFTER','TRAY','ROLLINGPIN'],'TART','An open pastry case with a sweet or savoury topping.'],
 ['Tarts & pies',['APPLEPIE','FLAN','TARTLET','QUICHE','COBBLER'],'CHOCOLATE','A sweet food made using cacao.'],
 ['Chocolate craft',['TRUFFLE','PRALINE','EARWARMER','FUDGE','TEMPER'],'WORLD','The Earth and all its countries and peoples.'],
 ['World bakery',['BAGEL','PRETZEL','BRIOCHE','FOCACCIA','CHALLAH'],'OPENING','The start of an event or a new business.'],
 ['The grand opening',['PATISSERIE','SOURDOUGH','MERINGUE','PROFITEROLE','CINNAMONROLL'],'WILDLIFE','Animals and plants living naturally in the wild.']
 ]},
 {id:'wildwood',title:'The Wildwood Expedition',subtitle:'A field journal from forests, oceans and distant habitats.',story:'Join the expedition team as they map habitats, identify wildlife and restore the Wildwood reserve. Every chapter unlocks a new page in the field journal.',mood:'wildwood',levels:[
 ['Forest mammals',['BADGER','FOX','DEER','OTTER','SQUIRREL'],'BIRDS','Feathered animals, many of which can fly.'],
 ['Birdwatching',['ROBIN','EAGLE','HERON','PUFFIN','KINGFISHER'],'OCEAN','A vast body of salt water.'],
 ['Ocean life',['DOLPHIN','OCTOPUS','SEAHORSE','SHARK','JELLYFISH'],'REPTILES','A group of cold-blooded vertebrate animals.'],
 ['Reptiles & amphibians',['GECKO','IGUANA','TORTOISE','NEWT','SALAMANDER'],'INSECTS','Small animals with six legs and usually wings.'],
 ['Insects & pollinators',['BEETLE','BUTTERFLY','DRAGONFLY','BUMBLEBEE','LADYBIRD'],'GRASSLAND','An open habitat dominated by grasses.'],
 ['Grassland giants',['ELEPHANT','GIRAFFE','RHINOCEROS','ZEBRA','BUFFALO'],'MOUNTAIN','A high natural elevation above surrounding land.'],
 ['Mountain wildlife',['IBEX','EAGLE','MARMOT','SNOWLEOPARD','CHAMOIS'],'NOCTURNAL','Active during the night rather than the day.'],
 ['Nocturnal animals',['BADGER','HEDGEHOG','POSSUM','BARNOWL','FIREFLY'],'RAINFOREST','A dense forest receiving heavy rainfall.'],
 ['Rainforest discoveries',['JAGUAR','TAPIR','TOUCAN','SLOTH','ANACONDA'],'GUARDIANS','People who protect something valuable.'],
 ['Guardians of the wild',['WOLVERINE','ORANGUTAN','ALBATROSS','CHEETAH','PLATYPUS'],'ATLAS','A collection of maps, often bound as a book.']
 ]},
 {id:'atlas',title:'The Atlas Society',subtitle:'A passport full of places, people and landmarks.',story:'The Atlas Society has lost its collection of travel journals. Explore continents, discover landmarks and piece together the society’s great world map.',mood:'atlas',levels:[
 ['Island nations',['JAPAN','ICELAND','CUBA','MALTA','FIJI'],'CAPITALS','Cities where national governments are based.'],
 ['European capitals',['LONDON','PARIS','BERLIN','MADRID','LISBON'],'WONDERS','Remarkable places or creations that inspire awe.'],
 ['Ancient wonders',['PYRAMID','COLOSSEUM','STONEHENGE','PETRA','ACROPOLIS'],'AFRICA','A large continent south of Europe.'],
 ['African landscapes',['SAHARA','SERENGETI','NILE','KILIMANJARO','OKAVANGO'],'ASIA','The largest continent on Earth.'],
 ['Asian journeys',['THAILAND','VIETNAM','NEPAL','MONGOLIA','CAMBODIA'],'AMERICAS','The continents of North and South America.'],
 ['The Americas',['BRAZIL','CANADA','MEXICO','CHILE','PERU'],'LANGUAGES','Systems of words and signs used to communicate.'],
 ['Languages & scripts',['SPANISH','ARABIC','HINDI','SWEDISH','JAPANESE'],'MOUNTAINS','Large natural rises of land with high peaks.'],
 ['Mountain routes',['ANDES','ALPS','HIMALAYA','ATLAS','ROCKIES'],'COASTAL','Relating to land beside the sea.'],
 ['Coastal escapes',['LAGOON','HARBOR','PENINSULA','ESTUARY','SEASIDE'],'EARTH','The planet on which we live.'],
 ['The world map',['CONTINENT','EQUATOR','HEMISPHERE','LONGITUDE','LATITUDE'],'KITCHEN','A room or place where food is prepared.']
 ]},
 {id:'curious-kitchen',title:'The Curious Kitchen',subtitle:'A collection of ingredients, flavours and food traditions.',story:'A travelling chef is building a remarkable recipe book. Gather ingredients, learn techniques and explore food traditions from around the world.',mood:'kitchen',levels:[
 ['Orchard fruit',['APPLE','PEAR','PLUM','PEACH','APRICOT'],'TROPICAL','Relating to the hot regions around the equator.'],
 ['Tropical fruit',['MANGO','PAPAYA','PINEAPPLE','GUAVA','LYCHEE'],'VEGETABLE','An edible plant or part of a plant.'],
 ['Garden vegetables',['CARROT','RADISH','TURNIP','SPINACH','COURGETTE'],'HERBS','Aromatic plants used to season food.'],
 ['Herbs & aromatics',['BASIL','THYME','ROSEMARY','OREGANO','PARSLEY'],'SPICES','Dried ingredients used to add flavour and aroma.'],
 ['Spices & heat',['PAPRIKA','CUMIN','SAFFRON','TURMERIC','CARDAMOM'],'ITALIAN','Relating to Italy, its people or its cuisine.'],
 ['Italian classics',['RISOTTO','GNOCCHI','RAVIOLI','LASAGNA','POLENTA'],'STREETFOOD','Food prepared and sold ready to eat in public places.'],
 ['Street food',['TAQUITO','FALAFEL','DUMPLING','AREPA','SATAY'],'BAKING','Cooking food using dry heat in an oven.'],
 ['Baking science',['GLUTEN','EMULSION','CARAMEL','FERMENT','GELATIN'],'FLAVOURS','The qualities of food detected by taste and smell.'],
 ['Global flavours',['KIMCHI','TAHINI','MISOSOUP','PAELLA','COUSCOUS'],'CHEF','A professional cook.'],
 ['The chef’s table',['GASTRONOMY','VINAIGRETTE','REDUCTION','CONSOMME','CHARCUTERIE'],'WORDMASTER','A person with exceptional skill using words.']
 ]}
];

const DAILY_BANK=[
 {theme:'Retro Arcade',words:['PIXEL','JOYSTICK','ARCADE','BONUS','LASER','LEVEL','COIN']},
 {theme:'Ocean Signals',words:['TIDAL','ANCHOR','CORAL','CURRENT','MARINER','BUOY','KELP']},
 {theme:'Weather Watch',words:['THUNDER','BREEZE','TORNADO','DRIZZLE','CLOUD','FROST','SUNRISE']},
 {theme:'Mythical Creatures',words:['DRAGON','PHOENIX','GRIFFIN','UNICORN','KRAKEN','CENTAUR','HYDRA']},
 {theme:'Film Night',words:['DIRECTOR','CAMERA','SCRIPT','ACTOR','SCENE','STUDIO','CINEMA']},
 {theme:'Music Festival',words:['RHYTHM','MELODY','GUITAR','DRUMMER','CHORUS','TEMPO','STAGE']},
 {theme:'Space Signals',words:['ROCKET','ORBIT','COMET','PULSAR','ASTEROID','LUNAR','TELESCOPE']},
 {theme:'Winter Wonders',words:['MITTEN','FROST','SCARF','ICICLE','COCOA','SLEDGE','SNOWFLAKE']},
 {theme:'Sports Day',words:['SPRINT','HURDLE','MEDAL','RELAY','WHISTLE','PODIUM','JAVELIN']},
 {theme:'Mystery Objects',words:['COMPASS','LOCKET','CIPHER','LANTERN','GOBLET','SCROLL','KEYHOLE']},
 {theme:'Christmas Special',words:['REINDEER','TINSEL','WREATH','STOCKING','SNOWMAN','CAROL','PRESENT']}
];

const DIRS=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
// cyrb-style string hash and mulberry32 PRNG: every chapter and daily is reproducible from its seed.
export const hash=value=>{let h1=0xdeadbeef,h2=0x41c6ce57;for(const ch of String(value)){const c=ch.charCodeAt(0);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (h1^h2)>>>0;};
export const seeded=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};};
const shuffleWith=(a,rng)=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};

export function getGroups(){return GROUPS.map((group,index)=>({...group,index,levelCount:group.levels.length,firstLevel:GROUPS.slice(0,index).reduce((n,g)=>n+g.levels.length,1)}));}
export function getLevelData(level){
 let offset=1;
 for(let gi=0;gi<GROUPS.length;gi++){
  const group=GROUPS[gi];
  if(level<offset+group.levels.length){
   const local=level-offset;
   const [theme,words,key,keyClue]=group.levels[local];
   const stars=local<3?1:local<7?2:3;
   return {level,groupId:group.id,groupTitle:group.title,groupStory:group.story,groupMood:group.mood,groupIndex:gi,chapter:local+1,stars,difficulty:stars===1?'Easy':stars===2?'Medium':'Hard',theme,collection:group.title,words,key,keyClue,groupSize:group.levels.length};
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
export function generateLevel(level,seed='v1'){
 const data=getLevelData(level);
 const rng=seeded(hash('letterbound/'+seed+'/chapter/'+level));
 const themeSize=5+data.stars;
 const searchSize=8+data.stars*2;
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
 const search=makeWordSearch(words,13,DIRS,rng);
 return {dailyMode:true,level:0,theme:template.theme,collection:'DAILY MIX',difficulty:'Daily',words,key:null,keyClue:null,searchWords:words,search,challengeDate:dateKey,challengeTitle:christmas?'Christmas Special':'The Daily Mix'};
}
