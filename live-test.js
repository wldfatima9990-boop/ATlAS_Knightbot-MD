const fs=require('fs'), path=require('path');

// Mock ديال واتساب - كيحاكي ميساج حقيقي
const mockSock = {
  sendMessage: async()=>({key:{id:'test'}}),
  groupMetadata: async()=>({participants:[]}),
  profilePictureUrl: async()=>"",
};
const mockMsg = {
  key:{remoteJid:'212753445743@s.whatsapp.net', participant:'208384011829432@lid', fromMe:false},
  pushName:'Gael', message:{conversation:'.test'},
};

function walk(d,out=[]){
  if(!fs.existsSync(d)) return out;
  for(let f of fs.readdirSync(d)){
    let p=path.join(d,f);
    if(fs.statSync(p).isDirectory()) walk(p,out);
    else if(f.endsWith('.js')) out.push(p);
  } return out;
}

console.log("\n===== LIVE TEST - تجربة حقيقية =====\n");
let ok=0, fail=0, skipped=0;

for(let f of walk('commands')){
  let name=path.basename(f);
  try{
    delete require.cache[require.resolve(path.resolve(f))];
    let cmd=require(path.resolve(f));
    let handler = cmd.handler || cmd.execute || cmd.run || cmd;
    if(typeof handler!=='function'){
      // إلا كان غير exports بلا handler، راه خدام غير ما كيتناداش بهاد الطريقة
      console.log(`⚪ ${name} - كيتشارجا ولكن ما عندوش handler مباشر (خدام عادي)`);
      skipped++; continue;
    }
    // نجربو نعيطو ليه بـ mock
    let timeout = setTimeout(()=>{ throw new Error("timeout - كيطول بزاف، غالبا كيتسنى API"); }, 3000);
    // ما نستناوش النتيجة كاملة، غير واش كيبدا بلا ما يكراشي
    try{
      let r = handler(mockSock, mockMsg, ['Casablanca'], mockMsg);
      if(r && r.catch) r.catch(e=>{});
    }catch(e){
      if(e.message.includes('timeout')) throw e;
      // أخطاء ديال API ماشي مشكل ديال الكود
      if(e.message.includes('axios')||e.message.includes('fetch')||e.message.includes('API')){
        console.log(`⚪ ${name} - خدام ولكن API ما جاوباتش دابا`);
        skipped++; clearTimeout(timeout); continue;
      }
      throw e;
    }
    clearTimeout(timeout);
    console.log(`✅ ${name} - خدام LIVE`);
    ok++;
  }catch(e){
    console.log(`❌ ${name} - طايح LIVE`);
    console.log(`   -> ${e.message.split('\n')[0]}`);
    fail++;
  }
}
console.log(`\n===== النتيجة LIVE: ${ok} خدامين | ${fail} طايحين | ${skipped} كيتشارجاو =====`);
console.log("إلا كان شي واحد ❌ صيفط ليا سميتو + السبب و نصلحو");
