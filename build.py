#!/usr/bin/env python3
"""src/ の部品を1つの index.html にまとめる。使い方: python3 build.py
書体(src/DotGothic16.woff2)は使う文字だけを抜き出したもの。文字を増やしたときは
  pip install fonttools brotli
  python3 build.py --font DotGothic16-Regular.ttf
で作り直す。"""
import base64, pathlib, subprocess, sys
root = pathlib.Path(__file__).parent; src = root / 'src'
r = lambda n: (src / n).read_text(encoding='utf-8')
js = '\n'.join(r(n) for n in ('tracks.js', 'heights.js', 'places.js', 'town.js', 'core.js', 'game.js', 'wheels.js', 'prac.js', 'watch.js', 'cockpit.js', 'tunnel.js', 'flags.js', 'pit.js', 'podium.js', 'ui.js', 'nav.js', 'rumble.js'))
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
icon = (root / 'favicon.svg').read_bytes()
html = html.replace('<!--ICON-->', '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,' + base64.b64encode(icon).decode() + '">')
URL = 'https://kwaka1208.github.io/fc91/'  # 公開先。変えたら design/og.svg のURLも直す
DESC = 'エンジンも、ギア比も、タイヤも、組み合わせは自由。1991年の全16戦を走る、ブラウザで遊べるトップビュー・レースゲーム。'
ogp = f'''<meta name="description" content="{DESC}">
<link rel="canonical" href="{URL}">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ガレージGP '91">
<meta property="og:title" content="ガレージGP '91">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="{URL}">
<meta property="og:locale" content="ja_JP">
<meta property="og:image" content="{URL}og.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="真上から見たコースを走る4台のフォーミュラカーと、ゲーム名「ガレージGP '91」">
<meta name="twitter:card" content="summary_large_image">'''
csp = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">'
out = root / 'index.html'
if '--no-csp' in sys.argv: out = pathlib.Path(sys.argv[sys.argv.index('--no-csp') + 1])
else: html = html.replace('<!--CSP-->', csp).replace('<!--OGP-->', ogp)
out.write_text(html, encoding='utf-8'); print(out, len(html) // 1024, 'KB')
