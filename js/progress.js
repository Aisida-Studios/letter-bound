const KEY='letterbound-save-v1';
// Change this to wipe every player's saved progress once, the next time they open the game.
// Preferences (theme, sound, text size) are kept; the first-time tour is shown again.
export const SAVE_EPOCH='2026-12-03-fresh-start';
const defaults=()=>({
 schemaVersion:2,
 resetEpoch:SAVE_EPOCH,
 unlocked:1,
 completed:{},
 legacyCompleted:{},
 history:[],
 account:{score:0,currentLevel:1},
 stats:{played:0,won:0,best:0,streak:0,lastDay:''},
 settings:{dark:null,sound:true,volume:.7,vibration:true,difficulty:'auto',selectionMode:'drag',reducedMotion:false,largeText:false,highContrast:false},
 inProgress:null,
 dailyStats:{streak:0,bestStreak:0,lastDay:''},
 custom:{completed:{}},
 daily:{date:'',level:0,completed:{}}
});
export function loadProgress(){
 try{
  let saved=JSON.parse(localStorage.getItem(KEY)||'{}');
  if(saved.resetEpoch!==SAVE_EPOCH){
   const {tour,...keep}=saved.settings||{};
   saved={settings:keep};
  }
  const base=defaults();
  const wasLegacy=(saved.schemaVersion||0)<2;
  const oldCompleted=saved.completed||{};
  const oldResults=Object.entries(oldCompleted).map(([level,item])=>({
   level:Number(level),theme:item.theme||'Legacy campaign level',
   score:item.score||item.best||0,seconds:item.seconds||0,hints:item.hints||0,
   completedAt:item.completedAt||new Date().toISOString(),type:'legacy',challenge:null
  }));
  const existingHistory=Array.isArray(saved.history)?saved.history:[];
  const migratedHistory=wasLegacy?[...oldResults,...existingHistory]:existingHistory;
  const legacyBest=Object.values(oldCompleted).reduce((sum,item)=>sum+(item.best||item.score||0),0);
  return {
   ...base,...saved,
   schemaVersion:2,
   resetEpoch:SAVE_EPOCH,
   unlocked:wasLegacy?1:(saved.unlocked||1),
   // Chapters finished before stars existed count as one star.
   completed:wasLegacy?{}:Object.fromEntries(Object.entries(oldCompleted).map(([n,item])=>[n,{...item,bestStars:Math.max(1,item.bestStars||0)}])),
   legacyCompleted:{...(saved.legacyCompleted||{}),...(wasLegacy?oldCompleted:{})},
   account:{
    ...base.account,...saved.account,
    score:saved.account?.score??legacyBest,
    currentLevel:wasLegacy?1:(saved.account?.currentLevel||saved.unlocked||1)
   },
   stats:{...base.stats,...saved.stats},
   dailyStats:{...base.dailyStats,...saved.dailyStats},
   custom:{...base.custom,...saved.custom,completed:{...base.custom.completed,...saved.custom?.completed}},
   settings:{...base.settings,...saved.settings,selectionMode:saved.settings?.selectionMode==='click'?'click':'drag'},
   daily:{...base.daily,...saved.daily,completed:{...base.daily.completed,...saved.daily?.completed}},
   history:migratedHistory.sort((a,b)=>new Date(b.completedAt)-new Date(a.completedAt)).slice(0,200)
  };
 }catch{return defaults();}
}
export function saveProgress(data){
 data.schemaVersion=2;
 localStorage.setItem(KEY,JSON.stringify(data));
}
export function completeLevel(progress,level,result){
 const now=new Date();
 const isDaily=!!result.dailyChallenge;
 const isCustom=!!result.customChallenge||!!result.challengeMode;
 let earned=result.score;
 if(!isDaily&&!isCustom){
  const old=progress.completed[level];
  const oldBest=old?.best||0;
  const newBest=Math.max(oldBest,result.score);
  earned=Math.max(0,newBest-oldBest);
  const {rewards,...stored}=result;
  progress.completed[level]={
   ...old,...stored,best:newBest,
   bestStars:Math.max(old?.bestStars||0,result.earnedStars||0),
   bestStreak:Math.max(old?.bestStreak||0,result.bestStreak||0),
   completedAt:now.toISOString(),
   attempts:(old?.attempts||0)+1
  };
  progress.unlocked=Math.max(progress.unlocked,level+1);
  progress.account??={score:0,currentLevel:1};
  progress.account.currentLevel=Math.max(progress.account.currentLevel||1,level);
 }else if(isCustom){
  progress.custom??={completed:{}};
  const id=result.customId||result.theme||'custom-puzzle';
  const old=progress.custom.completed[id];
  const improved=!old||result.score>(old.score||0);
  progress.custom.completed[id]={...(old||{}),...(improved?{theme:result.theme,score:result.score,seconds:result.seconds||0,hints:result.hints||0,completedAt:now.toISOString(),challengeMode:!!result.challengeMode,targetMet:!!result.targetMet}:{}),attempts:(old?.attempts||0)+1};
  earned=0; // Custom puzzles are practice and cannot inflate campaign or daily totals.
 }else{
  progress.daily.completed??={};
  if(progress.daily.completed[result.dailyChallenge]){
   return progress;
  }
  progress.daily.completed[result.dailyChallenge]={
   score:result.score,level:0,theme:result.theme,seconds:result.seconds||0,hints:result.hints||0,mistakes:result.mistakes||0,accuracy:result.accuracy||0,
   completedAt:now.toISOString(),date:result.dailyDate
  };
  progress.daily.date=result.dailyDate;
  // Only a first completion of today's puzzle advances the daily streak.
  const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  if(result.dailyDate===today){
   const yesterday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1);
   const yesterdayKey=[yesterday.getFullYear(),String(yesterday.getMonth()+1).padStart(2,'0'),String(yesterday.getDate()).padStart(2,'0')].join('-');
   progress.dailyStats??={streak:0,bestStreak:0,lastDay:''};
   progress.dailyStats.streak=progress.dailyStats.lastDay===yesterdayKey?progress.dailyStats.streak+1:progress.dailyStats.lastDay===today?progress.dailyStats.streak:1;
   progress.dailyStats.bestStreak=Math.max(progress.dailyStats.bestStreak,progress.dailyStats.streak);
   progress.dailyStats.lastDay=today;
  }
 }
 progress.account??={score:0,currentLevel:1};
 progress.account.score=(progress.account.score||0)+earned;
 progress.history??=[];
 progress.history.unshift({
  level,
  theme:result.theme||'',
  score:result.score,
  earned,
  stars:result.stars||0,
  seconds:result.seconds,
  hints:result.hints,
  mistakes:result.mistakes||0,
  accuracy:result.accuracy||0,
  earnedStars:result.earnedStars||0,
  bestStreak:result.bestStreak||0,
  completedAt:now.toISOString(),
  type:isDaily?'daily':result.challengeMode?'challenge':isCustom?'custom':'campaign',
  challenge:result.dailyChallenge||null,
  dailyTheme:isDaily?result.theme:null
 });
 progress.history=progress.history.slice(0,200);
 progress.stats.played++;
 progress.stats.won++;
 progress.stats.best=Math.max(progress.stats.best,result.score);
 const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 const yesterday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1);
 const yesterdayKey=[yesterday.getFullYear(),String(yesterday.getMonth()+1).padStart(2,'0'),String(yesterday.getDate()).padStart(2,'0')].join('-');
 progress.stats.streak=progress.stats.lastDay===yesterdayKey?progress.stats.streak+1:progress.stats.lastDay===today?progress.stats.streak:1;
 progress.stats.lastDay=today;
 saveProgress(progress);
 return progress;
}
export function resetProgress(){localStorage.removeItem(KEY);return defaults();}
