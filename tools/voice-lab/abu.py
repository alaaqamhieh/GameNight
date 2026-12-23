"""Voice tests for Abu Shanab, the storyteller host: English with a light Arabic accent.

Step 'ming': Ming-3.0-tts (MIT) designs a voice from a written description, no real person's voice used.
Step 'chatterbox': Chatterbox multilingual (MIT, Resemble AI) first says an Arabic line in that designed voice,
then uses the Arabic clip as its reference for English lines, which carries some of the Arabic accent over.
Clips go to audio/lab/abu/ on this branch only; nothing here is used by the live game.
"""
import argparse, os, subprocess, sys, tempfile, time, traceback

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'audio', 'lab', 'abu')
LOG = os.path.join(OUT, 'log.txt')
LINES = [
    "Gather round! Tonight's tale has heroes, villains, and one cousin who never reads the question.",
    "And the answer... was... wait for it...",
    "Wallah! The legend grows!",
    "And lo, the hero chose... poorly.",
]
STYLES = {
    'design-a': "An elderly Arab man in his sixties, a warm, slightly raspy voice, speaking English with a light Levantine Arabic accent and gently rolled r's. A playful, theatrical storyteller with dramatic pauses.",
    'design-b': "A cheeky Arab grandfather telling a story to his family, deep and warm voice, a noticeable Arabic accent in his English, sassy and amused, as if holding back a laugh.",
}
ARABIC = "يا جماعة، تعالوا اسمعوا الحكاية. الليلة في عندنا أبطال، وفي عندنا ناس ما بتقرأ السؤال."

def log(*a):
    s = ' '.join(str(x) for x in a); print(s, flush=True)
    os.makedirs(OUT, exist_ok=True)
    with open(LOG, 'a') as f: f.write(s + '\n')

def ffmpeg():
    try:
        import imageio_ffmpeg; return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception: return 'ffmpeg'

def mp3(wav, out):
    subprocess.run([ffmpeg(), '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.02',
                    '-ac', '1', '-ar', '24000', '-b:a', '96k', out], check=True)

def ming(a):
    sys.path.insert(0, a.ming); os.chdir(a.ming)
    import torch; torch.set_num_threads(os.cpu_count() or 4)
    from ming_tts import MingTTS
    tts = MingTTS(a.model, device='cpu', text_normalization=False)
    try: tts.model = tts.model.float()
    except Exception as e: log('float32 failed', repr(e)[:200])
    os.makedirs(OUT, exist_ok=True)
    for name, style in STYLES.items():
        for i, text in enumerate(LINES, 1):
            t = time.time()
            try:
                wav = os.path.join(OUT, f'{name}-{i}.wav')
                tts.synthesize(task='VOICE_DESIGN', text=text, language_id='English', controls={'style': style},
                               use_zero_spk_emb=True, output_path=wav)
                mp3(wav, wav[:-4] + '.mp3')
                log(f'ming ok {time.time()-t:.0f}s {name}-{i}')
            except Exception:
                log('ming FAILED', name, i); log(traceback.format_exc()[-1500:])

def chatterbox(a):
    import torch, torchaudio as ta
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    torch.set_num_threads(os.cpu_count() or 4)
    m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
    for base in ['design-a', 'design-b']:
        ref = os.path.join(OUT, f'{base}-1.wav')
        if not os.path.exists(ref): log('no ref', ref); continue
        try:
            t = time.time()
            ar = m.generate(ARABIC, language_id='ar', audio_prompt_path=ref, exaggeration=0.6, cfg_weight=0.5)
            arwav = os.path.join(OUT, f'{base}-arabic.wav'); ta.save(arwav, ar, m.sr); mp3(arwav, arwav[:-4] + '.mp3')
            log(f'chatterbox arabic ok {time.time()-t:.0f}s {base}')
            for i, text in enumerate(LINES, 1):
                t = time.time()
                en = m.generate(text, language_id='en', audio_prompt_path=arwav, exaggeration=0.7, cfg_weight=0.4)
                w = os.path.join(OUT, f'{base}-accent-{i}.wav'); ta.save(w, en, m.sr); mp3(w, w[:-4] + '.mp3')
                log(f'chatterbox en ok {time.time()-t:.0f}s {base}-accent-{i}')
        except Exception:
            log('chatterbox FAILED', base); log(traceback.format_exc()[-1500:])

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('step'); ap.add_argument('--ming'); ap.add_argument('--model')
    a = ap.parse_args()
    ming(a) if a.step == 'ming' else chatterbox(a)
