const { readState } = require('./antion.js');
const FAKE_PREFIXES = ['92','234','91','62','63','880','93','98','964','994','998','380','7'];
async function handler(sock, update) {
  const state = readState();
  if (!state.antireport) return;
  const chat = update.id;
  if (!chat || !chat.endsWith('@g.us')) return;
  for (const p of (update.participants || [])) {
    if (update.action !== 'add') continue;
    const num = p.split('@')[0].split(':')[0];
    const isFake = FAKE_PREFIXES.some(pre => num.startsWith(pre));
    // 212 = المغرب مسموح، إلا بغيتي تزيد دول زيدها هنا فـ FAKE_PREFIXES حيدها
    if (isFake) {
      console.log('[antireport] kicking fake', num, 'from', chat);
      try { await sock.sendMessage(chat, { text: `@${num} kicked - Fake numbers not allowed!`, mentions: [p] }); } catch {}
      try { await sock.groupParticipantsUpdate(chat, [p], 'remove'); } catch(e){ console.log('[antireport] kick failed', e.message); }
    }
  }
}
module.exports = handler;
module.exports.handler = handler;
