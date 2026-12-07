const fs=require('fs'), path=require('path');
const LIDS=["208384011829432","86793470931185"];
const OWNER="212753445743";
let ok=0, fail=0;

function walk(d, out=[]){
  if(!fs.existsSync(d)) return out;
  for(let f of fs.readdirSync(d)){
    let p=path.join(d,f);
    if(fs.statSync(p).isDirectory()) walk(p,out);
    else if(f.endsWith('.js')) out.push(p);
  } return out;
}
console.log("\n===== فحص الأوامر =====\n");
for(let f of walk('commands')){
  let t=fs.readFileSync(f,'utf8');
  let name=path.basename(f);
  let reasons=[];
  // 1. خطأ syntax
  try{ new Function(t); }catch(e){ reasons.push("Syntax خطأ: "+e.message.split('\n')[0]); }
  // 2. كيستعمل ownerNumber بلا LID
  if(t.includes('ownerNumber') && !t.includes('ownerLids') && !f.includes('owner.js') && !t.includes('isOwner'))
    reasons.push("كيقلب على ownerNumber بلا LID -> غادي يقول Only owner");
  // 3. كيستعمل isOwner القديم
  if(t.includes('isOwner(') && !fs.readFileSync('lib/isOwner.js','utf8').includes('ownerLids'))
    reasons.push("lib/isOwner.js مافيهش LID");
  // 4. موديلات ناقصة
  let reqs=[...t.matchAll(/require\(['"]([^'"]+)['"]\)/g)].map(m=>m[1]);
  for(let m of reqs){
    if(m.startsWith('.')){
      let p=path.resolve(path.dirname(f),m);
      if(!fs.existsSync(p) && !fs.existsSync(p+'.js')) reasons.push("ملف ناقص: "+m);
    } else {
      try{ require.resolve(m,{paths:[process.cwd()]}); }
      catch{ reasons.push("موديل ناقص: npm install "+m); }
    }
  }
  // 5. كيقلب على settings ماكاينش
  let sets=[...t.matchAll(/settings\.(\w+)/g)].map(m=>m[1]);
  let st=fs.readFileSync('settings.js','utf8');
  for(let s of [...new Set(sets)]) if(!st.includes(s)) reasons.push("settings."+s+" ماكاينش فـ settings.js");
  // 6. كيقلب على data ماكاينش
  let datas=[...t.matchAll(/data\/([\w.-]+)/g)].filter(m=>!t.includes('http')).map(m=>m[1]);
  for(let d of [...new Set(datas)]) if(!fs.existsSync('data/'+d)) reasons.push("ملف data ناقص: data/"+d);

  if(reasons.length===0){ console.log(`✅ ${name} خدام`); ok++; }
  else { console.log(`❌ ${name} طايح`); reasons.forEach(r=>console.log("   -> "+r)); fail++; }
}
console.log("\n===== فحص خارجي =====\n");
// owner.json
try{ let o=JSON.parse(fs.readFileSync('data/owner.json','utf8')); console.log(o.includes(OWNER)?"✅ owner.json فيه 212753445743":"❌ owner.json مافيهش 212753445743 -> WA NUMBER غادي يبقى 91"); }catch(e){ console.log("❌ owner.json طايح: "+e.message); }
// settings
let s=fs.readFileSync('settings.js','utf8');
console.log(s.includes('208384011829432')?"✅ settings فيه LID ديالك":"❌ settings مافيهش LID -> الأوامر غادي تقول Only owner");
console.log(s.includes('86793470931185')?"✅ settings فيه LID الثاني":"⚠️ settings مافيهش LID الثاني 8679...");
// isOwner
let io=fs.readFileSync('lib/isOwner.js','utf8');
console.log(io.includes('ownerLids')?"✅ lib/isOwner.js كيعرف LID":"❌ lib/isOwner.js مكيعرفش LID");
console.log(`\n===== النتيجة: ${ok} خدامين | ${fail} طايحين =====`);
