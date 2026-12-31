"""Record one line in several voices, so a narrator can be picked by ear."""
import sys, os, subprocess, traceback
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); OUT = os.path.join(ROOT, 'audio', 'samples'); os.makedirs(OUT, exist_ok=True)
# the model runs in float32 here (faster on these machines), so its reference clips have to as well
q = '/tmp/ming/modeling_bailingmm.py'; t = open(q).read(); open(q, 'w').write(t.replace('prompt_waveform.to(device=self.device, dtype=torch.bfloat16)', 'prompt_waveform.to(device=self.device, dtype=torch.float32)'))
sys.path.insert(0, '/tmp/ming'); os.chdir('/tmp/ming')
import torch; torch.set_num_threads(os.cpu_count() or 4)
from ming_tts import MingTTS
tts = MingTTS('/tmp/ming-model', device='cpu', text_normalization=False)
tts.model = tts.model.float()
LINE = 'Tonight, trust no one. One of you will fall first.'
LINE2 = 'Contenders, a rope will drag you to the pit. Tap fast to stay out.'
V = {
 'george': dict(task='IP', controls={'ip': 'UK_George'}),
 'charlotte': dict(task='IP', controls={'ip': 'UK_Charlotte'}),
 'emma': dict(task='IP', controls={'ip': 'US_Emma'}),
 'deep': dict(task='VOICE_DESIGN', controls={'style': 'A deep, gravelly older man, like a movie trailer narrator. Slow, dark and menacing, with long dramatic pauses.'}),
 'host': dict(task='VOICE_DESIGN', controls={'style': 'A loud, high-energy male game show host in his thirties. Excited, bright and fast, as if in front of a cheering crowd.'}),
 'villain': dict(task='VOICE_DESIGN', controls={'style': 'A cold, elegant woman running a deadly game. Calm, low and mysterious, almost whispering, with a cruel smile.'}),
}
def rec(name, **k):
    wav = f'/tmp/{name}.wav'
    try:
        tts.synthesize(language_id='English', output_path=wav, **k)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ac', '1', '-ar', '44100', '-b:a', '96k', f'{OUT}/{name}.mp3'], check=True)
        print('ok', name, flush=True); return wav
    except Exception: traceback.print_exc()
for n in ('deep', 'villain', 'host'):
    w = f'/tmp/{n}.wav'; subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{OUT}/{n}.mp3', w], check=True)
    for j, l in enumerate((LINE2, 'We have our captains!', 'Grand Prix. Stay on the road. The grass slows you down. First to finish wins.')): rec(f'{n}-{j+2}', task='TTS', text=l, prompt_wav_path=w, prompt_text=LINE, use_spk_emb=True)
