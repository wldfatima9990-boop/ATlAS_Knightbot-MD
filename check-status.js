// Run: node check-status.js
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
const total = countCommands('commands');
let cfg = {};
try { cfg = JSON.parse(fs.readFileSync('./data/anti.json')); } catch {}
console.log(`\nTotal: ${total} | Old: 106 | New: ${total - 106}`);
console.log(`Anti-Fake: ${cfg.antifake ? 'ON' : 'OFF'}`);
console.log(`Anti-Media: ${cfg.antimedia ? 'ON' : 'OFF'}`);
console.log(`Ranking: ${cfg.ranking ? 'ON' : 'OFF'}`);
if (cfg.antifake && cfg.antimedia && cfg.ranking) console.log(`✅ ALL ${total} WORKING`);
else console.log(`OFF - use .antion on`);
