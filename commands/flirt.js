const flirts = [
"Are you WiFi? Cause I'm feeling a connection.",
"Do you have a map? I keep getting lost in your eyes.",
"Are you made of copper and tellurium? Cause you're Cu-Te.",
"Is your name Google? Cause you have everything I'm searching for.",
"Are you a magician? Every time I look at you, everyone else disappears.",
"You must be tired, cause you've been running through my mind all day.",
"Do you believe in love at first sight, or should I walk by again?",
"Are you French? Cause Eiffel for you.",
"If you were a vegetable, you'd be a cute-cumber.",
"Your smile must be a black hole, cause I can't escape it.",
"Are you a parking ticket? Cause you've got FINE written all over you.",
"Can I follow you home? Cause my parents always told me to follow my dreams.",
"Are you a camera? Cause every time I look at you, I smile.",
"Is it hot in here or is it just you?",
"You + Me + Pizza = Perfect date.",
"Do you have a Band-Aid? Cause I scraped my knee falling for you.",
"Are you the sun? Cause you light up my whole day.",
"If beauty was a crime, you'd be serving life.",
"Can you lend me a kiss? I promise I'll give it back.",
"Your hand looks heavy, can I hold it for you?"
];
async function flirtCommand(sock, chatId, message) {
  try {
    const pick = flirts[Math.floor(Math.random() * flirts.length)];
    await sock.sendMessage(chatId, { text: pick }, { quoted: message });
  } catch(e) {
    console.error('Error in flirt:', e);
    await sock.sendMessage(chatId, { text: '❌ Failed to get flirt message.' }, { quoted: message });
  }
}
module.exports = { flirtCommand };
