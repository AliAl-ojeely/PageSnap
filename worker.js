import {createCaptureEngine,isCaptureMode} from './core/capture.js';
import {saveCapture,deleteCapture} from './core/store.js';
const capture=createCaptureEngine(chrome);let job=null;
const tell=msg=>chrome.runtime.sendMessage(msg).catch(()=>{});
const badge=text=>chrome.action.setBadgeText({text}).catch(()=>{});
chrome.tabs.onActivated.addListener(info=>{if(job&&info.windowId===job.tab.windowId&&info.tabId!==job.tab.id)job.invalid=true;});
chrome.tabs.onUpdated.addListener((id,change)=>{if(job&&id===job.tab.id&&(change.status==='loading'||change.url))job.invalid=true;});
chrome.tabs.onRemoved.addListener(id=>{if(job&&id===job.tab.id)job.invalid=true;});
async function run(j,mode){
  let saved=false;
  try{await badge('...');const blob=await capture(j.tab,mode,j,(done,total)=>{j.done=done;j.total=total;tell({type:'progress',done,total});badge(`${Math.round(done/total*100)}%`);});if(j.invalid||j.cancelled)throw new Error(j.cancelled?'cancelled':'tabChanged');
    await saveCapture({id:j.id,blob,mode,created:Date.now()});saved=true;if(j.invalid||j.cancelled)throw new Error(j.cancelled?'cancelled':'tabChanged');
    await chrome.tabs.create({windowId:j.tab.windowId,url:chrome.runtime.getURL(`editor/index.html?id=${j.id}`)});tell({type:'finished'});
  }catch(e){if(saved)await deleteCapture(j.id).catch(()=>{});let message=e?.message||'captureFailed';if(!['sizeLimit','cancelled','tabChanged','fullUnavailable','captureChanged'].includes(message))message='captureFailed';tell({type:'captureError',message});await chrome.storage.session.set({lastError:message}).catch(()=>{});}
  finally{job=null;await badge('');}
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(sender.id!==chrome.runtime.id||sender.url!==chrome.runtime.getURL('popup/index.html'))return false;
  if(msg.type==='status'){reply({busy:!!job,done:job?.done||0,total:job?.total||0});return false;}
  if(msg.type==='cancel'){if(job)job.cancelled=true;reply({ok:true});return false;}
  if(msg.type!=='capture'||!isCaptureMode(msg.mode))return false;
  if(job){reply({ok:false,error:'busy'});return false;}
  // Reserve the job before any await to prevent simultaneous capture requests.
  const reserved={id:crypto.randomUUID(),tab:{},done:0,total:0,cancelled:false,invalid:false};job=reserved;
  (async()=>{try{const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});if(!tab?.id)throw new Error('captureFailed');reserved.tab=tab;await chrome.storage.session.remove('lastError');reply({ok:true});await run(reserved,msg.mode);}catch{if(job===reserved)job=null;reply({ok:false,error:'captureFailed'});}})();return true;
});
