const yts = require('yt-search');
const axios = require('axios');
const { exec } = require('child_process');
const util = require('util');
const fs = require('fs');
const path = require('path');
const execAsync = util.promisify(exec);

async function playCommand(sock, chatId, message) {
  try {
    const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
    const searchQuery = text.split(' ').slice(1).join(' ').trim();
    if (!searchQuery) {
      return await sock.sendMessage(chatId, { text: "What song do you want to download?" });
    }
    const { videos } = await yts(searchQuery);
    if (!videos || videos.length === 0) {
      return await sock.sendMessage(chatId, { text: "No songs found!" });
    }
    const video = videos[0];
    const urlYt = video.url;
    await sock.sendMessage(chatId, { text: "_Please wait your download is in progress_" });

    const tmpDir = path.join(__dirname, '..', 'tmp');
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
    const filePath = path.join(tmpDir, `song_${Date.now()}.m4a`);

    // Download with yt-dlp to local file
    await execAsync(`yt-dlp -f "bestaudio[ext=m4a]/bestaudio/best" -o "${filePath}" --no-playlist "${urlYt}"`, { timeout: 120000 });
    if (!fs.existsSync(filePath) || fs.statSync(filePath).size < 10000) {
      return await sock.sendMessage(chatId, { text: "Failed to download audio. Try again." });
    }
    console.log(`[song] downloaded ${filePath} size ${fs.statSync(filePath).size}`);

    let thumb = null;
    try {
      const t = await axios.get(video.thumbnail, { responseType: 'arraybuffer', timeout: 10000 });
      thumb = Buffer.from(t.data);
    } catch (e) {}

    const audioBuffer = fs.readFileSync(filePath);
    await sock.sendMessage(chatId, {
      audio: audioBuffer,
      mimetype: 'audio/mp4',
      fileName: `${video.title}.m4a`,
      ptt: false,
      contextInfo: {
        externalAdReply: {
          title: video.title,
          body: video.author?.name || 'YouTube',
          thumbnail: thumb,
          mediaType: 1,
          sourceUrl: urlYt
        }
      }
    }, { quoted: message });
    console.log(`[song] sent OK`);
    try { fs.unlinkSync(filePath); } catch (e) {}
  } catch (error) {
    console.error("Error in play command:", error);
    await sock.sendMessage(chatId, { text: "Download failed. Please try again later." });
  }
}
module.exports = playCommand;
