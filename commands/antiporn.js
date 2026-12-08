const axios = require('axios');
const FormData = require('form-data');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

const API_USER ='1625645608';
const API_SECRET ='dSzv9WpMhqfeYBD9Yqd5...';

async function checkNSFW(sock, message, chatId, sender) {
  try {
    if (!chatId.endsWith('@g.us')) return false;
    const msg = message.message;
    const type = msg?.imageMessage ? 'image' : msg?.videoMessage ? 'video' : msg?.stickerMessage ? 'sticker' : null;
    if (!type) return false;
    const metadata = await sock.groupMetadata(chatId);
    const botId = sock.user.id.split(':')[0] + '@s.whatsapp.net';
    const senderInfo = metadata.participants.find(p => p.id === sender);
    if (senderInfo?.admin) return false;
    if (sender === botId) return false;
    let buffer;
    if (type === 'video' && msg.videoMessage?.jpegThumbnail) {
      buffer = Buffer.from(msg.videoMessage.jpegThumbnail);
    } else {
      const stream = await downloadContentFromMessage(msg[type + 'Message'] || msg.stickerMessage, type === 'sticker' ? 'sticker' : type);
      let chunks = [];
      for await (const c of stream) chunks.push(c);
      buffer = Buffer.concat(chunks);
    }
    const form = new FormData();
    form.append('media', buffer, { filename: 'check.jpg' });
    form.append('models', 'nudity-2.0,offensive');
    form.append('api_user', API_USER);
    form.append('api_secret', API_SECRET);
    const res = await axios.post('https://api.sightengine.com/1.0/check.json', form, { headers: form.getHeaders(), timeout: 15000 });
    const d = res.data;
    const nude = d.nudity?.sexual_activity || 0;
    const explicit = d.nudity?.sexual_display || 0;
    const isNSFW = nude > 0.6 || explicit > 0.6 || d.nudity?.is_nude === true;
    if (!isNSFW) return false;
    try { await sock.sendMessage(chatId, { delete: message.key }); } catch(e) {}
    await sock
