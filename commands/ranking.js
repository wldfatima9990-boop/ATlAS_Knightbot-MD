const fs = require('fs');
function getRank() { try { return JSON.parse(fs.readFileSync('./data/ranking.json','utf8')); } catch { return {}; } }
function saveRank(r) { try { fs.writeFileSync('./data/ranking.json', JSON.stringify(r,null,2)); } catch {} }
const { readState } = require('./antion.js');
async function handler(sock, msg) {
  const state = readState();
  if (!state.ranking) return;
  const chat = msg.key.remoteJid;
  if (!chat || !chat.endsWith('@g.us')) return;
  if (msg.key.fromMe) return;
  const sender = msg.key.participant || msg.key.remoteJid;
  const r = getRank();
  r[chat] = r[chat] || {};
  r[chat][sender] = (r[chat][sender] || 0) + 1;
  saveRank(r);
  // command .rank / .top
  const txt = msg.message?.conversation || msg.message?.extendedTextMessage?.text || '';
  if (txt.trim() === '.rank' || txt.trim() === '.top') {
    const sorted = Object.entries(r[chat] || {}).sort((a,b)=>b[1]-a[1]).slice(0,10);
    let out = '🏆 *Top Ranking*\n\n';
    sorted.forEach(([id, pts], i) => { out += `${i+1}. @${id.split('@')[0]} - ${pts} pts\n`; });
    await sock.sendMessage(chat, { text: out, mentions: sorted.map(x=>x[0]) });
  }
  if (txt.trim() === '.myrank') {
    await sock.sendMessage(chat, { text: `@${sender.split('@')[0]} you have ${r[chat][sender]} pts`, mentions: [sender] });
  }
}
module.exports = handler;
module.exports.handler = handler;
