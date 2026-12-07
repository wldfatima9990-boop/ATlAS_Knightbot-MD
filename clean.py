import re, glob
for f in glob.glob("*.js") + glob.glob("commands/*.js"):
    t=open(f, encoding="utf-8", errors="ignore").read()
    # حيد بلوك القناة كامل
    t=re.sub(r'forwardedNewsletterMessageInfo\s*:\s*\{[^}]*\}', '', t)
    t=re.sub(r'newsletterJid\s*:\s*["\'][^"\']*["\']', '', t)
    t=re.sub(r'newsletterName\s*:\s*["\'][^"\']*["\']', '', t)
    t=re.sub(r'forwardingScore\s*:\s*\d+', 'forwardingScore: 0', t)
    t=re.sub(r'isForwarded\s*:\s*true', 'isForwarded: false', t)
    t=re.sub(r'channelInfo\s*:\s*\{[^}]*\}', '', t)
    t=re.sub(r'global\.channelLink.*', '', t)
    t=re.sub(r'const channelLink.*', '', t)
    t=re.sub(r'join our channel.*', '', t, flags=re.I)
    t=re.sub(r'Join our channel.*', '', t)
    t=re.sub(r'YT :.*', '', t)
    t=re.sub(r'wa\.me.*', '', t)
    open(f,"w",encoding="utf-8").write(t)
print("done")
