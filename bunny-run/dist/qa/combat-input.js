(function(root){'use strict';
 class AttackInput{
  constructor(){this.inputs=new Map();}
  press(token,kind){if(!['melee','ranged'].includes(kind))return;this.inputs.delete(token);this.inputs.set(token,kind);}
  release(token){this.inputs.delete(token);}
  clear(){this.inputs.clear();}
  get kind(){return [...this.inputs.values()].at(-1)||null;}
 }
 const api={AttackInput};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PD1Input=api;
})(globalThis);
