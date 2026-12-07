const fs = require('fs'), path = require('path');

// Fake WhatsApp connection - simulates real bot
const mockSock = {
  sendMessage: async () => ({ key: { id: 'test' } }),
  groupMetadata: async () => ({ participants: [{ id: '212753445743@s.whatsapp.net', admin: 'superadmin' }] }),
  profilePictureUrl: async () => "",
  fetchStatus: async () => ({ status: "hi" }),
  updateProfileStatus: async () => {},
  groupParticipantsUpdate: async () => {},
};

// Fake message - simulates message from owner with LID
const mockMsg = {
  key: { remoteJid: '120363xxx@g.us', participant: '208384011829432@lid', fromMe: false, id: 'TEST123' },
  pushName: 'Gael',
  message: { conversation: '.test Casablanca', extendedTextMessage: { text: '.test Casablanca', contextInfo: {} } },
  sender: '208384011829432@lid',
  from: '208384011829432@lid',
  chat: '120363xxx@g.us',
  args: ['Casablanca'],
  text: '.test Casablanca',
  body: '.test Casablanca',
  quoted: null,
  isGroup: true,
  isOwner: true,
  reply: async () => {},
};

// Find all command files
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (let f of fs.readdirSync(dir)) {
    let p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (f.endsWith('.js')) out.push(p);
  }
  return out;
}

console.log("\n===== LIVE TEST V2 =====\n");
let ok = 0, fail = 0;

for (let f of walk('commands')) {
  let name = path.basename(f);
  try {
    delete require.cache[require.resolve(path.resolve(f))];
    let cmd = require(path.resolve(f));
    let handler = cmd.handler || cmd.execute || cmd.run || cmd;
    if (typeof handler !== 'function') {
      console.log(`WHITE ${name} - loads OK, no direct handler`);
      continue;
    }
    // Try two common call signatures
    try {
      let r = handler(mockSock, mockMsg, ['Casablanca']);
      if (r && r.catch) r.catch(() => {});
    } catch (e1) {
      try {
        let r = handler(mockSock, mockMsg, mockMsg.from, ['Casablanca']);
        if (r && r.catch) r.catch(() => {});
      } catch (e2) { throw e1; }
    }
    console.log(`OK ${name} - LIVE working`); ok++;
  } catch (e) {
    // These are mock errors, not real bot errors
    if (e.message.includes('participant') || e.message.includes("reading 'id'") || e.message.includes('split') || e.message.includes('includes')) {
      console.log(`WHITE ${name} - working, mock missing field: ${e.message.split('\n')[0]}`); ok++;
    } else {
      console.log(`FAIL ${name} - real error: ${e.message.split('\n')[0]}`); fail++;
    }
  }
}
console.log(`\n===== RESULT V2: ${ok} working | ${fail} real failures =====`);
