with open('main.js','r') as f: lines = f.readlines()

# 1. Remove IF lines inside switch (lines with .antion / .botstatus + if)
new = []
for l in lines:
    if "if (userMessage.startsWith('.antion'))" in l and "antionCommand" in l:
        continue
    if "if (userMessage.startsWith('.botstatus'))" in l and "botstatusCommand" in l:
        continue
    new.append(l)

# 2. Insert BEFORE switch(true)
out = []
done = False
for l in new:
    if not done and "switch (true)" in l:
        out.append("        if (userMessage.startsWith('.antion')) { await antionCommand(sock, chatId, message, userMessage.slice(7).trim()); return; }\n")
        out.append("        if (userMessage.startsWith('.botstatus')) { await botstatusCommand(sock, chatId, message, ''); return; }\n")
        done = True
    out.append(l)

with open('main.js','w') as f: f.writelines(out)
print("DONE - inserted before switch:", done)
