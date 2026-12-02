// Stars, ranks and achievements. Pure functions so the menu and the game agree on every reward.

// Target time for three stars, by chapter difficulty (both stages together).
export const PAR_SECONDS={1:150,2:210,3:270};

/* 1 star: solved. 2 stars: light hints and mostly accurate. 3 stars: no hints, accurate and inside par. */
export function earnedStars({hintCost=0,accuracy=0,seconds=0,difficultyStars=2}){
 if(hintCost===0&&accuracy>=90&&seconds<=(PAR_SECONDS[difficultyStars]||210))return 3;
 if(hintCost<=50&&accuracy>=75)return 2;
 return 1;
}
export function starRule(difficultyStars){
 const par=PAR_SECONDS[difficultyStars]||210;
 return `★★★ no hints, 90% accuracy, under ${Math.floor(par/60)}:${String(par%60).padStart(2,'0')}`;
}

// Quick finds in a row earn a small bonus: each find within the window extends the streak.
export const STREAK_WINDOW=20; // seconds
export const STREAK_POINTS=10; // +10, +20, +30… per find, capped at +50

export const RANKS=[
 [0,'Newcomer'],[2500,'Reader'],[7000,'Word Finder'],[15000,'Wordsmith'],
 [26000,'Puzzler'],[40000,'Lexicon'],[58000,'Loremaster']
];
export function rankFor(score=0){
 let index=0;
 RANKS.forEach(([floor],i)=>{if(score>=floor)index=i;});
 const [floor,name]=RANKS[index];
 const next=RANKS[index+1];
 return {
  index,name,floor,
  next:next?.[0]??null,nextName:next?.[1]??null,
  progress:next?Math.min(1,(score-floor)/(next[0]-floor)):1,
  toNext:next?next[0]-score:0
 };
}

export function totalStars(progress){
 return Object.values(progress.completed||{}).reduce((n,item)=>n+(item.bestStars||0),0);
}
export function groupStars(progress,group){
 let n=0;
 for(let level=group.firstLevel;level<group.firstLevel+group.levelCount;level++)n+=progress.completed?.[level]?.bestStars||0;
 return n;
}

const COLLECTION_BADGES={
 'flour-hearth':['Bakery restored','Finish The Flour & Hearth.','♨'],
 'wildwood':['Journal filled','Finish The Wildwood Expedition.','♧'],
 'atlas':['Atlas returned','Finish The Atlas Society.','⌖'],
 'curious-kitchen':['Feast served','Finish The Curious Kitchen.','✿'],
 'starlight':['Logbook complete','Finish The Starlight Observatory.','☾']
};

/* Every badge with whether it is unlocked. `groups` comes from getGroups(). */
export function badges(progress,groups){
 const history=progress.history||[];
 const campaign=history.filter(item=>item.type==='campaign');
 const daily=history.filter(item=>item.type==='daily');
 const done=level=>!!progress.completed?.[level];
 const total=groups.reduce((n,g)=>n+g.levelCount,0);
 const cleared=Object.keys(progress.completed||{}).filter(n=>Number(n)>=1&&Number(n)<=total).length;
 const stars=totalStars(progress);
 const bestDaily=progress.dailyStats?.bestStreak||0;
 const list=[
  ['first-words','First words','Complete your first chapter.',campaign.length>=1||cleared>=1,'✦'],
  ['getting-started','Getting started','Complete five chapters.',cleared>=5,'▦'],
  ['halfway','Halfway there','Complete twenty-five chapters.',cleared>=25,'◆'],
  ['story-keeper','Story keeper','Complete every chapter.',cleared>=total,'★'],
  ['three-stars','Three-star solve','Earn three stars on a chapter.',Object.values(progress.completed||{}).some(item=>item.bestStars>=3),'✶'],
  ['star-collector','Star collector','Collect 30 stars.',stars>=30,'✷'],
  ['star-hoarder','Constellation','Collect 90 stars.',stars>=90,'✺'],
  ['on-a-roll','On a roll','Find four words in quick succession.',history.some(item=>(item.bestStreak||0)>=4),'≫'],
  ['no-clues','No clues needed','Finish a chapter without a hint.',campaign.some(item=>item.hints===0),'◎'],
  ['perfect-focus','Perfect focus','Finish a chapter without a wrong guess.',campaign.some(item=>item.mistakes===0&&item.accuracy===100),'✓'],
  ['quick-thinker','Quick thinker','Finish a chapter in under two minutes.',campaign.some(item=>item.seconds>0&&item.seconds<=120),'⌁'],
  ['daily-visitor','Daily visitor','Complete a daily challenge.',daily.length>=1||Object.keys(progress.daily?.completed||{}).length>=1,'☀'],
  ['streak-3','Three-day rhythm','Reach a three-day daily streak.',bestDaily>=3,'↗'],
  ['streak-7','Week in words','Reach a seven-day daily streak.',bestDaily>=7,'❖'],
  ['time-trial','Against the clock','Complete a quick challenge.',history.some(item=>item.type==='challenge'),'◷'],
  ['maker','Puzzle maker','Play a word search you made or were sent.',history.some(item=>item.type==='custom'),'✎'],
  ...groups.map(group=>{
   const [name,desc,symbol]=COLLECTION_BADGES[group.id]||[group.title,'Finish '+group.title+'.','◇'];
   const complete=Array.from({length:group.levelCount},(_,i)=>group.firstLevel+i).every(done);
   return ['collection-'+group.id,name,desc,complete,symbol];
  })
 ];
 return list.map(([id,name,description,unlocked,symbol])=>({id,name,description,unlocked:!!unlocked,symbol}));
}
