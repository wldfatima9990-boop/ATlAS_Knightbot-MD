const fs = require('fs');
const path = require('path');
function countCommands(dir) {
  let count = 0;
  if (!fs.existsSync(dir)) return 0;
  for (let f of fs.readdirSync(dir)) {
    let p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) count += countCommands(p);
    else if (f.endsWith('.js')) count++;
  }
  return count;
}
async function botstatusCommand(sock, chatId, message, args) {
  const total = countCommands('commands');
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync('./data/anti.json', 'utf8')); } catch {}
  const allOn = cfg.antifake && cfg.antimedia && cfg.ranking;
  let text = `BOT STATUS\n\nTotal: ${total}\nOld: 106\nNew Added: ${total - 106}\n\nAnti-Fake: ${cfg.antifake ? 'ON' : 'OFF'}\nAnti-Media: ${cfg.antimedia ? 'ON' : 'OFF'}\nRanking: ${cfg.ranking ? 'ON' : 'OFF'}\n\n`;
  text += allOn ? `ALL ${total} WORKING` : `OFF - Use: .antion on`;
  await sock.sendMessage(chatId, { text }, { quoted: message });
}
module.exports = { botstatusCommand };
