require('dotenv').config();

const settings = {
  packname: 'GOLDEN DARK PRINCESS',
  author: '‎',
  botName: "GOLDEN DARK PRINCESS",
  botOwner: "ATLAS",
  ownerNumber: "212753445743",
  ownerLids: ["208384011829432", "86793470931185"],
  giphyApiKey: 'qnl7ssQChTdPjsKta2Ax2LMaGXz303tq',
  commandMode: "public",
  maxStoreMessages: 20, 
  storeWriteInterval: 10000,
  description: "GOLDEN DARK PRINCESS - Bot for managing group commands",
  version: "3.0.8",
  updateZipUrl: "",
  // Media / Atlas API (song, video, cards, etc.)
  atlasApiUrl: process.env.ATLAS_API_URL || 'https://atlasbotapi.stream',
  atlasApiKey: process.env.ATLAS_API_KEY || 'atlas',
  mediaApiUrl: process.env.MEDIA_API_URL || 'https://atlasbotapi.stream',
  mediaApiKey: process.env.MEDIA_API_KEY || 'atlas',
  princeApiUrl: process.env.PRINCE_API_URL || 'https://api.princetechn.com',
  princeApiKey: process.env.PRINCE_API_KEY || 'prince'
};

module.exports = settings;
