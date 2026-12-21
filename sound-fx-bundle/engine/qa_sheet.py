"""QA contact sheet: waveform + spectrogram of every sound in a pack, one PNG per pack.

    python3 engine/qa_sheet.py <dist/SOUND FX> <out_dir>
"""
import json
import os
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from scipy import signal  # noqa: E402
from scipy.io import wavfile  # noqa: E402
import subprocess  # noqa: E402
import tempfile  # noqa: E402


def load(path):
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-c:a", "pcm_f32le", t.name], check=True)
        sr, y = wavfile.read(t.name)
    return sr, y


def main(root, out):
    os.makedirs(out, exist_ok=True)
    meta = json.load(open(os.path.join(root, "sounds.json")))
    for p in meta["packs"]:
        items = [s for s in meta["sounds"] if s["pack"] == p["key"]]
        cols = 4
        rows = (len(items) + cols - 1) // cols
        fig, axes = plt.subplots(rows * 2, cols, figsize=(cols * 4, rows * 2.6),
                                 gridspec_kw={"height_ratios": [1, 2] * rows})
        fig.patch.set_facecolor("#111")
        for i in range(rows * cols):
            r, c = divmod(i, cols)
            aw, asp = axes[r * 2, c], axes[r * 2 + 1, c]
            for a in (aw, asp):
                a.set_facecolor("#111")
                a.set_xticks([]), a.set_yticks([])
                for s_ in a.spines.values():
                    s_.set_visible(False)
            if i >= len(items):
                continue
            s = items[i]
            sr, y = load(os.path.join(root, s["wav"]))
            t = np.arange(len(y)) / sr
            aw.plot(t, y[:, 0], lw=0.4, color="#4fc3f7")
            aw.plot(t, -np.abs(y[:, 1]), lw=0.4, color="#ff8a65", alpha=0.6)
            aw.set_xlim(0, t[-1]), aw.set_ylim(-1, 1)
            aw.set_title(f"{s['name']}  {s['seconds']:.2f}s", color="w", fontsize=8)
            f, tt, S = signal.spectrogram(y.mean(1), sr, nperseg=1024, noverlap=768)
            asp.pcolormesh(tt, f, 10 * np.log10(S + 1e-12), shading="auto", cmap="magma", vmin=-120, vmax=-30)
            asp.set_yscale("symlog", linthresh=200)
            asp.set_ylim(30, 22000)
        fig.suptitle(f"{p['number']} {p['title']}", color="w")
        fig.tight_layout()
        fig.savefig(os.path.join(out, f"{p['number']}-{p['key']}.png"), dpi=70, facecolor="#111")
        plt.close(fig)
        print("wrote", p["key"])


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
