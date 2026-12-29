#!/usr/bin/env python3
"""src/ の部品を1つの index.html にまとめる。使い方: python3 build.py
書体(src/DotGothic16.woff2)は使う文字だけを抜き出したもの。文字を増やしたときは
  pip install fonttools brotli
  python3 build.py --font DotGothic16-Regular.ttf
で作り直す。"""
import base64, pathlib, subprocess, sys
root = pathlib.Path(__file__).parent; src = root / 'src'
r = lambda n: (src / n).read_text(encoding='utf-8')
js = '\n'.join(r(n) for n in ('tracks.js', 'core.js', 'game.js', 'ui.js'))
html = r('index.src.html')
if '--font' in sys.argv:
    kana = ''.join(map(chr, [*range(0x20, 0x7f), *range(0x3000, 0x3100), *range(0xff01, 0xff5f)]))
    (src / 'chars.tmp').write_text(''.join(sorted(set(js + html + kana))), encoding='utf-8')
    subprocess.run([sys.executable, '-m', 'fontTools.subset', sys.argv[sys.argv.index('--font') + 1],
                    f'--text-file={src/"chars.tmp"}', '--flavor=woff2', f'--output-file={src/"DotGothic16.woff2"}'], check=True)
    (src / 'chars.tmp').unlink()
font = base64.b64encode((src / 'DotGothic16.woff2').read_bytes()).decode()
html = (html.replace('/*FONT*/', "@font-face{font-family:DotGothic16;src:url(data:font/woff2;base64," + font + ") format('woff2')}")
            .replace('/*CSS*/', r('style.css')).replace('/*JS*/', js))
csp = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">'
out = root / 'index.html'
if '--no-csp' in sys.argv: out = pathlib.Path(sys.argv[sys.argv.index('--no-csp') + 1])
else: html = html.replace('<!--CSP-->', csp)
out.write_text(html, encoding='utf-8'); print(out, len(html) // 1024, 'KB')
