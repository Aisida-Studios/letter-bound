// Letterbound sound kit: soft mallet tones synthesised with Web Audio, so there are no files to load.
// Notes come from a C-major pentatonic scale so any sequence of sounds stays pleasant together.

const SCALE=[0,2,4,7,9,12,14,16,19,21,24,26,28,31,33,36];
const C5=523.25;
const note=step=>C5*Math.pow(2,SCALE[Math.max(0,Math.min(SCALE.length-1,step))]/12);

let ctx=null,master=null,getSettings=()=>({sound:true,volume:.7,vibration:true});

function ready(){
 const settings=getSettings()||{};
 if(!settings.sound)return null;
 try{
  if(!ctx){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return null;
   ctx=new Audio();
   const limiter=ctx.createDynamicsCompressor();
   limiter.threshold.value=-14;limiter.ratio.value=6;
   master=ctx.createGain();
   master.connect(limiter);limiter.connect(ctx.destination);
  }
  master.gain.value=Math.max(0,Math.min(1,settings.volume??.7));
  if(ctx.state==='suspended')ctx.resume();
  return ctx;
 }catch{return null;}
}

/* A wooden mallet: a sine fundamental plus a short, bright overtone for the strike. */
function mallet(freq,when=0,{gain=.1,decay=.45,bright=.22,type='sine'}={}){
 const audio=ready();
 if(!audio)return;
 const t=audio.currentTime+when;
 const voice=(f,g,d,wave)=>{
  const osc=audio.createOscillator(),amp=audio.createGain();
  osc.type=wave;osc.frequency.setValueAtTime(f,t);
  amp.gain.setValueAtTime(.0001,t);
  amp.gain.exponentialRampToValueAtTime(g,t+.006);
  amp.gain.exponentialRampToValueAtTime(.0001,t+d);
  osc.connect(amp);amp.connect(master);
  osc.start(t);osc.stop(t+d+.02);
 };
 voice(freq,gain,decay,type);
 if(bright>0)voice(freq*4.01,gain*bright,decay*.22,'sine');
}

/* A soft, low bump for a wrong guess: falling pitch, no harshness. */
function bump(){
 const audio=ready();
 if(!audio)return;
 const t=audio.currentTime;
 const osc=audio.createOscillator(),amp=audio.createGain();
 osc.type='sine';
 osc.frequency.setValueAtTime(240,t);
 osc.frequency.exponentialRampToValueAtTime(120,t+.2);
 amp.gain.setValueAtTime(.0001,t);
 amp.gain.exponentialRampToValueAtTime(.14,t+.012);
 amp.gain.exponentialRampToValueAtTime(.0001,t+.26);
 osc.connect(amp);amp.connect(master);
 osc.start(t);osc.stop(t+.3);
 mallet(196,.07,{gain:.05,decay:.18,bright:0,type:'triangle'});
}

function vibrate(pattern){
 const settings=getSettings()||{};
 if(settings.vibration===false)return;
 try{navigator.vibrate?.(pattern);}catch{}
}

export const sound={
 bind(fn){getSettings=fn;},
 /* Each tile added to a drag climbs the scale, so a long word sounds like a little run. */
 tick(index){mallet(note(index),0,{gain:.045,decay:.16,bright:.12});},
 untick(index){mallet(note(Math.max(0,index-1))/2,0,{gain:.035,decay:.12,bright:0,type:'triangle'});},
 tap(){mallet(note(4),0,{gain:.035,decay:.1,bright:.1});},
 found(){
  [0,2,4].forEach((step,i)=>mallet(note(step+5),i*.065,{gain:.085,decay:.5}));
  vibrate(14);
 },
 keyFound(){
  [0,2,4,5].forEach((step,i)=>mallet(note(step+5),i*.08,{gain:.09,decay:.7,bright:.3}));
  vibrate([14,40,20]);
 },
 wrong(){bump();vibrate([28,40,28]);},
 hint(){
  mallet(note(9),0,{gain:.04,decay:.7,bright:.4});
  mallet(note(11)*1.003,.09,{gain:.035,decay:.8,bright:.4});
 },
 streak(level){mallet(note(Math.min(12,7+level)),0,{gain:.06,decay:.35,bright:.35});},
 stage(){
  [0,2,4,6].forEach((step,i)=>mallet(note(step+3),i*.05,{gain:.07,decay:1.3,bright:.18}));
  vibrate(20);
 },
 finish(){
  [0,1,2,3,4,5].forEach((step,i)=>mallet(note(step+5),i*.07,{gain:.075,decay:.55,bright:.25}));
  [5,7,9].forEach(step=>mallet(note(step),.5,{gain:.06,decay:1.6,bright:.15}));
  vibrate([16,60,16,60,30]);
 },
 star(index){mallet(note(8+index*2),0,{gain:.09,decay:.8,bright:.45});},
 unlock(){
  mallet(note(10),0,{gain:.06,decay:.6,bright:.5});
  mallet(note(12),.11,{gain:.06,decay:.9,bright:.5});
 },
 close(){try{ctx?.close();}catch{} ctx=null;master=null;}
};
