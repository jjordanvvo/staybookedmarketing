const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/ad.html?w=1080&h=1920');await p.waitForTimeout(500);
const out=[];for(let n=0;n<587;n++){const r=await p.evaluate(t=>{window.TP={};window.render(t);return window.TP},n/30);
 for(const k in r)if(r[k].vis&&r[k].op>0)out.push({n,k,...r[k]});}
require('fs').writeFileSync(__dirname+'/../blend/tp.json',JSON.stringify(out));console.log(out.length,[...new Set(out.map(o=>o.k))]);await b.close()})()
