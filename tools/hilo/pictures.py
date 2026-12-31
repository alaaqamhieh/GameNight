# Gets a freely licensed Wikimedia Commons picture for each Higher or Lower item and saves a small 4:3 copy in img/hilo.
# Faces are kept in frame, tall pictures sit on a blurred copy of themselves, logos sit on white.
# Pictures already saved are kept; delete a file (or name another one in overrides.json) to get it again.
import io, json, os, re, subprocess, time, urllib.parse, urllib.request
import cv2, numpy as np
from PIL import Image, ImageFilter, ImageOps
OUT, W, H = 'img/hilo', 560, 420
UA = {'User-Agent': 'party-game-picture-builder/1.0'}
os.makedirs(OUT, exist_ok=True)
want = json.loads(subprocess.check_output(['node', 'tools/hilo/list.mjs']))
over = json.load(open('tools/hilo/overrides.json'))
cpath = f'{OUT}/credits.json'
credits = json.load(open(cpath)) if os.path.exists(cpath) else {}
credits = {k: v for k, v in credits.items() if k in want}
faces = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

def get(url):
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except Exception as e:
            err = e; time.sleep(3 * (i + 1))
    raise err
def api(host, **q): return json.loads(get(f'https://{host}/w/api.php?' + urllib.parse.urlencode({'format': 'json', 'formatversion': 2, **q})))
def lead(title):
    p = api('en.wikipedia.org', action='query', prop='pageimages', piprop='name', pilicense='free', redirects=1, titles=title)['query']['pages'][0]
    return p.get('pageimage')
def frame(im, face, logo):
    if logo:
        im = im.convert('RGBA'); im.thumbnail((W * 0.72, H * 0.6)); bg = Image.new('RGBA', (W, H), 'white')
        bg.alpha_composite(im, ((W - im.width) // 2, (H - im.height) // 2 - 20)); return bg.convert('RGB')
    im = im.convert('RGB'); w, h = im.size
    if face:
        f = faces.detectMultiScale(cv2.cvtColor(np.array(im), cv2.COLOR_RGB2GRAY), 1.08, 7, minSize=(w // 12, w // 12))
        cw, ch = (w, w * H / W) if w / h < W / H else (h * W / H, h)
        if len(f):
            x, y, s, _ = max(f, key=lambda b: b[2]); k = min(1, max(s * 3.4 / cw, .45)); cw, ch = cw * k, ch * k
            cx, cy = x + s / 2, y + s * .62
        else: cx, cy = w / 2, ch * .55
        l, t = min(max(cx - cw / 2, 0), w - cw), min(max(cy - ch * .45, 0), h - ch)
        return im.crop((int(l), int(t), int(l + cw), int(t + ch))).resize((W, H), Image.LANCZOS)
    if w / h < 1:
        bg = ImageOps.fit(im, (W, H)).filter(ImageFilter.GaussianBlur(22)).point(lambda v: v * .6)
        im = ImageOps.contain(im, (W, H)); bg.paste(im, ((W - im.width) // 2, (H - im.height) // 2)); return bg
    return ImageOps.fit(im, (W, H), Image.LANCZOS)

bad = []
for sl, it in want.items():
    path = f'{OUT}/{sl}.webp'; name = over.get(sl)
    if os.path.exists(path) and sl in credits and (not name or credits[sl][2] == name): continue
    try:
        name = name or lead(it['title'])
        if not name: bad.append(f'{sl}: no free picture'); continue
        info = api('commons.wikimedia.org', action='query', prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=960, titles='File:' + name)['query']['pages'][0]
        ii = info.get('imageinfo', [None])[0]
        if not ii: bad.append(f'{sl}: {name} is not on Commons'); continue
        m = ii['extmetadata']; txt = lambda k: re.sub(r'\s+', ' ', re.sub('<[^>]+>', '', m.get(k, {}).get('value', ''))).strip()
        im = Image.open(io.BytesIO(get(ii.get('thumburl') or ii['url']))); im = ImageOps.exif_transpose(im)
        logo = name.lower().endswith('.svg')
        frame(im, it['face'], logo).save(path, 'WEBP', quality=78, method=6)
        credits[sl] = [txt('Artist')[:60], txt('LicenseShortName')[:24], name]
        time.sleep(.3)
    except Exception as e: bad.append(f'{sl}: {e}')
json.dump(credits, open(cpath, 'w'), ensure_ascii=False, indent=0, sort_keys=True)
open('js/hilo-pics.js', 'w').write('// Made by tools/hilo/pictures.py: pictures we have, with photographer and licence (all from Wikimedia Commons)\nexport const PICS = ' + json.dumps({k: ' / '.join(x for x in v[:2] if x) for k, v in sorted(credits.items())}, ensure_ascii=False, indent=0) + ';\n')
open('tools/hilo/report.txt', 'w').write(f'{len(credits)} of {len(want)} pictures\n' + '\n'.join(bad) + '\n')
print(len(credits), 'of', len(want)); print('\n'.join(bad))
