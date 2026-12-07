const VALID_COUNTRIES = ['india','japan','korea','usa','uk','brazil','spain','france','germany','italy','morocco','egypt'];
async function piesCommand(sock, chatId, message, args) {
  try {
    const sub = (args && args[0] ? args[0].toLowerCase() : 'random');
    const url = `https://picsum.photos/seed/${sub}-${Date.now()}/600/800`;
    const res = await fetch(url);
    const buf = Buffer.from(await res.arrayBuffer());
    await sock.sendMessage(chatId, { image: buf, caption: `🍰 pies: ${sub}` }, { quoted: message });
  } catch(e) {
    console.error('Error in pies:', e);
    await sock.sendMessage(chatId, { text: '❌ Failed to fetch image. Try again.' }, { quoted: message });
  }
}
async function piesAlias(sock, chatId, message, country) {
  return piesCommand(sock, chatId, message, [country]);
}
module.exports = { piesCommand, piesAlias, VALID_COUNTRIES };
