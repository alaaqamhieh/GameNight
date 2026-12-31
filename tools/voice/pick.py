"""Record every narrator line again in a picked voice, split over several machines (see .github/workflows/voice-pick.yml).

  pick.py --shard 0 --of 12 --voice voice.json --out OUT   records its share of tools/voice/lines.json into OUT
  pick.py --merge DIR --voice voice.json                   copies the clips in and writes audio/voice/picked.json

voice.json: {"id": "george", "task": "IP", "controls": {"ip": "UK_George"}}
or, for a made-up voice: {"id": "villain", "ref": "audio/samples/villain.wav", "ref_text": "..."}
"""
import argparse, glob, json, os, shutil, subprocess, sys, time, traceback
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ap = argparse.ArgumentParser()
ap.add_argument('--shard', type=int, default=0); ap.add_argument('--of', type=int, default=1)
ap.add_argument('--voice', default=os.path.join(ROOT, 'tools', 'voice', 'voice.json'))
ap.add_argument('--out', default='/tmp/out'); ap.add_argument('--merge')
a = ap.parse_args(); a.out = os.path.abspath(a.out)
v = json.load(open(a.voice)); lines = json.load(open(os.path.join(ROOT, 'tools', 'voice', 'lines.json')))
if a.merge:
    dst = os.path.join(ROOT, 'audio', 'voice-' + v['id']); os.makedirs(dst, exist_ok=True)
    for f in glob.glob(os.path.join(a.merge, '**', '*.mp3'), recursive=True): shutil.copy(f, dst)
    got = {x['text']: f"audio/voice-{v['id']}/{os.path.basename(x['file'])}" for x in lines if os.path.exists(os.path.join(dst, os.path.basename(x['file'])))}
    json.dump({'voice': v['id'], 'lines': got}, open(os.path.join(ROOT, 'audio', 'voice', 'picked.json'), 'w'), indent=1, ensure_ascii=False)
    print(len(got), 'of', len(lines), 'lines'); sys.exit()
os.makedirs(a.out, exist_ok=True)
# the model runs in float32 here (faster on these machines), so its reference clips have to as well
q = '/tmp/ming/modeling_bailingmm.py'; t = open(q).read(); open(q, 'w').write(t.replace('prompt_waveform.to(device=self.device, dtype=torch.bfloat16)', 'prompt_waveform.to(device=self.device, dtype=torch.float32)'))
sys.path.insert(0, '/tmp/ming'); os.chdir('/tmp/ming')
import torch; torch.set_num_threads(os.cpu_count() or 4)
from ming_tts import MingTTS
tts = MingTTS('/tmp/ming-model', device='cpu', text_normalization=False); tts.model = tts.model.float()
kw = dict(task='TTS', prompt_wav_path=os.path.join(ROOT, v['ref']), prompt_text=v['ref_text'], use_spk_emb=True) if v.get('ref') else dict(task=v['task'], controls=v['controls'], use_zero_spk_emb=True)
for x in lines[::-1][a.shard::a.of]:  # newest lines first
    out = os.path.join(a.out, os.path.basename(x['file'])); t = time.time()
    try:
        tts.synthesize(text=x['text'], language_id='English', output_path='/tmp/a.wav', **kw)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/a.wav', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.02', '-ac', '1', '-ar', '24000', '-b:a', '64k', out], check=True)
        print(f'ok {time.time()-t:.1f}s', x['text'][:70], flush=True)
    except Exception: print('FAILED', x['text'][:70]); traceback.print_exc()
