"""Builds index.html from the pristine prototype bundle + src/body.html (markup) + src/component.js (logic). Re-run after editing src/."""
import re, json, os
here = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(os.path.join(here, p), encoding="utf8").read()
bundle = rd("src/04.orig.html")
m = re.search(r'(<script[^>]*type="__bundler/template"[^>]*>)(.*?)(</script>)', bundle, re.S)
tpl = json.loads(m.group(2))
i, j = tpl.index("<div style=\"width: 390px"), tpl.index("</x-dc>")
tpl = tpl[:i] + rd("src/body.html") + tpl[j:]                                   # markup
s0 = tpl.index("const USERS"); s1 = tpl.rindex("</script>")
tpl = tpl[:s0] + rd("src/component.js") + "\n" + tpl[s1:]                       # logic
enc = json.dumps(tpl, ensure_ascii=False).replace("</", "<\\u002F")
out = bundle[:m.start(2)] + enc + bundle[m.end(2):]
tg = ('<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">\n  '
      '<script src="https://telegram.org/js/telegram-web-app.js"></script>\n  '
      '<script>window.addEventListener("load",function(){try{var w=window.Telegram.WebApp;w.ready();w.expand();}catch(e){}});</script>\n')
out = out.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  ' + tg, 1)
open(os.path.join(here, "index.html"), "w", encoding="utf8").write(out)
print("index.html", len(out))
