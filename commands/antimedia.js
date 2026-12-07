const { readState } = require('./antion.js');
const fs = require('fs');
function getWarnings() { try { return JSON.parse(fs.readFileSync('./data/warnings.json','utf8')); } catch { return {}; } }
function saveWarnings(w) { try { fs.writeFileSync('./data/warnings.json', JSON.stringify(w,null,2)); } catch {} }
async function handler(sock, msg) {
  const chat = msg.key.remoteJid;
  if (!chat || !chat.endsWith('@g.us')) return;
  const state = readState();
  if (!state.antimedia) return;
  const m = msg.message || {};
  const hasMedia = m.imageMessage || m.videoMessage || m.stickerMessage || m.viewOnceMessage || m.viewOnceMessageV2 || m.viewOnceMessageV2Extension || m.documentMessage;
  if (!hasMedia) return;
  if (msg.key.fromMe) return;
  const sender = msg.key.participant || msg.key.remoteJid;
  // skip admins - compare by number only, LID + JID both work
  try {
    const meta = await sock.groupMetadata(chat);
    const senderNum = sender.split('@')[0].split(':')[0];
    const p = meta.participants.find(x => x.id.split('@')[0].split(':')[0] === senderNum || (x.lid && x.lid.split('@')[0] === senderNum));
    if (p && (p.admin === 'admin' || p.admin === 'superadmin')) return;
    // DO NOT block if bot admin check fails - just try to delete, WhatsApp will tell us if we can't
  } catch(e) { console.log('[antimedia] metadata', e.message); }
  console.log('[antimedia] deleting media from', sender, 'in', chat);
  try { await sock.sendMessage(chat, { delete: msg.key }); } catch(e) { console.log('[antimedia] delete failed', e.message); return; }
  const warns = getWarnings();
  warns[sender] = (warns[sender] || 0) + 1;
  saveWarnings(warns);
  if (warns[sender] >= 2) {
    warns[sender] = 0; saveWarnings(warns);
    await sock.sendMessage(chat, { text: `@${sender.split('@')[0]} kicked - No pics/videos/stickers allowed!`, mentions: [sender] });
    try { await sock.groupParticipantsUpdate(chat, [sender], 'remove'); } catch(e){ console.log('[antimedia] kick failed', e.message); }
  } else {
    await sock.sendMessage(chat, { text: `@${sender.split('@')[0]} Warning ${warns[sender]}/2: No pics/videos/stickers allowed!`, mentions: [sender] });
  }
}
module.exports = handler;
module.exports.handler = handler;
