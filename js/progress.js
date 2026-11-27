const KEY='letterbound-save-v1';
const defaults=()=>({unlocked:1,completed:{},stats:{played:0,won:0,best:0,streak:0,lastDay:''},settings:{dark:false,sound:true,difficulty:'auto'},daily:{date:'',level:1}});
export function loadProgress(){try{return {...defaults(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return defaults()}}
export function saveProgress(data){localStorage.setItem(KEY,JSON.stringify(data))}
export function completeLevel(progress,level,result){const old=progress.completed[level];progress.completed[level]={...result,completedAt:new Date().toISOString(),best:Math.max(old?.best||0,result.score)};progress.unlocked=Math.max(progress.unlocked,level+1);progress.stats.played++;progress.stats.won++;progress.stats.best=Math.max(progress.stats.best,result.score);const today=new Date().toISOString().slice(0,10);const yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);progress.stats.streak=progress.stats.lastDay===yesterday?progress.stats.streak+1:progress.stats.lastDay===today?progress.stats.streak:1;progress.stats.lastDay=today;saveProgress(progress);return progress}
export function resetProgress(){localStorage.removeItem(KEY);return defaults()}
