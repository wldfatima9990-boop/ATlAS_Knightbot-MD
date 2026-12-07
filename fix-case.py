with open('main.js','r') as f: code = f.read()

# 1. Remove the bad case block we added
bad = """                case userMessage.startsWith('.antion'):
                    await antionCommand(sock, chatId, message, userMessage.slice(7).trim());
                    break;
                case userMessage.startsWith('.botstatus'):
                    await botstatusCommand(sock, chatId, message, '');
                    break;
"""
if bad in code:
    code = code.replace(bad, "")
    print("Removed bad case")
else:
    # fallback: remove lines containing those cases
    lines = code.splitlines(True)
    new = []
    skip = 0
    for i,l in enumerate(lines):
        if "startsWith('.antion')" in l and "case" in l:
            skip = 3  # case + await + break
            continue
        if "startsWith('.botstatus')" in l and "case" in l:
            skip = 3
            continue
        if skip > 0:
            skip -= 1
            continue
        new.append(l)
    code = "".join(new)
    print("Removed bad case fallback")

# 2. Add IF handling before the anticall case - this works with if/switch both
if "if (userMessage.startsWith('.antion'))" not in code:
    # find anticall case line and insert before it
    target = "case userMessage.startsWith('.anticall')"
    if target in code:
        insert = """                if (userMessage.startsWith('.antion')) { await antionCommand(sock, chatId, message, userMessage.slice(7).trim()); return; }
                if (userMessage.startsWith('.botstatus')) { await botstatusCommand(sock, chatId, message, ''); return; }
"""
        code = code.replace(target, insert + target)
        print("Added IF handling")

with open('main.js','w') as f: f.write(code)
print("DONE FIX")
