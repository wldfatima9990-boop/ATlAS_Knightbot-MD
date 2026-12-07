const { Antilink } = require('../lib/antilink');
const { getAntilink, setAntilink } = require('../lib/index');

// هادي اللي كيعيط ليها main.js باش يكشف الروابط
async function handleLinkDetection(sock, chatId, message, senderId) {
  try { await Antilink(message, sock); } catch(e){ console.log('Antilink detection error:', e.message); }
}

// هادي اللي كيعيط ليها main.js ملي كدير .antilink
async function handleAntilinkCommand(sock, chatId, userMessage, senderId, isSenderAdmin, message) {
  const args = (userMessage || '').trim().split(/\s+/).slice(1);
  const sub = (args[0] || '').toLowerCase();
  const reply = (text) => sock.sendMessage(chatId, { text }, { quoted: message });

  if (!['on','off','warn','kick','delete','status','help'].includes(sub)) {
    return reply('⚙️ *Antilink*\n.antilink on\n.antilink off\n.antilink warn - Warning 1/3 -> 2/3 -> kick 🔥\n.antilink kick - طرد نيشان\n.antilink delete - غير حذف\n.antilink status');
  }
  if (sub === 'status') {
    const cfg = await getAntilink(chatId, 'on').catch(()=>null);
    return reply(cfg ? `✅ Antilink ON - action: *${cfg.action || 'delete'}*` : '❌ Antilink OFF');
  }
  if (sub === 'off') {
    try { await setAntilink(chatId, 'off'); } catch(e){}
    try { await setAntilink(chatId, 'off', 'delete'); } catch(e){}
    return reply('❌ Antilink OFF');
  }
  // on / warn / kick / delete
  const action = sub === 'on' ? 'delete' : sub; // on الافتراضي = delete
  let ok = false;
  // جرب كل الصيغ الممكنة ديال setAntilink باش تخدم مع أي نسخة
  for (const fn of [
    () => setAntilink(chatId, 'on', action),
    () => setAntilink(chatId, action),
    () => setAntilink(chatId, 'on', { action }),
    () => setAntilink(chatId, { action }),
  ]) {
    try { await fn(); const cfg = await getAntilink(chatId, 'on').catch(()=>null);
      if (cfg && (cfg.action === action || cfg === 'on' || cfg.enabled)) { ok = true; break; }
    } catch(e){}
  }
  return reply(`✅ Antilink ON - action: *${action}*\n${action==='warn' ? 'Warning 1/3 -> Warning 2/3 -> kicked 🔥' : action==='kick' ? 'طرد نيشان' : 'غير حذف'}`);
}

module.exports = { handleAntilinkCommand, handleLinkDetection };
