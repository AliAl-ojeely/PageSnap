const DB='pagesnap-captures';const TTL=24*60*60*1000;
function open(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('captures',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function transaction(mode,fn){const db=await open();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('captures',mode);let result;const r=fn(tx.objectStore('captures'));if(r)r.onsuccess=()=>result=r.result;tx.oncomplete=()=>resolve(result);tx.onabort=tx.onerror=()=>reject(tx.error||new Error('storage'));});}finally{db.close();}}
export async function cleanExpired(){await transaction('readwrite',s=>{const r=s.openCursor();r.onsuccess=()=>{const c=r.result;if(c){if(Date.now()-c.value.created>TTL)c.delete();c.continue();}};});}
export async function saveCapture(record){await cleanExpired();await transaction('readwrite',s=>s.put(record));}
export async function loadCapture(id){await cleanExpired();return transaction('readonly',s=>s.get(id));}
export async function deleteCapture(id){await transaction('readwrite',s=>s.delete(id));}
