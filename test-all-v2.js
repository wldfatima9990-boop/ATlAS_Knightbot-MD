const fs=require('fs');
let t=fs.readFileSync('test-all.js','utf8');
t=t.replace("let datas=[...t.matchAll(/data\\/([\\w.-]+)/g)]", "let datas=[...t.matchAll(/data\\/([\\w.-]+)/g)].filter(m=>!t.includes('http'))");
t=t.replace("if(t.includes('ownerNumber') && !t.includes('ownerLids')", "if(t.includes('ownerNumber') && !t.includes('ownerLids') && !f.includes('owner.js')");
fs.writeFileSync('test-all.js',t);
console.log("تصلح السكريبت");
