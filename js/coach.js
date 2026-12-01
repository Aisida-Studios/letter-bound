// First-time walkthrough: small coach cards that point at the real controls while the player plays.
// The page stays fully usable; the card never blocks the grid.
const STEPS={
 theme:[
  ['.theme-chip','Welcome to Letterbound','Every chapter has a theme. All five words you need fit it.'],
  ['#theme-grid','Trace a word','Drag through touching letters (across, down or diagonal) to spell a word. You can also tap the tiles one by one.'],
  ['.answer-list','Stuck? Ask for a hint','The boxes show each word’s length. Tap a word, then press Hint. The first hint just gives its meaning, and each one shows its cost first.']
 ],
 search:[
  ['#word-grid','Now find them again','The same five words are hidden here in straight lines. Drag from the first letter to the last.'],
  ['.word-list','One more word to find','Found words tick off. When all five are done, a clue appears for a hidden word. Find it to finish the chapter.']
 ]
};

export function coachActive(game){
 const tour=game.tour||{};
 if(game.data.dailyMode||game.challengeMode||game.customMode||game.finished)return false;
 if(tour.done?.[game.phase])return false;
 return tour.replay||!Object.keys(game.progress.completed||{}).length;
}

export function showCoach(game){
 document.querySelector('.coach')?.remove();
 document.querySelectorAll('.coach-target').forEach(el=>el.classList.remove('coach-target'));
 if(!coachActive(game))return;
 const steps=STEPS[game.phase];
 const index=Math.min(game.coachStep||0,steps.length-1);
 const [selector,title,text]=steps[index];
 const target=document.querySelector(selector);
 if(!target)return;
 const last=index===steps.length-1;
 const card=document.createElement('div');
 card.className='coach';
 card.setAttribute('role','dialog');
 card.setAttribute('aria-label','Tour: '+title);
 card.innerHTML=`<div class="coach-step">${game.phase==='theme'?'STAGE 1':'STAGE 2'} · TOUR ${index+1}/${steps.length}</div><strong>${title}</strong><p>${text}</p><div class="coach-actions"><button class="btn small primary" data-coach="next">${last?'Got it':'Next'}</button><button class="btn small ghost" data-coach="skip">Skip tour</button></div>`;
 document.body.append(card);
 target.classList.add('coach-target');
 const finish=all=>{
  game.tour={...(game.tour||{}),replay:false,done:{...(game.tour?.done||{}),[game.phase]:true,...(all?{theme:true,search:true}:{})}};
  game.onTour?.(game.tour);
  game.coachStep=0;
  showCoach(game);
 };
 card.querySelector('[data-coach="next"]').addEventListener('click',()=>{
  if(last)finish(false);
  else{game.coachStep=index+1;showCoach(game);}
 });
 card.querySelector('[data-coach="skip"]').addEventListener('click',()=>finish(true));
 place(card,target);
 card.querySelector('[data-coach="next"]').focus({preventScroll:true});
}

function place(card,target){
 const narrow=window.innerWidth<650;
 if(narrow){card.classList.add('docked');return;}
 const box=target.getBoundingClientRect();
 if(box.bottom>window.innerHeight-20||box.top<0)target.scrollIntoView({block:'center',behavior:'auto'});
 const r=target.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight;
 let left=r.right+16,top=r.top;
 if(left+w>window.innerWidth-12){left=Math.max(12,Math.min(window.innerWidth-w-12,r.left+r.width/2-w/2));top=r.bottom+14;}
 if(top+h>window.innerHeight-12)top=Math.max(12,r.top-h-14);
 card.style.left=left+'px';card.style.top=Math.max(12,top)+'px';
}
