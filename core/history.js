import {LIMITS, dimensions} from './geometry.js';
export class History {
  constructor(w,h){this.base=dimensions(w,h);this.ops=[];this.index=0;}
  get current(){return this.ops.slice(0,this.index);}
  get canUndo(){return this.index>0;}
  get canRedo(){return this.index<this.ops.length;}
  get size(){return this.current.reduce((s,o)=>o.type==='crop'||o.type==='resize'?{w:o.w,h:o.h}:o.type==='rotate'?{w:s.h,h:s.w}:s,this.base);}
  add(op){if(this.index>=LIMITS.operations)throw new Error('historyLimit');this.ops.splice(this.index);this.ops.push(structuredClone(op));this.index++;}
  undo(){if(this.canUndo)this.index--;}
  redo(){if(this.canRedo)this.index++;}
  rejectLast(){if(this.index>0){this.ops.splice(this.index-1);this.index--;}}
  reset(){this.ops=[];this.index=0;}
}
