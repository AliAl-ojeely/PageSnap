// Executed only in the source tab's isolated world, by an explicit capture request.
export function pageAction(action,token,x=0,y=0){
  const key='__pageSnapCaptureV1';const root=document.documentElement;const sc=document.scrollingElement||root;
  const measure=()=>({w:Math.max(sc.scrollWidth,root.clientWidth),h:Math.max(sc.scrollHeight,root.clientHeight),vw:root.clientWidth,vh:root.clientHeight,iw:innerWidth,ih:innerHeight,x:scrollX,y:scrollY});
  let state=globalThis[key];
  if(action==='prepare'){
    if(state)state.restore();
    state={token,x:scrollX,y:scrollY,props:[],timer:0,interrupted:false};
    const restore=()=>{clearTimeout(state.timer);window.removeEventListener('wheel',interrupt,true);window.removeEventListener('touchstart',interrupt,true);window.removeEventListener('keydown',keyInterrupt,true);try{window.scrollTo({left:state.x,top:state.y,behavior:'instant'});}finally{for(const [el,p,v,priority] of state.props){if(v)el.style.setProperty(p,v,priority);else el.style.removeProperty(p);}if(globalThis[key]===state)delete globalThis[key];}};
    const interrupt=()=>{state.interrupted=true;};const keyInterrupt=e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End',' '].includes(e.key))interrupt();};state.restore=restore;
    globalThis[key]=state;
    try{for(const el of new Set([root,sc]))for(const [p,v] of [['scroll-behavior','auto'],['scroll-snap-type','none'],['overflow-anchor','none']]){state.props.push([el,p,el.style.getPropertyValue(p),el.style.getPropertyPriority(p)]);el.style.setProperty(p,v,'important');}window.addEventListener('wheel',interrupt,{capture:true,passive:true});window.addEventListener('touchstart',interrupt,{capture:true,passive:true});window.addEventListener('keydown',keyInterrupt,true);state.timer=setTimeout(restore,15000);return measure();}catch(e){restore();throw e;}
  }
  if(!state||state.token!==token)throw new Error('captureChanged');
  if(action==='restore'){state.restore();return true;}
  if(state.interrupted)throw new Error('cancelled');
  clearTimeout(state.timer);state.timer=setTimeout(state.restore,15000);
  if(action==='scroll'){window.scrollTo({left:x,top:y,behavior:'instant'});return measure();}
  return measure();
}
