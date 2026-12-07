const yts = require('yt-search');
const axios = require('axios');
async function playCommand(sock, chatId, message) {
  try {
    const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
    const searchQuery = text.split(' ').slice(1).join(' ').trim();
    if (!searchQuery) return await sock.sendMessage(chatId, { text: "What song do you want to download?" });
    const { videos } = await yts(searchQuery);
    if (!videos || videos.length === 0) return await sock.sendMessage(chatId, { text: "No songs found!" });
    const video = videos[0];
    const urlYt = video.url;
    const videoId = video.videoId;
    const title = video.title || "KnightBot Song";
    await sock.sendMessage(chatId, { text: "_Please wait your download is in progress_" });
    let thumbBuffer = null;
    try {
      const t = await axios.get(`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`, { responseType: 'arraybuffer', timeout: 10000 });
      thumbBuffer = Buffer.from(t.data);
    } catch(e) {
      try {
        const t2 = await axios.get(`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`, { responseType: 'arraybuffer', timeout: 10000 });
        thumbBuffer = Buffer.from(t2.data);
      } catch(e2) {}
    }
    const apis = [
      `https://api.davidcyriltech.com/download/ytmp3?url=${encodeURIComponent(urlYt)}`,
      `https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(urlYt)}`,
      `https://apis-keith.vercel.app/download/dlmp3?url=${encodeURIComponent(urlYt)}`
    ];
    let audioUrl = null;
    for (const api of apis) {
      try {
        const r = await axios.get(api, { timeout: 30000 });
        const d = r.data;
        audioUrl = d?.result?.downloadUrl || d?.result?.download_url || d?.result?.url || d?.downloadUrl || d?.url || d?.result?.dl || null;
        if (audioUrl) break;
      } catch(e) { continue; }
    }
    if (!audioUrl) return await sock.sendMessage(chatId, { text: "Failed to fetch audio. Please try again later." });
    await sock.sendMessage(chatId, {
      audio: { url: audioUrl },
      mimetype: "audio/mpeg",
      fileName: `${title}.mp3`,
      jpegThumbnail: thumbBuffer,
      contextInfo: { externalAdReply: { title: title, body: "🤖 KnightBot-MD | ATLAS", thumbnail: thumbBuffer, mediaType: 2, mediaUrl: urlYt, sourceUrl: urlYt } }
    }, { quoted: message });
  } catch (error) {
    console.error('Error in play command:', error);
    await sock.sendMessage(chatId, { text: "Download failed. Please try again later." });
  }
}
module.exports = playCommand;
