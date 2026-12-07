// Rank - count messages per member, show leaderboard
const fs = require('fs');
const rankPath = './data/rank.json';
const configPath = './data/anti.json';

function getRank() {
  try { return JSON.parse(fs.readFileSync(rankPath)); }
  catch { return {}; }
}
function getConfig() {
  try { return JSON.parse(fs.readFileSync(configPath)); }
  catch { return { ranking: false }; }
}

module.exports = {
  name: 'rank',
  // Auto-count every message
  async handler(sock, msg) {
    const cfg = getConfig();
    if (!cfg.ranking) return; // OFF by default
    if (!msg.isGroup) return;
    const sender = msg.sender || msg.key?.participant;
    const rank = getRank();
    rank[sender] = (rank[sender] || 0) + 1;
    fs.writeFileSync(rankPath, JSON.stringify(rank, null, 2));
  },
  // Command: .rank - show top 10
  async command(sock, msg) {
    const rank = getRank();
    const sorted = Object.entries(rank).sort((a, b) => b[1] - a[1]).slice(0, 10);
    let text = `🏆 *TOP MEMBERS BY MESSAGES*\n\n`;
    sorted.forEach(([num, count], i) => {
      text += `${i + 1}. @${num.split('@')[0]} - ${count} messages\n`;
    });
    await sock.sendMessage(msg.chat, { text, mentions: sorted.map(([n]) => n) });
  }
};
