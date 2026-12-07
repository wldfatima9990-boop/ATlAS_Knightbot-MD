const fs = require('fs');
const path = './data/anti.json';
function getState(){ try{ return JSON.parse(fs.readFileSync(path)); }catch(e){ return { antifake:true, fakeCodes:["92","93","91","234"] }; } }
module.exports = async (sock, update) => {
  try {
    const { id, participants, action } = update;
    if(action !== 'add') return;
    const state = getState();
    if(!state.antifake){ console.log('[antifake] OFF, skip'); return; }
    const codes = state.fakeCodes || ["92","93","91","234"];
    const meta = await sock.groupMetadata(id).catch(()=>null);
    for(let p of participants){
      let raw = typeof p === 'string' ? p : (p.phoneNumber || p.id || '');
      let number = String(raw).split('@')[0];
      if(p && typeof p === 'object' && p.id && String(p.id).endsWith('@lid') && meta){
        const found = meta.participants.find(x => x.id === p.id || x.lid === p.id);
        if(found && found.phoneNumber) number = String(found.phoneNumber).split('@')[0];
      }
      console.log('[antifake] check', number, 'codes', codes);
      const code = number.slice(0,2);
      const code3 = number.slice(0,3);
      if(codes.includes(code) || codes.includes(code3) || codes.includes(number.slice(0,4))){
        console.log('[antifake] KICKING', number);
        await sock.groupParticipantsUpdate(id, [p.id || p], 'remove').catch(e=>console.log('[antifake] kick fail', e.message));
        await sock.sendMessage(id, { text: `🚫 @${number} removed - foreign number not allowed (AntiFake)` }).catch(()=>{});
      }
    }
  } catch(e){ console.log('[antifake] error', e.message); }
};
