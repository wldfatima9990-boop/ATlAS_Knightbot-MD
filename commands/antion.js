const fs = require('fs');
const path = './data/anti.json';
function load(){ try{ return JSON.parse(fs.readFileSync(path)); }catch(e){ return { enabled:true, fake:true, media:true, ranking:true, shame:true, report:true, election:true, vault:true, fakeCodes:["92","93","91","234"] }; } }
function save(s){ fs.mkdirSync('./data',{recursive:true}); fs.writeFileSync(path, JSON.stringify(s,null,2)); }
async function antionCommand(sock, chatId, message, args){
  const s = load();
  const a = String(args||'').toLowerCase().trim();
  const map = { 'fake':'fake', 'media':'media', 'ranking':'ranking', 'rank':'ranking', 'shame':'shame', 'report':'report', 'election':'election', 'vault':'vault' };
  const allKeys = ['fake','media','ranking','shame','report','election','vault'];
  let txt = '';
  if(a === 'status' || a === ''){
    txt = `Anti-Fake: ${s.fake?'ON':'OFF'}\nAnti-Media: ${s.media?'ON':'OFF'}\nRanking: ${s.ranking?'ON':'OFF'}\nAnti-Shame: ${s.shame?'ON':'OFF'}\nAnti-Report: ${s.report?'ON':'OFF'}\nAnti-Election: ${s.election?'ON':'OFF'}\nAnti-Vault: ${s.vault?'ON':'OFF'}\n\nMaster: ${s.enabled?'ON':'OFF'}`;
  } else if(a === 'on' || a === 'all on'){ allKeys.forEach(k=>s[k]=true); s.enabled=true; save(s); txt='AntiON: ALL ON ✅\nFake, Media, Ranking, Shame, Report, Election, Vault = ON'; }
  else if(a === 'off' || a === 'all off'){ allKeys.forEach(k=>s[k]=false); s.enabled=false; save(s); txt='AntiON: ALL OFF ❌'; }
  else {
    let found = null, val = null;
    for(let k in map){ if(a.startsWith(k)){ found=map[k]; if(a.includes(' on')) val=true; if(a.includes(' off')) val=false; } }
    if(found && val!==null){ s[found]=val; save(s); txt = `${found} is now ${val?'ON ✅':'OFF ❌'}`; }
    else txt = `Use:\n.antion status\n.antion fake on/off\n.antion media on/off\n.antion ranking on/off\n.antion shame on/off\n.antion report on/off\n.antion election on/off\n.antion vault on/off\n.antion all on/off`;
  }
  await sock.sendMessage(chatId, { text: txt }, { quoted: message });
}
module.exports = { antionCommand };

// FIX: export readState for ranking / antishame / antireport / etc
const fs2 = require('fs');
function readState(){
  try{ return JSON.parse(fs2.readFileSync('./data/anti.json')); }catch(e){ return { enabled:true, fake:true, media:true, ranking:true, shame:true, report:true, election:true, vault:true, fakeCodes:["92","93","91","234"] }; }
}
function saveState(s){ fs2.mkdirSync('./data',{recursive:true}); fs2.writeFileSync('./data/anti.json', JSON.stringify(s,null,2)); }
module.exports.readState = readState;
module.exports.saveState = saveState;
module.exports.load = readState;
module.exports.save = saveState;
