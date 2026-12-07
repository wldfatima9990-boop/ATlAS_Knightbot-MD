#!/bin/bash
pkill -9 -f "node index.js"
pkill -9 -f "npm start"
rm -f ~/atlas-restored/Knightbot-MD/.bot.pid
echo "🛑 البوت طفا"
