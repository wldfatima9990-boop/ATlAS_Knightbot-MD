const yts = require('yt-search');
const axios = require('axios');
const { exec } = require('child_process');
const util = require('util');
const fs = require('fs');
const path = require('path');
const execAsync = util.promisify(exec);

async function songCommand(sock, chatId, message) {
  try {
    const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
    const searchQuery = text.split(' ').slice(1).join(' ').trim();
    if (!searchQuery) return await sock.sendMessage(chatId, { text: "What song do you want to download?" });
    const { videos } = await yts(searchQuery);
    if (!videos || videos.length === 0) return await sock.sendMessage(chatId, { text: "No songs found!" });
    const video = videos[0];
    await sock.sendMessage(chatId, { text: "_Please wait your download is in progress_" });

    const tmpDir = path.join(__dirname, '..', 'tmp');
    const cacheDir = path.join(tmpDir, 'cache');
    if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });

    // 1. CACHE - إلا كانت واجدة، نصيفطوها نيشان
    const safeName = video.videoId + '.m4a';
    const cachedFile = path.join(cacheDir, safeName);
    let audioFile = cachedFile;
    let fromCache = fs.existsSync(cachedFile) && fs.statSync(cachedFile).size > 10000;

    if (!fromCache) {
      console.log('[song] downloading', video.title);
      try {
        await execAsync(`yt-dlp -f "bestaudio[abr<=96]/bestaudio[ext=m4a]/bestaudio" -o "${cachedFile}" --no-playlist --no-check-certificate --quiet --no-warnings --concurrent-fragments 4 --retries 3 "${video.url}"`, { timeout: 60000 });
      } catch(e) { console.log('yt-dlp retry', e.message); }
    } else {
      console.log('[song] from CACHE - instant!');
    }

    if (!fs.existsSync(audioFile) || fs.statSync(audioFile).size < 10000) {
      return await sock.sendMessage(chatId, { text: "Failed to fetch audio. Please try again later." });
    }

    // 2. تصويرة صغيرة بزاف - 200x200 - ~20KB
    let thumbSmall = null;
    try {
      const thumbPath = path.join(tmpDir, `thumb_${video.videoId}.jpg`);
      const thumbSmallPath = path.join(tmpDir, `thumb_small_${video.videoId}.jpg`);
      const res = await axios.get(video.thumbnail, { responseType: 'arraybuffer', timeout: 10000 });
      fs.writeFileSync(thumbPath, res.data);
      // تصغير ب ffmpeg - سحري و خفيف
      await execAsync(`ffmpeg -y -i "${thumbPath}" -vf scale=200:200 -q:v 6 "${thumbSmallPath}"`, { timeout: 10000 });
      if (fs.existsSync(thumbSmallPath)) thumbSmall = thumbSmallPath;
      try { fs.unlinkSync(thumbPath); } catch(e) {}
    } catch(e) { console.log('thumb skip', e.message); }

    // 3. نصيفطو التصويرة الصغيرة اللول، و من بعد الأوديو
    if (thumbSmall) {
      await sock.sendMessage(chatId, {
        image: fs.readFileSync(thumbSmall),
        caption: `🎵 *${video.title}*\n👤 ${video.author.name}\n⏱️ ${video.timestamp}`
      });
      try { fs.unlinkSync(thumbSmall); } catch(e) {}
    }

    await sock.sendMessage(chatId, {
      audio: fs.readFileSync(audioFile),
      mimetype: 'audio/mp4',
      fileName: `${video.title}.m4a`,
      ptt: false
    });
    console.log('[song] sent OK cache:', fromCache);
  } catch (error) {
    console.error('Error in song command:', error);
    await sock.sendMessage(chatId, { text: "Download failed. Please try again later." });
  }
}
module.exports = songCommand;
