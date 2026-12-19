"""Record the narrator's lines with Ming-3.0-tts (MIT licence, inclusionAI) on a CPU.

Runs in GitHub Actions (.github/workflows/voice.yml). Reads tools/voice/lines.json (made by collect.mjs),
writes one mp3 per line and audio/voice/index.json, which tells the app which lines are recorded.
Lines already recorded with the same voice are skipped, so a run that stops early can pick up where it left off.
"""
import argparse, json, os, subprocess, sys, tempfile, time, traceback

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LINES = os.path.join(ROOT, 'tools', 'voice', 'lines.json')
INDEX = os.path.join(ROOT, 'audio', 'voice', 'index.json')
LOG = os.path.join(ROOT, 'tools', 'voice', 'last-run.log')
# lines to record first, so a short run already gives something to listen to
FIRST = ['Hello! I will be your narrator tonight.', 'Welcome to Midnight Conquest', 'Welcome to Mafia', 'Welcome to game night']

log_lines = []
def log(*a):
    s = ' '.join(str(x) for x in a)
    print(s, flush=True); log_lines.append(s)
    with open(LOG, 'w') as f: f.write('\n'.join(log_lines) + '\n')


def save(msg):
    """Commit what is recorded so far and push it, so clips show up on the branch while the run goes on."""
    if not os.environ.get('GITHUB_ACTIONS'): return
    try:
        g = lambda *a: subprocess.run(['git', '-C', ROOT, *a], check=False, capture_output=True, text=True)
        g('config', 'user.name', 'github-actions[bot]'); g('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com')
        g('add', 'audio', 'tools/voice/last-run.log')
        if g('commit', '-m', msg + ' [skip ci]').returncode != 0: return
        ref = os.environ.get('GITHUB_REF_NAME', '')
        for _ in range(3):
            g('pull', '--rebase', 'origin', ref)
            if g('push', 'origin', 'HEAD:' + ref).returncode == 0: return
            time.sleep(5)
    except Exception as e:
        log('save failed', repr(e)[:200])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ming', required=True, help='folder of the Ming-3.0-tts code')
    ap.add_argument('--model', required=True, help='folder of the Ming-3.0-tts-0.5b weights')
    ap.add_argument('--voice', default='US_Emma')
    ap.add_argument('--budget', type=float, default=300, help='minutes to spend before stopping')
    ap.add_argument('--limit', type=int, default=0, help='record at most this many lines (0 = all)')
    a = ap.parse_args()
    t_start = time.time()

    lines = json.load(open(LINES))
    lines.sort(key=lambda x: (not any(x['text'].startswith(p) for p in FIRST), 0))
    index = {'engine': 'Ming-3.0-tts-0.5b', 'voice': a.voice, 'lines': {}}
    if os.path.exists(INDEX):
        old = json.load(open(INDEX))
        if old.get('voice') == a.voice and old.get('engine') == index['engine']:
            index['lines'] = {t: f for t, f in old.get('lines', {}).items() if os.path.exists(os.path.join(ROOT, f))}
    todo = [x for x in lines if index['lines'].get(x['text']) != x['file']]
    if a.limit: todo = todo[:a.limit]
    log(f'{len(lines)} lines, {len(todo)} to record, voice {a.voice}')
    if not todo: return

    save('Narrator recording started')
    sys.path.insert(0, a.ming); os.chdir(a.ming)
    import torch
    torch.set_num_threads(os.cpu_count() or 4)
    from ming_tts import MingTTS
    t0 = time.time()
    tts = MingTTS(a.model, device='cpu', text_normalization=False)
    dtype = 'bfloat16'
    try:  # float32 is usually much faster than bfloat16 on CPUs without bf16 units
        tts.model = tts.model.float(); dtype = 'float32'
        tts.synthesize(task='IP', text='Ready.', controls={'ip': a.voice}, use_zero_spk_emb=True)
    except Exception as e:
        log('float32 failed, staying in bfloat16:', repr(e)[:300])
        tts = MingTTS(a.model, device='cpu', text_normalization=False); dtype = 'bfloat16'
    log(f'model ready in {time.time() - t0:.0f}s ({dtype}, {torch.get_num_threads()} threads)')

    done, last_save = 0, time.time()
    for x in todo:
        if (time.time() - t_start) / 60 > a.budget:
            log('time budget used up, stopping here'); break
        out = os.path.join(ROOT, x['file'])
        os.makedirs(os.path.dirname(out), exist_ok=True)
        t1 = time.time()
        try:
            with tempfile.TemporaryDirectory() as d:
                wav = os.path.join(d, 'a.wav')
                tts.synthesize(task='IP', text=x['text'], language_id='English', controls={'ip': a.voice}, use_zero_spk_emb=True, output_path=wav)
                # mono mp3, evened out in loudness, a short fade so clips never click
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.02', '-ac', '1', '-ar', '24000', '-b:a', '64k', out], check=True)
            index['lines'][x['text']] = x['file']; done += 1
            log(f'ok {time.time() - t1:5.1f}s  {x["file"]}  {x["text"][:70]}')
        except Exception:
            log('FAILED', x['text'][:70]); log(traceback.format_exc()[-1500:])
        os.makedirs(os.path.dirname(INDEX), exist_ok=True)
        json.dump(index, open(INDEX, 'w'), indent=1, ensure_ascii=False)
        if done in (1, 4) or time.time() - last_save > 600:
            save(f'Record narrator lines with Ming-3.0-tts ({len(index["lines"])} so far)'); last_save = time.time()
    log(f'recorded {done} of {len(todo)} in {(time.time() - t_start) / 60:.1f} min')


if __name__ == '__main__':
    main()
