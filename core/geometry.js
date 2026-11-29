export const LIMITS = Object.freeze({pixels:48_000_000,side:30000,tiles:100,operations:80});
export function dimensions(w,h){
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w>LIMITS.side||h>LIMITS.side||w*h>LIMITS.pixels) throw new Error('sizeLimit');
  return {w,h};
}
export function tilePlan(w,h,vw,vh){
  if(![w,h,vw,vh].every(n=>Number.isSafeInteger(n)&&n>0)) throw new Error('captureChanged');
  const nx=Math.ceil(w/vw),ny=Math.ceil(h/vh);
  if(nx*ny>LIMITS.tiles) throw new Error('sizeLimit');
  const out=[];
  for(let y=0;y<h;y+=vh) for(let x=0;x<w;x+=vw) out.push({x,y,w:Math.min(vw,w-x),h:Math.min(vh,h-y),scrollX:Math.min(x,Math.max(0,w-vw)),scrollY:Math.min(y,Math.max(0,h-vh))});
  return out;
}
export function tileMapping(tile,m,sx,sy){
  const left=Math.round(tile.x*sx),top=Math.round(tile.y*sy),right=Math.round((tile.x+tile.w)*sx),bottom=Math.round((tile.y+tile.h)*sy);
  const x=left-Math.round(m.x*sx),y=top-Math.round(m.y*sy),w=right-left,h=bottom-top;
  if(x<0||y<0||x+w>Math.round(m.vw*sx)+1||y+h>Math.round(m.vh*sy)+1||w<1||h<1) throw new Error('captureChanged');
  return {x,y,w,h,left,top};
}
export function cropRect(a,b,w,h){
  const clamp=(n,max)=>Math.min(max,Math.max(0,n));
  const x=Math.floor(clamp(Math.min(a.x,b.x),w)),y=Math.floor(clamp(Math.min(a.y,b.y),h));
  return {x,y,w:Math.ceil(clamp(Math.max(a.x,b.x),w))-x,h:Math.ceil(clamp(Math.max(a.y,b.y),h))-y};
}
export function pointAt(x,y,rect,w,h){return {x:Math.max(0,Math.min(w,(x-rect.left)*w/rect.width)),y:Math.max(0,Math.min(h,(y-rect.top)*h/rect.height))};}
export function pdfSlices(w,h){
  dimensions(w,h);const landscape=w>h*1.15;const pw=landscape?842:595,ph=landscape?595:842,margin=24,innerW=pw-margin*2,innerH=ph-margin*2;
  const rows=Math.max(1,Math.floor(w*innerH/innerW));const slices=[];
  for(let y=0;y<h;y+=rows)slices.push({y,h:Math.min(rows,h-y)});
  if(slices.length>200)throw new Error('sizeLimit');
  return {pw,ph,margin,innerW,innerH,slices};
}
