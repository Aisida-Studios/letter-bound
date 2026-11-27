
const BANK = [
 {collection:'Everyday favourites',theme:'Baked goods',key:'WILDLIFE',keyClue:"The natural world of untamed animals and living things.",words:['SCONE','BROWNIE','BISCUIT','DONUT','CUPCAKE']},
 {collection:'Nature & wildlife',theme:'Wild animals',key:'COUNTRY',keyClue:"A nation, such as Japan, Brazil or Canada.",words:['TIGER','GIRAFFE','PANTHER','ZEBRA','DOLPHIN']},
 {collection:'Around the world',theme:'Countries',key:'FRUIT',keyClue:"A sweet or savoury product that grows on a plant.",words:['JAPAN','ICELAND','GERMANY','BRAZIL','CANADA']},
 {collection:'Food & drink',theme:'Fruit',key:'COMPUTER',keyClue:"A machine used for processing information and running programs.",words:['MANGO','APRICOT','CHERRY','BANANA','ORANGE']},
 {collection:'Technology',theme:'Computing',key:'COSMOS',keyClue:"The vast universe beyond Earth.",words:['PIXEL','KEYBOARD','MONITOR','CODING','NETWORK']},
 {collection:'Science',theme:'Space',key:'SPORT',keyClue:"An organised physical activity played for enjoyment or competition.",words:['COMET','PLANET','GALAXY','NEBULA','SATURN']},
 {collection:'Sport & leisure',theme:'Team sports',key:'TERRAIN',keyClue:"The shape and features of the land in an area.",words:['CRICKET','FOOTBALL','NETBALL','HOCKEY','RUGBY']},
 {collection:'Around the world',theme:'Landforms',key:'MUSIC',keyClue:"The art of arranging sounds into rhythm and melody.",words:['VALLEY','MOUNTAIN','CANYON','ISLAND','DESERT']},
 {collection:'Everyday favourites',theme:'Musical instruments',key:'GARDEN',keyClue:"A place where flowers, herbs and vegetables are grown.",words:['PIANO','GUITAR','TRUMPET','CELLO','DRUMS']},
 {collection:'Nature & wildlife',theme:'Garden plants',key:'ITALIAN',keyClue:"Someone or something connected with Italy.",words:['TULIP','ORCHID','DAISY','LAVENDER','BAMBOO']},
 {collection:'Food & drink',theme:'Italian food',key:'DOUBLE',keyClue:"To make twice as much, or a pair of something.",words:['PASTA','LASAGNA','RISOTTO','PIZZA','GNOCCHI']},
 {collection:'Wordplay',theme:'Double letters',key:'WORDMASTER',keyClue:"A person who has exceptional skill with words.",words:['LLAMA','RABBIT','COFFEE','PUZZLE','LETTER']}
];

const DIRS=[
 [-1,-1],[-1,0],[-1,1],
 [0,-1],[0,1],
 [1,-1],[1,0],[1,1]
];

const rand=n=>Math.floor(Math.random()*n);

const shuffle=a=>{
 const x=[...a];
 for(let i=x.length-1;i>0;i--){
  const j=rand(i+1);
  [x[i],x[j]]=[x[j],x[i]];
 }
 return x;
};

export function getLevelData(level){
 return BANK[(level-1)%BANK.length];
}

export function getDifficulty(level){
 return level<=4?'Easy':level<=8?'Medium':'Hard';
}

function candidatePaths(word,grid,limit=120){
 const out=[];

 function walk(index,r,c,path,used){
  if(out.length>=limit)return;

  if(index===word.length){
   out.push(path);
   return;
  }

  for(const [dr,dc] of shuffle(DIRS)){
   const nr=r+dr,nc=c+dc,k=nr*5+nc;

   if(nr<0||nr>=5||nc<0||nc>=5||used.has(k))continue;

   const existing=grid[nr][nc];
   if(existing&&existing!==word[index])continue;

   used.add(k);
   walk(index+1,nr,nc,[...path,[nr,nc]],used);
   used.delete(k);
  }
 }

 for(let r=0;r<5;r++){
  for(let c=0;c<5;c++){
   if(!grid[r][c]||grid[r][c]===word[0]){
    walk(1,r,c,[[r,c]],new Set([r*5+c]));
   }
  }
 }

 return shuffle(out);
}

function canonicalPath(path){
 const forward=path.map(([r,c])=>`${r},${c}`).join('|');
 const backward=[...path].reverse().map(([r,c])=>`${r},${c}`).join('|');
 return forward<backward?forward:backward;
}

export function makeThemeGrid(words){
 const grid=Array.from({length:5},()=>Array(5).fill(''));
 const placements=Array(words.length).fill(null);

 const ordered=words.map((word,index)=>({word,index}))
  .sort((a,b)=>b.word.length-a.word.length);

 function solve(i){
  if(i===ordered.length)return true;

  const {word,index}=ordered[i];

  const usedPaths=new Set(
   placements.filter(Boolean).map(canonicalPath)
  );

  const candidates=candidatePaths(word,grid,180)
   .filter(path=>!usedPaths.has(canonicalPath(path)));

  for(const path of candidates){
   let valid=true;

   for(let j=0;j<path.length;j++){
    const [r,c]=path[j];
    if(grid[r][c]&&grid[r][c]!==word[j]){
     valid=false;
     break;
    }
   }

   if(!valid)continue;

   const changed=[];

   path.forEach(([r,c],j)=>{
    if(!grid[r][c]){
     grid[r][c]=word[j];
     changed.push([r,c]);
    }
   });

   placements[index]=path;

   if(solve(i+1))return true;

   placements[index]=null;
   changed.forEach(([r,c])=>grid[r][c]='');
  }

  return false;
 }

 if(!solve(0)){
  throw new Error('Could not construct theme grid for '+words.join(', '));
 }

 for(let r=0;r<5;r++){
  for(let c=0;c<5;c++){
   if(!grid[r][c]){
    grid[r][c]='ABCDEFGHIJKLMNOPQRSTUVWXYZ'[rand(26)];
   }
  }
 }

 for(let i=0;i<words.length;i++){
  if(placements[i].map(([r,c])=>grid[r][c]).join('')!==words[i]){
   throw new Error('Theme path validation failed: '+words[i]);
  }
 }

 return {grid,placements};
}

function placeWord(grid,word,size,dirs,usedPaths){
 for(let attempt=0;attempt<800;attempt++){
  const [dr,dc]=dirs[rand(dirs.length)];
  const r=rand(size),c=rand(size);
  const er=r+dr*(word.length-1);
  const ec=c+dc*(word.length-1);

  if(er<0||er>=size||ec<0||ec>=size)continue;

  const path=Array.from({length:word.length},(_,i)=>[
   r+dr*i,c+dc*i
  ]);

  if(usedPaths.has(canonicalPath(path)))continue;

  let ok=true;

  for(let i=0;i<word.length;i++){
   const [rr,cc]=path[i];
   const ch=grid[rr][cc];

   if(ch&&ch!==word[i]){
    ok=false;
    break;
   }
  }

  if(!ok)continue;

  path.forEach(([rr,cc],i)=>grid[rr][cc]=word[i]);
  usedPaths.add(canonicalPath(path));

  return path;
 }

 return null;
}

export function makeWordSearch(words,difficulty){
 const cfg={
  Easy:{
   size:11,
   dirs:[[0,1],[1,0],[0,-1],[-1,0]]
  },
  Medium:{
   size:12,
   dirs:DIRS
  },
  Hard:{
   size:13,
   dirs:DIRS
  }
 }[difficulty];

 for(let attempt=0;attempt<40;attempt++){
  const grid=Array.from({length:cfg.size},()=>Array(cfg.size).fill(''));
  const placements=Array(words.length).fill(null);
  const usedPaths=new Set();
  let ok=true;

  const ordered=words.map((word,index)=>({word,index}))
   .sort((a,b)=>b.word.length-a.word.length);

  for(const {word,index} of ordered){
   const path=placeWord(grid,word,cfg.size,cfg.dirs,usedPaths);

   if(!path){
    ok=false;
    break;
   }

   placements[index]=path;
  }

  if(!ok)continue;

  for(let r=0;r<cfg.size;r++){
   for(let c=0;c<cfg.size;c++){
    if(!grid[r][c]){
     grid[r][c]='ABCDEFGHIJKLMNOPQRSTUVWXYZ'[rand(26)];
    }
   }
  }

  if(words.every((word,i)=>
   placements[i].map(([r,c])=>grid[r][c]).join('')===word
  )){
   return {
    grid,
    placements,
    words:[...words],
    size:cfg.size
   };
  }
 }

 throw new Error('Word search placement failed');
}

export function generateLevel(level,difficultyOverride='auto'){
 const data=getLevelData(level);

 const difficulty=difficultyOverride==='auto'
  ?getDifficulty(level)
  :difficultyOverride;

 const theme=makeThemeGrid(data.words);

 // The key is a real bridge to the next level's theme. It is an extra
 // word-search target, not a code assembled from arbitrary letter positions.
 const key=data.key;
 const keyPositions=[];
 const searchWords=[...data.words,key];
 const search=makeWordSearch(searchWords,difficulty);

 return {
  level,
  difficulty,
  ...data,
  themeGrid:theme.grid,
  themePlacements:theme.placements,
  keyPositions,
  key,
  searchWords,
  search
 };
}
