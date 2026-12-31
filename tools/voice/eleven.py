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
def name(r): return f"{DIR}/{hashlib.sha1((r['note'] + r['text']).encode()).hexdigest()[:12]}.mp3"
def rec(r):
    f = name(r); full = os.path.join(ROOT, f)
    if os.path.exists(full): done[r['text']] = f; return
    body = json.dumps({'text': r['note'] + r['text'], 'model_id': CFG['model']}).encode()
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
if done: json.dump({'voice': 'Abu Shanab', 'id': 'abu', 'lines': {r['text']: done[r['text']] for r in rows if r['text'] in done}}, open(os.path.join(ROOT, 'audio/voice/picked.json'), 'w'), ensure_ascii=False, indent=1)
