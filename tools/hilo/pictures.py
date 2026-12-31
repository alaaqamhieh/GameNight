# Gets a freely licensed Wikimedia Commons picture for each Higher or Lower item and saves a small 4:3 copy in img/hilo.
# Faces are kept in frame, tall pictures sit on a blurred copy of themselves, logos sit on white.
# Pictures already saved are kept; delete a file (or name another one in overrides.json) to get it again.
import html, io, json, os, re, subprocess, time, urllib.error, urllib.parse, urllib.request
import cv2, numpy as np
from PIL import Image, ImageFilter, ImageOps
TOP = {'kadim-al-sahir'}  # the face finder picks the wrong spot here, so keep the top of the photo
OUT, W, H = 'img/hilo', 560, 420
UA = {'User-Agent': 'party-game-picture-builder/1.0'}
os.makedirs(OUT, exist_ok=True)
want = json.loads(subprocess.check_output(['node', 'tools/hilo/list.mjs']))
over = json.load(open('tools/hilo/overrides.json'))
cpath = f'{OUT}/credits.json'
credits = json.load(open(cpath)) if os.path.exists(cpath) else {}
credits = {k: v for k, v in credits.items() if k in want}
faces = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

def get(url):  # Wikimedia limits how fast shared machines may ask, so go slowly and wait as long as it says
    for i in range(6):
        time.sleep(1)
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except urllib.error.HTTPError as e:
            err = e
            if e.code not in (429, 503): raise
            w = min(90, int(e.headers.get('Retry-After') or 0) or 20 * (i + 1)); print('asked to wait', w, url.split('?')[0][:60], flush=True); time.sleep(w)
    raise err
def api(host, **q): return json.loads(get(f'https://{host}/w/api.php?' + urllib.parse.urlencode({'format': 'json', 'formatversion': 2, **q})))
def frame(im, face, logo, top=False):
    if logo:
        im = im.convert('RGBA'); im.thumbnail((W * 0.72, H * 0.6)); bg = Image.new('RGBA', (W, H), 'white')
        bg.alpha_composite(im, ((W - im.width) // 2, (H - im.height) // 2 - 20)); return bg.convert('RGB')
    im = im.convert('RGB'); w, h = im.size
    if face:
        f = faces.detectMultiScale(cv2.cvtColor(np.array(im), cv2.COLOR_RGB2GRAY), 1.08, 7, minSize=(w // 12, w // 12))
        cw, ch = (w, w * H / W) if w / h < W / H else (h * W / H, h)
        if top: cx, cy = w / 2, ch * .45
        elif len(f):
            x, y, s, _ = max(f, key=lambda b: b[2]); k = min(1, max(s * 3.4 / cw, .45)); cw, ch = cw * k, ch * k
            cx, cy = x + s / 2, y + s * .62
        else: cx, cy = w / 2, ch * .55
        l, t = min(max(cx - cw / 2, 0), w - cw), min(max(cy - ch * .45, 0), h - ch)
        return im.crop((int(l), int(t), int(l + cw), int(t + ch))).resize((W, H), Image.LANCZOS)
    if w / h < 1:
        bg = ImageOps.fit(im, (W, H)).filter(ImageFilter.GaussianBlur(22)).point(lambda v: v * .6)
        im = ImageOps.contain(im, (W, H)); bg.paste(im, ((W - im.width) // 2, (H - im.height) // 2)); return bg
    return ImageOps.fit(im, (W, H), Image.LANCZOS)

def chunks(l, n=40): return [l[i:i + n] for i in range(0, len(l), n)]
bad, todo, START = [], [], time.time()
for sl, it in want.items():
    if not (os.path.exists(f'{OUT}/{sl}.webp') and sl in credits and (sl not in over or credits[sl][2] == over[sl])): todo.append(sl)
names = {sl: over[sl] for sl in todo if sl in over}
for part in chunks([sl for sl in todo if sl not in over]):
    q = api('en.wikipedia.org', action='query', prop='pageimages', piprop='name', pilicense='free', pilimit=50, redirects=1, titles='|'.join(want[sl]['title'] for sl in part))['query']
    to = {x['from']: x['to'] for k in ('normalized', 'redirects') for x in q.get(k, [])}
    img = {p['title']: p.get('pageimage') for p in q['pages']}
    for sl in part:
        t = want[sl]['title']
        for _ in range(3): t = to.get(t, t)
        if img.get(t): names[sl] = img[t]
        else: bad.append(f'{sl}: no free picture')
info = {}
for part in chunks(sorted({n.replace('_', ' ') for n in names.values()})):
    q = api('commons.wikimedia.org', action='query', prop='imageinfo', iiprop='url|extmetadata', iiextmetadatafilter='Artist|LicenseShortName', iiurlwidth=960, titles='|'.join('File:' + n for n in part))['query']
    for p in q['pages']:
        if p.get('imageinfo'): info[p['title'][5:]] = p['imageinfo'][0]
print(len(names), 'found,', len(info), 'on Commons', flush=True)
for sl, name in names.items():
    if time.time() - START > 840: bad.append(f'{sl}: out of time'); continue
    ii = info.get(name.replace('_', ' '))
    if not ii: bad.append(f'{sl}: {name} is not on Commons'); continue
    try:
        m = ii['extmetadata']; txt = lambda k: re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', m.get(k, {}).get('value', '')))).strip()
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(get(ii.get('thumburl') or ii['url']))))
        frame(im, want[sl]['face'], 'logo' in name.lower() or name.lower().endswith('.svg'), sl in TOP).save(f'{OUT}/{sl}.webp', 'WEBP', quality=78, method=6)
        credits[sl] = [txt('Artist')[:60], txt('LicenseShortName')[:24], name]; print(sl, round(time.time() - START), flush=True)
    except Exception as e: bad.append(f'{sl}: {e}'); print('BAD', sl, e, flush=True)
json.dump(credits, open(cpath, 'w'), ensure_ascii=False, indent=0, sort_keys=True)
open('js/hilo-pics.js', 'w').write('// Made by tools/hilo/pictures.py: pictures we have, with photographer and licence (all from Wikimedia Commons)\nexport const PICS = ' + json.dumps({k: ' / '.join(x for x in v[:2] if x) for k, v in sorted(credits.items())}, ensure_ascii=False, indent=0) + ';\n')
open('tools/hilo/report.txt', 'w').write(f'{len(credits)} of {len(want)} pictures\n' + '\n'.join(bad) + '\n')
print(len(credits), 'of', len(want)); print('\n'.join(bad))
