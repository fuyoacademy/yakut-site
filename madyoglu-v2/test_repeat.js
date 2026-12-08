const fs=require('fs'),assert=require('assert');const s=fs.readFileSync('index.html','utf8');
const pick=n=>{const m=s.match(new RegExp('(?:const|function) '+n+'[\\s\\S]*?\\n'));return m[0]};
const src=['b64','unb64','cleanItems','evalItems'].map(pick).join('\n');
const f=new Function(src+';return{b64,unb64,cleanItems,evalItems}')();
const P=[{id:'a',sizes:{'3':1000}},{id:'b',sizes:{'3':1500}},{id:'c',sizes:{'3':null}},{id:'d',sizes:{'x':500}}];
// previous order: a@1000, b@1400 (now 1500), c unpriced then (now still), d gone size, e removed product
const prev=[['a','3',2,1000],['b','3',1,1400],['c','3',3,null],['d','y',1,500],['e','3',1,100]];
const link=f.b64(prev);const back=f.cleanItems(f.unb64(link));assert.deepStrictEqual(back,prev);
let r=f.evalItems(back,P);console.log(r.map(x=>x.id+':'+x.st+(x.st==='chg'?` ${x.prev}->${x.now}`:'')).join(' | '));
assert.deepStrictEqual(r.map(x=>x.st),['same','chg','same','gone','gone']);
// out flag
P[0].out=true;r=f.evalItems(back,P);assert.strictEqual(r[0].st,'gone');
// price appears for unpriced item
P[2].sizes['3']=900;r=f.evalItems(back,P);assert.strictEqual(r[2].st,'chg');
// no substitution: gone rows are never available
assert(r.filter(x=>x.st!=='gone').every(x=>x.p));
// malformed
for(const bad of [null,[],[['a']],[['a','3',0,1]],[['a','3',1,-5]],[[1,'3',1,1]],'x',Array(31).fill(['a','3',1,1])])assert.strictEqual(f.cleanItems(bad),null);
console.log('PASS 8 checks');
