// Visual feedback: trace lines over the letter grid, highlighter strokes over the word search,
// letter-tile confetti and a score count-up. Everything respects reduced motion.

// Muted inks that sit with the sage-and-paper palette. Index 5 onward cycles.
const LIGHT=['#5f8f6e','#c08a3a','#5a7fa3','#b8654f','#8a6a9c','#3f8a87','#9a7b3c'];
const DARK=['#8fc29d','#e2b46a','#8fb2d6','#e39a85','#bea1d0','#7cc6c2','#d3b471'];
export const KEY_INK={light:'#2f5c49',dark:'#a6d4b5'};
const SVG='http://www.w3.org/2000/svg';

const isDark=()=>document.body.classList.contains('dark');
export const reducedMotion=()=>document.body.classList.contains('reduced-motion')||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export function wordInk(index,isKey=false){
 if(isKey)return isDark()?KEY_INK.dark:KEY_INK.light;
 const set=isDark()?DARK:LIGHT;
 return set[index%set.length];
}

function centres(grid,cells){
 return cells.map(([r,c])=>{
  const el=grid.querySelector(`[data-r="${r}"][data-c="${c}"]`);
  return el?[el.offsetLeft+el.offsetWidth/2,el.offsetTop+el.offsetHeight/2,el.offsetWidth]:null;
 }).filter(Boolean);
}
function layer(grid){
 let svg=grid.querySelector(':scope > svg.trace-layer');
 if(!svg){
  svg=document.createElementNS(SVG,'svg');
  svg.setAttribute('class','trace-layer');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<g class="done"></g><g class="live"></g>';
  grid.append(svg);
 }
 svg.setAttribute('viewBox',`0 0 ${grid.clientWidth} ${grid.clientHeight}`);
 return svg;
}
function strokePath(points,{ink,width,opacity,animate,kind}){
 const path=document.createElementNS(SVG,'path');
 path.setAttribute('d',points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ')+(points.length===1?' l0.01 0':''));
 path.setAttribute('stroke',ink);
 path.setAttribute('stroke-width',width.toFixed(1));
 path.setAttribute('stroke-opacity',opacity);
 path.setAttribute('fill','none');
 path.setAttribute('stroke-linecap','round');
 path.setAttribute('stroke-linejoin','round');
 path.setAttribute('class',kind+(animate&&!reducedMotion()?' draw-in':''));
 if(animate)path.setAttribute('pathLength','1');
 return path;
}

/* Theme grid: a thin line through each found word's tiles, with a dot on every tile it touches.
 * Word search: a wide, translucent highlighter stroke from the first letter to the last. */
export function drawTraces(grid,items,kind){
 if(!grid)return;
 const svg=layer(grid);
 const group=svg.querySelector('.done');
 group.textContent='';
 for(const item of items){
  const points=centres(grid,item.cells);
  if(!points.length)continue;
  const cell=points[0][2];
  if(kind==='trace'){
   group.append(strokePath(points,{ink:item.ink,width:cell*.16,opacity:.55,animate:item.animate,kind}));
   for(const [x,y] of points){
    const dot=document.createElementNS(SVG,'circle');
    dot.setAttribute('cx',x.toFixed(1));dot.setAttribute('cy',y.toFixed(1));dot.setAttribute('r',(cell*.14).toFixed(1));
    dot.setAttribute('fill',item.ink);dot.setAttribute('fill-opacity','.2');
    group.append(dot);
   }
  }else{
   const ends=[points[0],points.at(-1)];
   group.append(strokePath(ends,{ink:item.ink,width:cell*.74,opacity:.26,animate:item.animate,kind}));
  }
 }
 grid._traces={items:items.map(item=>({...item,animate:false})),kind};
 watch(grid);
}

/* The selection in progress: a gold line that follows the pointer. */
export function drawLive(grid,cells,kind){
 if(!grid)return;
 const svg=layer(grid);
 const group=svg.querySelector('.live');
 group.textContent='';
 if(!cells||cells.length<1)return;
 const points=centres(grid,cells);
 if(!points.length)return;
 const cell=points[0][2];
 const ink=isDark()?'#e2c06d':'#b9943f';
 group.append(kind==='trace'
  ?strokePath(points,{ink,width:cell*.16,opacity:.7,kind:'live'})
  :strokePath([points[0],points.at(-1)],{ink,width:cell*.74,opacity:.22,kind:'live'}));
}

const observed=new WeakSet();
function watch(grid){
 if(observed.has(grid)||!window.ResizeObserver)return;
 observed.add(grid);
 let frame=0;
 new ResizeObserver(()=>{
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{if(grid.isConnected&&grid._traces)drawTraces(grid,grid._traces.items,grid._traces.kind);});
 }).observe(grid);
}

/* A short shower of letter tiles from the top of the screen. */
export function confetti(letters='LETTERBOUND',count=26){
 if(reducedMotion())return;
 const layerEl=document.createElement('div');
 layerEl.className='confetti';
 layerEl.setAttribute('aria-hidden','true');
 const set=isDark()?DARK:LIGHT;
 const chars=[...(letters.replace(/[^A-Z]/gi,'').toUpperCase()||'L')];
 for(let i=0;i<count;i++){
  const tile=document.createElement('span');
  tile.textContent=chars[i%chars.length];
  tile.style.setProperty('--x',(Math.random()*100).toFixed(1)+'vw');
  tile.style.setProperty('--drift',((Math.random()-.5)*160).toFixed(0)+'px');
  tile.style.setProperty('--spin',((Math.random()-.5)*540).toFixed(0)+'deg');
  tile.style.setProperty('--delay',(Math.random()*.45).toFixed(2)+'s');
  tile.style.setProperty('--dur',(1.6+Math.random()*1.1).toFixed(2)+'s');
  tile.style.setProperty('--word',set[i%set.length]);
  layerEl.append(tile);
 }
 document.body.append(layerEl);
 setTimeout(()=>layerEl.remove(),3400);
}

/* Count a number up inside an element. */
export function countUp(el,to,ms=900){
 if(!el)return;
 if(reducedMotion()){el.textContent=to.toLocaleString();return;}
 const start=performance.now();
 const tick=now=>{
  const t=Math.min(1,(now-start)/ms);
  const eased=1-Math.pow(1-t,3);
  el.textContent=Math.round(to*eased).toLocaleString();
  if(t<1&&el.isConnected)requestAnimationFrame(tick);
 };
 requestAnimationFrame(tick);
}

/* A small floating label above an element, e.g. "+25 streak". */
export function floatLabel(anchor,text){
 if(!anchor||reducedMotion())return;
 const box=anchor.getBoundingClientRect();
 const el=document.createElement('div');
 el.className='float-label';
 el.textContent=text;
 el.style.left=(box.left+box.width/2)+'px';
 el.style.top=(box.top+8)+'px';
 document.body.append(el);
 setTimeout(()=>el.remove(),1200);
}

// Line drawings for the five collections, drawn in the collection's ink.
export const COLLECTION_ART={
 'flour-hearth':'<path d="M10 40c0-11 10-18 22-18s22 7 22 18v6a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z"/><path d="M22 30l-3 7M32 28v8M42 30l3 7"/><path d="M24 16c-2-3 2-5 0-8M32 16c-2-3 2-5 0-8M40 16c-2-3 2-5 0-8"/>',
 'wildwood':'<path d="M22 54v-8M22 8 12 22h6l-8 11h7L8 44h28l-9-11h7l-8-11h6z"/><path d="M42 52c0-10 6-17 14-19-1 9-6 17-14 19zM42 52l8-12"/>',
 'atlas':'<circle cx="32" cy="32" r="21"/><circle cx="32" cy="32" r="2"/><path d="M32 6v6M32 52v6M6 32h6M52 32h6"/><path d="m39 25-4 10-10 4 4-10z"/>',
 'curious-kitchen':'<path d="M12 30h40v13a9 9 0 0 1-9 9H21a9 9 0 0 1-9-9z"/><path d="M7 30h50M27 30v-2a5 5 0 0 1 10 0v2"/><path d="M24 22c-2-3 2-5 0-8M40 22c-2-3 2-5 0-8"/>',
 'starlight':'<path d="M44 12a20 20 0 1 0 8 34 16 16 0 0 1-8-34z"/><path d="M14 16l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM50 50l1.5 3.5 3.5 1.5-3.5 1.5L50 60l-1.5-3.5L45 55l3.5-1.5z"/>'
};
export function collectionArt(id,className='collection-art'){
 const art=COLLECTION_ART[id];
 return art?`<svg class="${className}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art}</svg>`:'';
}
