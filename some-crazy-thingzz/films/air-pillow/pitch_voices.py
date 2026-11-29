# Make the kids sound like kids: +3 semitones on the birthday girl's lines and the twins' reactions (Kokoro has no child voices).
# python pitch_voices.py <voices_dir> <extras_dir>   — run after tts.py / trim_voices.py, before asr_check.py and timing.py.
# ffmpeg asetrate raises the pitch (and speed), atempo puts the duration back: the formants rise too, which is what makes it younger.
import sys, os, subprocess, json
VD, XD = sys.argv[1], sys.argv[2]
D = os.path.dirname(os.path.abspath(__file__)); R = 2 ** (3 / 12)
kids = [l['id'] for l in json.load(open(os.path.join(D, 'lines.json'))) if l['who'] == 'girl']
twins = [x['id'] for x in json.load(open(os.path.join(D, 'extras.json'))) if x['who'] == 'twins']
for d, ids in [(VD, kids), (XD, twins)]:
    for i in ids:
        p = os.path.join(d, i + '.wav'); tmp = p + '.tmp.wav'
        sr = int(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate', '-of', 'csv=p=0', p]).decode().strip())
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', p, '-af', f'asetrate={sr * R:.0f},aresample={sr},atempo={1 / R:.5f}', tmp], check=True)
        os.replace(tmp, p); print('pitched +3 st', i)
