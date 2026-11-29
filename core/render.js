import {dimensions,pdfSlices} from './geometry.js';
import {buildPDF} from './pdf.js';
const make=(w,h)=>{dimensions(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
function replace(canvas,tmp){canvas.width=tmp.width;canvas.height=tmp.height;canvas.getContext('2d').drawImage(tmp,0,0);tmp.width=tmp.height=1;}
export function renderOperation(canvas,o){
  let ctx=canvas.getContext('2d');
  if(o.type==='crop'||o.type==='resize'||o.type==='rotate'){
    let tmp;if(o.type==='rotate'){tmp=make(canvas.height,canvas.width);const c=tmp.getContext('2d');c.translate(tmp.width,0);c.rotate(Math.PI/2);c.drawImage(canvas,0,0);}else{tmp=make(o.w,o.h);const c=tmp.getContext('2d');c.imageSmoothingQuality='high';if(o.type==='crop')c.drawImage(canvas,o.x,o.y,o.w,o.h,0,0,o.w,o.h);else c.drawImage(canvas,0,0,o.w,o.h);}replace(canvas,tmp);return;
  }
  ctx.save();try{ctx.strokeStyle=ctx.fillStyle=o.color||'#b33e2c';ctx.lineWidth=o.weight||5;ctx.lineCap='round';ctx.lineJoin='round';
    if(o.type==='draw'){ctx.beginPath();ctx.moveTo(o.points[0].x,o.points[0].y);for(const p of o.points.slice(1))ctx.lineTo(p.x,p.y);if(o.points.length===1)ctx.lineTo(o.points[0].x+.01,o.points[0].y);ctx.stroke();}
    else if(o.type==='rect')ctx.strokeRect(o.x,o.y,o.w,o.h);
    else if(o.type==='arrow'){const {a,b}=o;const angle=Math.atan2(b.y-a.y,b.x-a.x),len=Math.max(12,o.weight*4);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.moveTo(b.x-len*Math.cos(angle-.5),b.y-len*Math.sin(angle-.5));ctx.lineTo(b.x,b.y);ctx.lineTo(b.x-len*Math.cos(angle+.5),b.y-len*Math.sin(angle+.5));ctx.stroke();}
    else if(o.type==='text'){ctx.font=`600 ${Math.max(18,o.weight*6)}px Arial, Tahoma, sans-serif`;ctx.textBaseline='top';ctx.direction=/[\u0600-\u06ff]/.test(o.text)?'rtl':'ltr';ctx.textAlign=ctx.direction==='rtl'?'right':'left';ctx.fillText(o.text,o.x,o.y);}
    else if(o.type==='blur'){// Destructive pixelation for visual obscuring; not cryptographic redaction.
      const small=make(Math.max(1,Math.floor(o.w/Math.max(12,o.weight*3))),Math.max(1,Math.floor(o.h/Math.max(12,o.weight*3))));small.getContext('2d').drawImage(canvas,o.x,o.y,o.w,o.h,0,0,small.width,small.height);ctx.imageSmoothingEnabled=false;ctx.drawImage(small,0,0,small.width,small.height,o.x,o.y,o.w,o.h);small.width=small.height=1;
    }
  }finally{ctx.restore();}
}
export function replay(canvas,base,ops){canvas.width=base.width;canvas.height=base.height;canvas.getContext('2d').drawImage(base,0,0);for(const o of ops)renderOperation(canvas,o);}
export function toBlob(canvas,type,quality){return new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type===type?resolve(b):reject(new Error('exportFailed')),type,quality));}
function whiteCopy(canvas){const c=make(canvas.width,canvas.height);const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(canvas,0,0);return c;}
export async function exportImage(canvas,format,quality=.94){
  dimensions(canvas.width,canvas.height);quality=Math.max(.1,Math.min(1,Number(quality)||.94));
  if(format==='pdf'){const layout=pdfSlices(canvas.width,canvas.height),pages=[];for(const s of layout.slices){const c=make(canvas.width,s.h),ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(canvas,0,s.y,c.width,c.height,0,0,c.width,c.height);try{const jpeg=new Uint8Array(await (await toBlob(c,'image/jpeg',quality)).arrayBuffer());const dw=layout.innerW,dh=c.height*dw/c.width;pages.push({pw:layout.pw,ph:layout.ph,margin:layout.margin,w:c.width,h:c.height,dw,dh,jpeg});}finally{c.width=c.height=1;}}return buildPDF(pages);}
  const mime={png:'image/png',jpg:'image/jpeg',webp:'image/webp'}[format];if(!mime)throw new Error('exportFailed');if(format!=='jpg')return toBlob(canvas,mime,quality);const c=whiteCopy(canvas);try{return await toBlob(c,mime,quality);}finally{c.width=c.height=1;}
}
