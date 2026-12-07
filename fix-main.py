with open('main.js','r') as f: lines = f.readlines()
for i,l in enumerate(lines):
    if "require('./commands/anticall')" in l and "antion" not in "".join(lines):
        lines.insert(i+1, "const { antionCommand } = require('./commands/antion');\n")
        lines.insert(i+2, "const { botstatusCommand } = require('./commands/botstatus');\n")
        break
for i,l in enumerate(lines):
    if "startsWith('.anticall')" in l:
        for j in range(i, min(i+20, len(lines))):
            if "break;" in lines[j]:
                new_case = "                case userMessage.startsWith('.antion'):\n                    await antionCommand(sock, chatId, message, userMessage.slice(7).trim());\n                    break;\n                case userMessage.startsWith('.botstatus'):\n                    await botstatusCommand(sock, chatId, message, '');\n                    break;\n"
                lines.insert(j+1, new_case)
                break
        break
with open('main.js','w') as f: f.writelines(lines)
print("DONE")
