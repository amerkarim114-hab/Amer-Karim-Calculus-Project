const M=require('./mathcore.js');const assert=require('assert');
const a=M.parse('x*(30-2x)^2');const cp=M.critical(a,0,15);
assert(cp.some(p=>Math.abs(p.x-5)<1e-4&&Math.abs(p.y-2000)<1e-3));
assert(Math.abs(M.relatedRates('ladder',{L:5,x:3,dx:0.5}).value+0.375)<1e-6);
console.log('CALCULUS OK');
