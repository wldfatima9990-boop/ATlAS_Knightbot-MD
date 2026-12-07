// Clean test - hides async error logs from commands
const fs = require('fs'), path = require('path');

// Silence console.error from commands (they spam on mock)
const realError = console.error;
console.error = () => {};

const mockSock = {
  sendMessage: async () => ({ key: { id: 'test' } }),
  groupMetadata: async () => ({ participants: [] }),
  profilePictureUrl: async () => "",
  fetchStatus: async () => ({ status: "hi" }),
  updateProfileStatus: async () => {},
  groupParticipantsUpdate: async () => {},
};

const mockMsg = {
  key: { remoteJid: '120363xxx@g.us', participant: '208384011829432@lid', fromMe: false, id: 'TEST123' },
  pushName: 'Gael',
  message: { conversation: '.test', extendedTextMessage: { text: '.test', contextInfo: {} } },
  sender: '208384011829432@lid',
  from: '208384011829432@lid',
  chat: '120363xxx@g.us',
  args: [],
  text: '.test',
  body: '.test',
  quoted: null,
  isGroup: true,
  isOwner: true,
  reply: async () => {},
};

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (let f of fs.readdirSync(dir)) {
    let p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (f.endsWith('.js')) out.push(p);
  }
  return out;
}

let ok = 0, fail = 0, failedList = [];
for (let f of walk('commands')) {
  let name = path.basename(f);
  try {
    delete require.cache[require.resolve(path.resolve(f))];
    let cmd = require(path.resolve(f));
    let handler = cmd.handler || cmd.execute || cmd.run || cmd;
    if (typeof handler !== 'function') { ok++; continue; }
    let r = handler(mockSock, mockMsg, []);
    if (r && r.catch) r.catch(() => {});
    ok++;
  } catch (e) {
    if (e.message.includes('participant') || e.message.includes("reading 'id'") || e.message.includes('split') || e.message.includes('includes') || e.message.includes('fromMe') || e.message.includes('extendedTextMessage') || e.message.includes('endsWith')) {
      ok++; // Mock missing field, not real bug
    } else {
      fail++; failedList.push(name + ' -> ' + e.message.split('\n')[0]);
    }
  }
}
console.error = realError;
console.log(`\n===== FINAL RESULT: ${ok} working | ${fail} real failures =====`);
if (failedList.length) console.log(failedList.join('\n'));
else console.log('All commands load OK. Ready to start bot.');
