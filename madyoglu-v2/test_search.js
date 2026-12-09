// Run: node test_search.js  (checks alternative-name search on the live store page source)
const fs=require('fs');const s=fs.readFileSync('index.html','utf8');
const grab=(re,name)=>{const m=s.match(re);if(!m){console.log('FAIL cannot extract '+name);process.exit(1)}return m[0]};
const src=[
 grab(/const PRODUCTS=\[[\s\S]*?\n\];/,'PRODUCTS'),
 grab(/const CN=\{[^\n]*?\};/,'CN'),
 grab(/const PN=\{[^\n]*?\};/,'PN'),
 grab(/\/\*SEARCH-START\*\/[\s\S]*?\/\*SEARCH-END\*\//,'SEARCH')
].join('\n');
const f=new Function(src+';return{findP,fold,PRODUCTS,searchNames}')();
let ok=0,bad=0;const T=(n,c,extra)=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(c?'':'  <- '+(extra||'')))};

// 10+ spellings the customer actually types: Arabic, Turkish and Latin
const cases=[
 ['ملوخيه','molo'],['molohiya','molo'],['MOLOKHIA','molo'],['ملخية','molo'],['molokhiya','molo'],
 ['سكري','sukkari'],['sukari','sukkari'],
 ['صفاوي','safawi'],['safavi','safawi'],
 ['مجدول','medjool'],['madjool','medjool'],
 ['مبروم','mabroom'],['mebrum','mabroom'],
 ['خضري','khudri'],['hudri','khudri'],
 ['عجوة','ajwa'],['acve','ajwa'],
 ['صقعي','sagai'],
 ['جوافه','guava'],['مانجا','mango'],['كوكتيل','cocktail'],['سمنه','ghee'],['sade yag','ghee']
];
for(const [q,id] of cases){
  const r=f.findP(q,'الكل');const top=r.slice(0,3).map(p=>p.id);
  T(`"${q}" -> ${id} in top 3`, top.includes(id), 'got ['+r.slice(0,4).map(p=>p.id).join(',')+']');
}
// regression: exact catalogue name still first
for(const p of f.PRODUCTS){const r=f.findP(p.name,'الكل');T('exact name "'+p.name+'" first',r[0]&&r[0].id===p.id,'got '+(r[0]&&r[0].id))}
// category filter still applies
const datesOnly=f.findP('sukkari','التمور');T('category filter respected',datesOnly.length>0&&datesOnly.every(p=>p.cat==='التمور'));
// empty query returns the full catalogue, unchanged order
const all=f.findP('','الكل');T('empty query = full catalogue',all.length===f.PRODUCTS.length&&all.every((p,i)=>p.id===f.PRODUCTS[i].id));
// no nonsense match
T('gibberish returns nothing',f.findP('zzzq','الكل').length===0);
// catalogue names untouched
T('catalogue names unchanged',f.PRODUCTS.every(p=>p.alt&&!p.name.includes('alt')));
console.log(ok+' pass, '+bad+' fail');process.exit(bad?1:0);
