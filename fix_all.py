import subprocess, re, glob, os

files = ["main.js"] + glob.glob("commands/*.js") + glob.glob("*.js")

def check(f):
    r = subprocess.run(["node","--check",f], capture_output=True, text=True)
    return r.stderr

def fix_file(f):
    t = open(f, encoding='utf-8', errors='ignore').read()
    orig = t
    # 1. حيد أي * بوحدو فاللخر ديال السطر
    t = re.sub(r"['\"]🔥['\"]\s*\*\s*\n", "'ATLAS BOT'\n", t)
    t = re.sub(r"\*\s*\n(\s*commandExecuted)", r"\n\1", t)
    # 2. helpCommand ناقصة );
    t = re.sub(r"await helpCommand\(sock,\s*chatId,\s*message,\s*\n", "await helpCommand(sock, chatId, message);\n", t)
    # 3. if channel الزايدة
    t = re.sub(r"if \(buttonId === 'channel'\) \{ return; \}\s*\} else", "if (buttonId === 'channel') { return; } else", t)
    # 4. أي سطر كيسالي بـ , و موراه commandExecuted
    t = re.sub(r",\s*\n(\s*commandExecuted)", r";\n\1", t)
    # 5. أي , بوحدها قبل } 
    t = re.sub(r",\s*\n\s*\}", "\n}", t)
    if t != orig:
        open(f,'w',encoding='utf-8').write(t)
        return True
    return False

for _ in range(50):
    fixed_any = False
    for f in files:
        if not os.path.exists(f): continue
        if fix_file(f):
            fixed_any = True
        err = check(f)
        if not err:
            continue
        print(f"❌ {f}: {err.strip().splitlines()[0] if err.strip() else ''}")
        t = open(f, encoding='utf-8', errors='ignore').read()
        lines = t.splitlines()
        # طلع رقم السطر من الخطأ
        m = re.search(r":(\d+)", err)
        if not m: continue
        ln = int(m.group(1)) - 1
        if "Unexpected end of input" in err or "Missing" in err and "catch" in err:
            # زيد } ناقصة فاللخر
            # حسب { و }
            open_b = t.count("{") - t.count("}")
            if open_b > 0:
                t += "\n" + "}\n"*open_b
                open(f,'w',encoding='utf-8').write(t)
                fixed_any = True
                print(f"  -> زدت {open_b} ديال }} فـ {f}")
                continue
        if "Missing )" in err or "missing )" in err.lower():
            if 0 <= ln < len(lines):
                lines[ln] = lines[ln].rstrip() + ");"
                open(f,'w',encoding='utf-8').write("\n".join(lines)+"\n")
                fixed_any = True
                print(f"  -> زدت ); فـ السطر {ln+1}")
                continue
        if "Unexpected token" in err:
            if 0 <= ln < len(lines):
                # كومونتي السطر المخسر
                if not lines[ln].strip().startswith("//"):
                    lines[ln] = "// AUTO-FIX: " + lines[ln]
                    open(f,'w',encoding='utf-8').write("\n".join(lines)+"\n")
                    fixed_any = True
                    print(f"  -> كومونتيت السطر {ln+1}")
                    continue
    if not fixed_any:
        break

print("\n--- النتيجة النهائية ---")
for f in files:
    if os.path.exists(f):
        err = check(f)
        print(f"{'✅' if not err else '❌'} {f} {'سليم' if not err else err.strip().splitlines()[0]}")
