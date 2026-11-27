export function pathBetween(a,b){const dr=b[0]-a[0],dc=b[1]-a[1];const len=Math.max(Math.abs(dr),Math.abs(dc));if(!len)return [a];if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc)))return null;const sr=Math.sign(dr),sc=Math.sign(dc);return Array.from({length:len+1},(_,i)=>[a[0]+sr*i,a[1]+sc*i])}
export function keyOf(path){return path.map(([r,c])=>r+','+c).join('|')}
export function samePath(a,b){return keyOf(a)===keyOf(b)||keyOf([...a].reverse())===keyOf(b)}
export function matchPath(path,placements){return Object.entries(placements).find(([,coords])=>samePath(path,coords))?.[0]||null}
