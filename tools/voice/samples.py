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
LINE = 'Welcome, my dears! Tonight, trust no one. One of you will fall first. Yalla, let us begin!'
A = 'An elderly Arab man in his sixties with a slightly raspy voice, speaking English with a light Levantine Arabic accent and gently rolled r\'s. '
V = {
 'abu-ghost': A + 'Low, dark and dramatic, telling a scary story by candlelight, slowly, building suspense.',
 'abu-boss': A + 'Low, gravelly and threatening, like an old crime boss who never raises his voice.',
 'abu-king': A + 'Booming, grand and dramatic, like a king announcing a battle to his whole army.',
 'abu-uncle': A + 'Dry, sarcastic and grumpy, unimpressed by everybody in the room, with dramatic sighs.',
}
name = sys.argv[1]; wav = f'/tmp/{name}.wav'
tts.synthesize(language_id='English', output_path=wav, task='VOICE_DESIGN', use_zero_spk_emb=True, text=LINE, controls={'style': V[name]})
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ac', '1', '-ar', '44100', '-b:a', '96k', f'{OUT}/{name}.mp3'], check=True)
