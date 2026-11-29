import {dimensions,tilePlan,tileMapping} from './geometry.js';
import {pageAction} from './page.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
export function isCaptureMode(mode){return mode==='visible'||mode==='full';}
export function createCaptureEngine(api,{sleep=wait,now=()=>Date.now(),decode=async url=>createImageBitmap(await (await fetch(url)).blob()),canvas=(w,h)=>new OffscreenCanvas(w,h)}={}){
  let lastCapture=0;
  return async function capture(tab,mode,job,progress=()=>{}){
    if(!isCaptureMode(mode))throw new Error('captureFailed');
    const check=async()=>{if(job.cancelled)throw new Error('cancelled');const [active]=await api.tabs.query({windowId:tab.windowId,active:true});if(active?.id!==tab.id)throw new Error('tabChanged');if(job.invalid)throw new Error('tabChanged');};
    const shot=async()=>{await check();const delay=650-(now()-lastCapture);if(delay>0)await sleep(delay);await check();lastCapture=now();const url=await api.tabs.captureVisibleTab(tab.windowId,{format:'png'});await check();return decode(url);};
    if(mode!=='full'){let im;try{im=await shot();dimensions(im.width,im.height);const c=canvas(im.width,im.height);c.getContext('2d').drawImage(im,0,0);await check();return await c.convertToBlob({type:'image/png'});}finally{im?.close();}}
    let docId,prepared=false;const token=job.id;
    const exec=async(action,x=0,y=0)=>{const [r]=await api.scripting.executeScript({target:docId?{tabId:tab.id,documentIds:[docId]}:{tabId:tab.id},func:pageAction,args:[action,token,x,y]});if(!r||r.error||r.result===undefined)throw new Error('captureChanged');if(!docId)docId=r.documentId;return r.result;};
    try{
      await check();let base;try{base=await exec('prepare');prepared=true;}catch{throw new Error('fullUnavailable');}
      // Horizontal overflow in RTL roots can use negative scroll offsets; reject rather than silently mis-stitch.
      const plan=tilePlan(base.w,base.h,base.vw,base.vh);let output,ctx,sx,sy;
      for(let i=0;i<plan.length;i++){
        await check();const tile=plan[i];await exec('scroll',tile.scrollX,tile.scrollY);await sleep(280);const before=await exec('measure');
        const stable=m=>['w','h','vw','vh','iw','ih'].every(k=>m[k]===base[k]);
        if(!stable(before)||Math.abs(before.x-tile.scrollX)>1||Math.abs(before.y-tile.scrollY)>1)throw new Error('captureChanged');
        let im;try{im=await shot();const after=await exec('measure');if(!stable(after)||after.x!==before.x||after.y!==before.y)throw new Error('captureChanged');
          if(!output){sx=im.width/base.iw;sy=im.height/base.ih;const d=dimensions(Math.round(base.w*sx),Math.round(base.h*sy));output=canvas(d.w,d.h);ctx=output.getContext('2d');}
          if(Math.abs(im.width/base.iw-sx)>0.001||Math.abs(im.height/base.ih-sy)>0.001)throw new Error('captureChanged');
          const a=tileMapping(tile,before,sx,sy);if(a.x+a.w>im.width||a.y+a.h>im.height)throw new Error('captureChanged');ctx.drawImage(im,a.x,a.y,a.w,a.h,a.left,a.top,a.w,a.h);
        }finally{im?.close();}progress(i+1,plan.length);
      }
      await check();return await output.convertToBlob({type:'image/png'});
    }finally{if(prepared)try{await exec('restore');}catch{/* document removed or watchdog restores */}}
  };
}
