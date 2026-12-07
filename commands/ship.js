async function shipCommand(sock, chatId, msg, groupMetadata, args) {
  try {
    // msg can be message object or string - handle both
    let m = msg;
    if (typeof msg === 'string') m = { key: { remoteJid: chatId }, message: { conversation: msg } };
    const content = m.message?.extendedTextMessage || m.message || {};
    const ctx = content.contextInfo || {};
    const mentioned = ctx.mentionedJid || [];
    const text = content.text || m.message?.conversation || "";
    // Also get sender
    const sender = m.key?.participant || m.key?.remoteJid || chatId;
    let user1 = mentioned[0] || null;
    let user2 = mentioned[1] || null;
    if (!user1) user1 = sender;
    if (!user2) {
      await sock.sendMessage(chatId, { text: '❌ Usage: .ship @user1 @user2\nExample: .ship @Ezo @Yassine' }, { quoted: m });
      return;
    }
    const name1 = String(user1).split('@')[0];
    const name2 = String(user2).split('@')[0];
    const seed = (name1 + name2).split('').reduce((a,c)=>a+c.charCodeAt(0),0);
    const percent = 40 + (seed % 60);
    const hearts = Math.floor(percent/20);
    let bar = '❤️'.repeat(hearts) + '🤍'.repeat(5 - hearts);
    let msgText = `💘 *SHIP* 💘\n\n@${name1} + @${name2}\n\n${bar} ${percent}%\n\n${percent > 80 ? 'Perfect match! Married soon 💍' : percent > 60 ? 'Great chemistry! 🔥' : percent > 40 ? 'Could work, try harder 😉' : 'Just friends for now 😅'}`;
    await sock.sendMessage(chatId, { text: msgText, mentions: [user1, user2] }, { quoted: m });
  } catch(e) {
    console.error('Error in ship:', e);
    await sock.sendMessage(chatId, { text: '❌ Failed to ship! Use: .ship @user1 @user2' }, { quoted: msg });
  }
}
module.exports = shipCommand;
module.exports.shipCommand = shipCommand;
module.exports.default = shipCommand;
