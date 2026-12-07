#!/bin/bash
cd ~/atlas-restored/Knightbot-MD
# إلا كان خدام، ما تشعلوش عاود
if pgrep -f "node index.js" > /dev/null; then
  echo "⚠️ البوت راه خدام أصلا، ما شعلتوش عاود"
  ps aux | grep "node index" | grep -v grep
  exit 0
fi
# إلا كان شي واحد قديم ميت، مسحو
rm -f .bot.pid
termux-wake-lock
echo "🚀 كنشعل البوت مرة وحدة..."
nohup npm start > bot.log 2>&1 &
echo $! > .bot.pid
sleep 5
tail -n 15 bot.log
echo "✅ البوت شاعل، PID:"
cat .bot.pid
