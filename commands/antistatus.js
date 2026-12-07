const fs = require('fs');
const path = require('path');
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, {recursive:true});
const cfgFile = path.join(dataDir, 'antistatus.json');
const warnFile = path.join(dataDir, 'antistatus_warn.json');
const load = (f) => { try { return JSON.parse(fs.readFileSync(f,'utf8')); } catch(e){ return {}; } };
const save = (f,d) => fs.writeFileSync(f, JSON.stringify(d,null,2));

// واش هاد الميساج ستوري ديال الكروب؟
function isGroupStory(message) {
  if (!message || !message.message) return false;
  const m = message.message;
  const keys = Object.keys(m).join(' ').toLowerCase();
  // واتساب كيصيفط الستوري بهاد الأنواع
  if (keys.includes('story') || keys.includes('status')) return true;
  const inner = m.ephemeralMessage?.message || m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || {};
  if (Object.keys(inner).join(' ').toLowerCase().includes('story')) return true;
  // صورة / فيديو معلامة كـ ستوري
  if (m.imageMessage?.isStory || m.videoMessage?.isStory) return true;
  if (inner.imageMessage?.isStory || inner.videoMessage?.isStory) return true;
  return false;
}

async function handleStatusDetection(sock, chatId, message, senderId) {
  const cfg = load(cfgFile);
  if (cfg[chatId] !== 'warn' && cfg[chatId] !== 'kick' && cfg[chatId] !== 'delete') return;
  if (!isGroupStory(message)) return;
  const action = cfg[chatId];

  // حذف الستوري
  try { await sock.sendMessage(chatId, { delete: message.key }); } catch(e){}

  if (action === 'delete') return;
  if (action === 'kick') {
    try { await sock.groupParticipantsUpdate(chatId, [senderId], 'remove'); } catch(e){}
    await sock.sendMessage(chatId, { text: `🚫 @${senderId.split('@')[0]} نشر ستوري فـ الكروب وتم طرده!`, mentions:[senderId] });
    return;
  }
  // warn: 1/3 -> 2/3 -> kick
  const warns = load(warnFile);
  warns[chatId] = warns[chatId] || {};
  warns[chatId][senderId] = (warns[chatId][senderId] || 0) + 1;
  save(warnFile, warns);
  const count = warns[chatId][senderId];
  if (count >= 3) {
    warns[chatId][senderId] = 0; save(warnFile, warns);
    try { await sock.groupParticipantsUpdate(chatId, [senderId], 'remove'); } catch(e){}
    await sock.sendMessage(chatId, { text: `🔥 @${senderId.split('@')[0]} تم طرده بعد 3 تحذيرات - نشر ستوري فـ الكروب!`, mentions:[senderId] });
  } else {
    await sock.sendMessage(chatId, { text: `⚠️ @${senderId.split('@')[0]} تحذير ${count}/3 - ممنوع نشر ستوري فـ الكروب!`, mentions:[senderId] });
  }
}

async function handleAntistatusCommand(sock, chatId, userMessage, senderId, isSenderAdmin, message) {
  const sub = (userMessage||'').trim().split(/\s+/)[1]?.toLowerCase() || '';
  const reply = (t) => sock.sendMessage(chatId, { text: t }, { quoted: message });
  const cfg = load(cfgFile);
  if (sub === 'off') { cfg[chatId]='off'; save(cfgFile,cfg); return reply('❌ Antistatus OFF'); }
  if (['on','warn','kick','delete'].includes(sub)) {
    cfg[chatId] = sub==='on' ? 'warn' : sub; save(cfgFile,cfg);
    return reply(`✅ Antistatus ON - action: *${cfg[chatId]}*\n${cfg[chatId]==='warn' ? 'Warning 1/3 -> Warning 2/3 -> kicked 🔥' : ''}`);
  }
  if (sub === 'status') return reply(cfg[chatId] ? `✅ Antistatus ON - ${cfg[chatId]}` : '❌ Antistatus OFF');
  return reply('⚙️ *Antistatus - ممنوع ستوري الكروب*\n.antistatus warn - تحذيرين و التالتة طرد 🔥\n.antistatus kick - طرد نيشان\n.antistatus delete - غير حذف\n.antistatus off');
}
module.exports = { handleAntistatusCommand, handleStatusDetection, isGroupStory };
