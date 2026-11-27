const KEY='letterbound-save-v1';
const defaults=()=>({
 unlocked:1,
 completed:{},
 history:[],
 account:{score:0,currentLevel:1},
 stats:{played:0,won:0,best:0,streak:0,lastDay:''},
 settings:{dark:false,sound:true,difficulty:'auto'},
 daily:{date:'',level:1,completed:{}}
});
export function loadProgress(){
 try{
  const saved=JSON.parse(localStorage.getItem(KEY)||'{}');
  const base=defaults();
  const completed=saved.completed||{};
  const legacyScore=Object.values(completed).reduce((sum,item)=>sum+(item.best||item.score||0),0);
  const legacyHistory=Object.entries(completed).map(([level,item])=>({
   level:Number(level),theme:'',score:item.score||item.best||0,seconds:item.seconds||0,
   hints:item.hints||0,completedAt:item.completedAt||new Date().toISOString(),type:'level',challenge:null
  })).sort((a,b)=>new Date(b.completedAt)-new Date(a.completedAt));
  return {
   ...base,...saved,
   account:{...base.account,score:saved.account?.score??legacyScore,currentLevel:saved.account?.currentLevel??saved.unlocked??1,...saved.account},
   stats:{...base.stats,...saved.stats},
   settings:{...base.settings,...saved.settings},
   daily:{...base.daily,...saved.daily,completed:{...base.daily.completed,...saved.daily?.completed}},
   history:Array.isArray(saved.history)?saved.history:legacyHistory
  };
 }catch{return defaults()}
}
export function saveProgress(data){localStorage.setItem(KEY,JSON.stringify(data))}
export function completeLevel(progress,level,result){
 const now=new Date();
 const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 const isDaily=!!result.dailyChallenge;
 // Daily runs contribute to the account and history, but never grant campaign keys
 // or mark a normal level as completed.
 if(!isDaily){
  const old=progress.completed[level];
  progress.completed[level]={
   ...result,
   completedAt:now.toISOString(),
   best:Math.max(old?.best||0,result.score)
  };
  progress.unlocked=Math.max(progress.unlocked,level+1);
 }
 progress.account??={score:0,currentLevel:1};
 progress.account.score=(progress.account.score||0)+result.score;
 if(!isDaily)progress.account.currentLevel=Math.max(progress.account.currentLevel||1,Math.min(level+1,12));
 progress.history??=[];
 progress.history.unshift({
  level,
  theme:result.theme||'',
  score:result.score,
  seconds:result.seconds,
  hints:result.hints,
  completedAt:now.toISOString(),
  type:isDaily?'daily':'level',
  challenge:result.dailyChallenge||null
 });
 progress.history=progress.history.slice(0,100);
 progress.stats.played++;
 progress.stats.won++;
 progress.stats.best=Math.max(progress.stats.best,result.score);
 const yesterday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1);
 const yesterdayKey=[yesterday.getFullYear(),String(yesterday.getMonth()+1).padStart(2,'0'),String(yesterday.getDate()).padStart(2,'0')].join('-');
 progress.stats.streak=progress.stats.lastDay===yesterdayKey?progress.stats.streak+1:progress.stats.lastDay===today?progress.stats.streak:1;
 progress.stats.lastDay=today;
 if(isDaily){
  progress.daily.completed??={};
  progress.daily.completed[result.dailyChallenge]={score:result.score,level,completedAt:now.toISOString()};
  progress.daily.date=today;
  progress.daily.level=level;
 }
 saveProgress(progress);
 return progress;
}
export function resetProgress(){localStorage.removeItem(KEY);return defaults()}
