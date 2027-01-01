"""Record the narrator's lines in Abu Shanab's ElevenLabs voice (dramatic style). Needs ELEVENLABS_API_KEY."""
import os, json, hashlib, time, subprocess, sys, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); DIR = 'audio/voice-abu'
KEY = os.environ.get('ELEVENLABS_API_KEY', '').strip()
CFG = json.load(open(os.path.join(ROOT, 'tools/voice/eleven.json')))
os.makedirs(os.path.join(ROOT, DIR), exist_ok=True)
NOTE = CFG.get('note', '').strip()
rows = [r for r in json.load(open(os.path.join(ROOT, 'tools/voice/abu-lines.json'))) if r['group'] in CFG['groups']]
for r in rows: r['note'] = '' if r['group'] == '5spell' or not NOTE else NOTE + ' '  # spelling words stay plain, so they are clear
done, stop = {}, []
# "say" in eleven.json: words he should read from another spelling, so he says them right (khalto with a light t)
def spoken(t):
    for a, b in CFG.get('say', {}).items(): t = t.replace(a, b)
    return t
def name(r): return f"{DIR}/{hashlib.sha1((r['note'] + spoken(r['text'])).encode()).hexdigest()[:12]}.mp3"
def rec(r):
    f = name(r); full = os.path.join(ROOT, f)
    if os.path.exists(full): done[r['text']] = f; return
    body = json.dumps({'text': r['note'] + spoken(r['text']), 'model_id': CFG['model']}).encode()
    for tr in range(6):
        if stop: return
        try:
            q = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{CFG['voice']}?output_format=mp3_44100_128", body, {'xi-api-key': KEY, 'Content-Type': 'application/json'})
            raw = urllib.request.urlopen(q, timeout=120).read(); tmp = full + '.tmp.mp3'; open(tmp, 'wb').write(raw)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ac', '1', '-ar', '44100', '-b:a', '80k', full], check=True); os.remove(tmp)
            done[r['text']] = f; return
        except urllib.error.HTTPError as e:
            msg = e.read().decode('utf8', 'replace')[:300]; print(e.code, msg, flush=True)
            if e.code in (400, 401, 402, 403, 404, 422): stop.append(msg); return
        except Exception as e: print('retry', type(e).__name__, flush=True)
        time.sleep(2 * (tr + 1))
if not KEY: sys.exit('no ELEVENLABS_API_KEY secret')
with ThreadPoolExecutor(CFG.get('parallel', 4)) as ex: list(ex.map(rec, rows))
print(len(done), 'of', len(rows), 'recorded')
# "jokes": true re-voices Abu Shanab's existing clips with the new speaker, keeping the timing and the acting
JD = DIR + '/abu'; jokes = []
def joke(n):
    full = os.path.join(ROOT, JD, n)
    if os.path.exists(full): jokes.append(n); return
    b = 'x' + hashlib.sha1(n.encode()).hexdigest(); raw = open(os.path.join(ROOT, 'audio/abu', n), 'rb').read()
    body = (f'--{b}\r\nContent-Disposition: form-data; name="model_id"\r\n\r\n{CFG["joke_model"]}\r\n--{b}\r\nContent-Disposition: form-data; name="audio"; filename="a.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n').encode() + raw + f'\r\n--{b}--\r\n'.encode()
    for tr in range(5):
        try:
            q = urllib.request.Request(f"https://api.elevenlabs.io/v1/speech-to-speech/{CFG['voice']}?output_format=mp3_44100_128", body, {'xi-api-key': KEY, 'Content-Type': f'multipart/form-data; boundary={b}'})
            out = urllib.request.urlopen(q, timeout=120).read(); tmp = full + '.tmp.mp3'; open(tmp, 'wb').write(out)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ac', '1', '-ar', '44100', '-b:a', '80k', full], check=True); os.remove(tmp); jokes.append(n); return
        except urllib.error.HTTPError as e:
            print('joke', e.code, e.read().decode('utf8', 'replace')[:300], flush=True)
            if e.code != 429 and e.code < 500: return
        except Exception as e: print('retry', type(e).__name__, flush=True)
        time.sleep(2 * (tr + 1))
# His jokes (js/abu.js): tools/voice/jokes.json maps each clip to its words; a clip that is missing from audio/abu is recorded.
def heard(f):  # what a fresh transcription hears in the clip, so the log shows a misread line
    b = 'x' + hashlib.sha1(f.encode()).hexdigest()
    body = f'--{b}\r\nContent-Disposition: form-data; name="model_id"\r\n\r\nscribe_v1\r\n--{b}\r\nContent-Disposition: form-data; name="file"; filename="a.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode() + open(f, 'rb').read() + f'\r\n--{b}--\r\n'.encode()
    try: return json.load(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/speech-to-text', body, {'xi-api-key': KEY, 'Content-Type': f'multipart/form-data; boundary={b}'}), timeout=120))['text']
    except Exception as e: return f'(no transcript: {e})'
for n, text in json.load(open(os.path.join(ROOT, 'tools/voice/jokes.json'))).items():
    full = os.path.join(ROOT, 'audio/abu', n + '.mp3')
    if os.path.exists(full) or stop: continue
    r = {'text': text, 'note': NOTE + ' ' if NOTE else ''}; rec(r); f = done.pop(text, None)
    if f: os.replace(os.path.join(ROOT, f), full); print('joke', n, '|', heard(full), flush=True)
    else: print('joke', n, 'NOT recorded', flush=True)
for r in rows:  # the log shows how the respelled words come out
    if r['text'] in done and spoken(r['text']) != r['text']: print('said', done[r['text']], '|', r['text'], '|', heard(os.path.join(ROOT, done[r['text']])), flush=True)
if CFG.get('jokes'):
    os.makedirs(os.path.join(ROOT, JD), exist_ok=True); names = sorted(n for n in os.listdir(os.path.join(ROOT, 'audio/abu')) if n.endswith('.mp3'))
    with ThreadPoolExecutor(3) as ex: list(ex.map(joke, names))
    print(len(jokes), 'of', len(names), 'jokes')
    if len(jokes) < len(names): jokes = []  # all or nothing, so he never switches voice halfway
if done: json.dump({'voice': CFG.get('name', 'Abu Shanab'), 'id': 'abu', 'jokes': JD if jokes else '', 'lines': {r['text']: done[r['text']] for r in rows if r['text'] in done}}, open(os.path.join(ROOT, 'audio/voice/picked.json'), 'w'), ensure_ascii=False, indent=1)
