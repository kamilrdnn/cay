# Diyalog seslerini üretir: Piper (tr_TR-dfki, sinirsel TTS) + Praat ile farklı konuşmacılara dönüştürme.
import os, sys, json, wave, subprocess, numpy as np
from piper import PiperVoice
from piper.config import SynthesisConfig
import parselmouth
from parselmouth.praat import call

CIKTI = sys.argv[1]
os.makedirs(CIKTI, exist_ok=True)
ses = PiperVoice.load('/home/claude/ses/model/tr_TR-dfki-medium.onnx')

LAF = {
 'musteriE': ['Çaycı, çay ver!', 'Evladım, bir çay ver.', 'Usta, bir demli at.', 'Koçum, çaylar nerede kaldı?', 'Bir tavşan kanı yap bakalım.', 'Çaycı, bize bak!', 'Usta, bizim çayları unutma.', 'Yeğenim, bir çay kap gel.'],
 'musteriK': ['Yavrum, bir çay verir misin?', 'Evladım, çay ver.', 'Çaycı, bir açık çay lütfen.', 'Oğlum, bizim çaylar nerede?', 'Kuzum, bir çay getiriver.', 'Çaycı, bakar mısın?'],
 'tesekkurE': ['Eline sağlık.', 'Eyvallah usta.', 'Sağ olasın evladım.', 'Oh, mis gibi olmuş.', 'Allah bereket versin.', 'Hah, çay dediğin böyle olur.'],
 'tesekkurK': ['Eline sağlık yavrum.', 'Çok teşekkür ederim.', 'Ellerin dert görmesin.', 'Sağ ol evladım.', 'Ay, çok güzel olmuş.'],
 'kizgin': ['Bu çay nerede kaldı?', 'Vazgeçtim, istemiyorum!', 'Çaycı, uyuyor musun?', 'Soğudu bu iş, kalsın.'],
 'benE': ['Buyur abim.', 'Afiyet olsun abim.', 'Hemen geliyor abim.', 'Buyur ağabey, taze demledim.'],
 'benK': ['Buyur ablam.', 'Afiyet olsun ablam.', 'Hemen geliyor ablam.', 'Buyur abla, taze demledim.'],
 'cirakGit': ['Hemen götürüyorum usta!', 'Tamam usta, uçtum!', 'Geliyorum usta!', 'Emrin olur usta.'],
 'cirakDon': ['Geldim usta!', 'Boşları topladım usta.', 'Verdim usta, selamı var.'],
 'yanik': ['Usta, tost yanıyor!'],
}
# konuşmacı: (formant oranı, hedef ortanca perde Hz [0 = değiştirme], perde aralığı çarpanı, süre çarpanı, piper hız, piper canlılık)
KISI = {
 'e1': (1.00,   0, 1.15, 1.00, 1.00, 0.75),
 'e2': (0.93,  92, 1.00, 1.04, 1.05, 0.65),
 'e3': (0.97, 104, 0.85, 1.14, 1.12, 0.55),   # yaşlı amca: ağır ve tok
 'k1': (1.18, 205, 1.20, 1.00, 1.00, 0.75),
 'k2': (1.24, 232, 1.10, 0.97, 0.97, 0.70),
 'k3': (1.15, 188, 0.90, 1.10, 1.08, 0.60),   # yaşlı teyze
 'b':  (1.04, 128, 1.25, 1.00, 0.95, 0.80),   # usta (oyuncu)
 'c1': (1.11, 168, 1.30, 0.94, 0.90, 0.85),   # genç çırak
 'c2': (1.08, 152, 1.20, 0.96, 0.93, 0.80),
}
GRUP = { 'musteriE': ['e1','e2','e3'], 'tesekkurE': ['e1','e2','e3'], 'musteriK': ['k1','k2','k3'], 'tesekkurK': ['k1','k2','k3'],
         'kizgin': ['e1','e2','e3','k1','k2','k3'], 'benE': ['b'], 'benK': ['b'], 'cirakGit': ['c1','c2'], 'cirakDon': ['c1','c2'], 'yanik': ['c1','c2'] }

def konus(metin, kisi, yol):
    fo, perde, aralik, sure, hiz, canli = KISI[kisi]
    with wave.open('/tmp/_h.wav', 'wb') as w:
        ses.synthesize_wav(metin, w, syn_config=SynthesisConfig(length_scale=hiz, noise_scale=canli, noise_w_scale=0.9))
    s = parselmouth.Sound('/tmp/_h.wav')
    if kisi != 'e1':
        s = call(s, 'Change gender', 70, 320, fo, perde, aralik, sure)
    s.scale_peak(0.92)
    s.save('/tmp/_c.wav', 'WAV')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/_c.wav', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,afade=t=in:d=0.01', '-ac', '1', '-ar', '22050', '-c:a', 'libvorbis', '-q:a', '3', yol], check=True)
    f0 = s.to_pitch().selected_array['frequency']; f0 = f0[f0 > 0]
    return s.duration, (float(np.median(f0)) if len(f0) else 0)

ozet = {}
for grup, satirlar in LAF.items():
    for i, metin in enumerate(satirlar):
        for kisi in GRUP[grup]:
            d, p = konus(metin, kisi, f'{CIKTI}/{grup}_{i}_{kisi}.ogg')
            ozet.setdefault(kisi, []).append(p)
for k, v in ozet.items(): print(k, len(v), 'dosya, ortanca perde %.0f Hz' % np.median(v))
json.dump({'laf': LAF, 'grup': GRUP}, open(f'{CIKTI}/liste.json', 'w'), ensure_ascii=False)
