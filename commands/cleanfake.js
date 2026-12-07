const fs = require('fs');
async function cleanfakeCommand(sock, chatId, message, args){
  try{
    if(!chatId.endsWith('@g.us')){ await sock.sendMessage(chatId, { text: 'This command works only in groups.' }, { quoted: message }); return; }
    const state = JSON.parse(fs.readFileSync('./data/anti.json'));
    const codes = state.fakeCodes || ["92","93","91","234"];
    const meta = await sock.groupMetadata(chatId);
    let kicked = 0;
    let list = [];
    for(let m of meta.participants){
      let num = String(m.phoneNumber || m.id || '').split('@')[0];
      if(String(m.id).endsWith('@lid') && m.phoneNumber) num = String(m.phoneNumber).split('@')[0];
      let code = num.slice(0,2), code3 = num.slice(0,3);
      if(codes.includes(code) || codes.includes(code3)){
        console.log('[cleanfake] KICKING', num);
        await sock.groupParticipantsUpdate(chatId, [m.id], 'remove').catch(e=>console.log('[cleanfake] fail', num, e.message));
        list.push(num);
        kicked++;
        await new Promise(r=>setTimeout(r, 1000));
      }
    }
    await sock.sendMessage(chatId, { text: `Done. Removed ${kicked} foreign numbers.\n${list.join(', ')}` }, { quoted: message });
  }catch(e){ console.log('[cleanfake] error', e.message); }
}
module.exports = { cleanfakeCommand };
