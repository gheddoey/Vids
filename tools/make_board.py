"""Chalkboard textures for the Term 2 explainer (procedural, no downloads).

Writes public/term2/board_green.jpg, board_slate.jpg (1920x1080, wood frame + chalk tray)
and grain.png (tileable chalk-grain alpha mask).
Run: python3 tools/make_board.py
"""
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'term2')
W, H = 1920, 1080
rng = np.random.default_rng(3)


def fnoise(h, w, beta):
    """Periodic 1/f^beta noise in [0,1]."""
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.rfftfreq(w)[None, :]
    f = np.sqrt(fx**2 + fy**2)
    f[0, 0] = 1
    spec = (rng.standard_normal((h, w // 2 + 1)) + 1j * rng.standard_normal((h, w // 2 + 1))) / f**beta
    spec[0, 0] = 0
    n = np.fft.irfft2(spec, (h, w))
    n -= n.min()
    return n / n.max()


def board(base, name):
    b = np.array(base, dtype=np.float32)[None, None, :] * np.ones((H, W, 1), np.float32)
    blot = fnoise(H, W, 1.6)[..., None]
    b *= 0.86 + 0.22 * blot
    grain = fnoise(H, W, 0.3)[..., None]
    b += (grain - 0.5) * 10
    # faint erased-chalk smears (wide soft arcs)
    smear = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(smear)
    for _ in range(26):
        cx, cy = rng.uniform(0, W), rng.uniform(0, H)
        r = rng.uniform(120, 420)
        a0 = rng.uniform(0, 360)
        d.arc([cx - r, cy - r * 0.45, cx + r, cy + r * 0.45], a0, a0 + rng.uniform(40, 160), fill=int(rng.uniform(14, 34)), width=int(rng.uniform(30, 90)))
    for _ in range(10):
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        d.line([x, y, x + rng.uniform(-500, 500), y + rng.uniform(-60, 60)], fill=int(rng.uniform(8, 20)), width=int(rng.uniform(40, 110)))
    smear = np.array(smear.filter(ImageFilter.GaussianBlur(28)), np.float32)[..., None] / 255
    streak = fnoise(H, W, 1.0)[..., None]
    b = b + smear * streak * 230
    # vignette
    yy, xx = np.mgrid[0:H, 0:W]
    v = ((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2
    b *= (1 - 0.38 * np.clip(v, 0, 1.4) ** 1.3)[..., None]
    img = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8))
    # wood frame + tray
    wood = wood_tex()
    F, T = 30, 46
    mask = Image.new('L', (W, H), 0)
    md = ImageDraw.Draw(mask)
    md.rectangle([0, 0, W, F], fill=255)
    md.rectangle([0, 0, F, H], fill=255)
    md.rectangle([W - F, 0, W, H], fill=255)
    md.rectangle([0, H - T, W, H], fill=255)
    img.paste(wood, (0, 0), mask)
    dr = ImageDraw.Draw(img, 'RGBA')
    # inner shadow under frame
    for i in range(14):
        a = int(70 * (1 - i / 14) ** 2)
        dr.rectangle([F + i, F + i, W - F - i, H - T - i], outline=(0, 0, 0, a))
    dr.line([0, H - T, W, H - T], fill=(255, 230, 190, 70), width=2)
    # chalk sticks + eraser on the tray
    def stick(x, col, ln):
        y = H - T + 10
        dr.rounded_rectangle([x, y, x + ln, y + 16], 7, fill=col)
        dr.rounded_rectangle([x, y, x + ln, y + 6], 4, fill=tuple(min(255, c + 22) for c in col[:3]) + (255,))
    stick(250, (245, 243, 236, 255), 92)
    stick(372, (247, 220, 120, 255), 70)
    stick(468, (240, 160, 186, 255), 54)
    stick(1500, (150, 210, 240, 255), 64)
    ex, ey = 1600, H - T + 4
    dr.rounded_rectangle([ex, ey + 14, ex + 170, ey + 30], 4, fill=(70, 72, 78, 255))
    dr.rounded_rectangle([ex, ey, ex + 170, ey + 18], 5, fill=(150, 105, 62, 255))
    dr.rectangle([ex + 8, ey + 4, ex + 162, ey + 8], fill=(178, 130, 82, 255))
    img.save(os.path.join(OUT, name), quality=92)


def wood_tex():
    n = fnoise(H, W, 1.2)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    rings = np.sin((xx * 0.02 + yy * 0.6 + n * 40) * 0.9) * 0.5 + 0.5
    base = np.array([122, 80, 46], np.float32)
    col = base[None, None, :] * (0.72 + 0.3 * rings[..., None] + 0.15 * n[..., None])
    return Image.fromarray(np.clip(col, 0, 255).astype(np.uint8))


def grain():
    S = 512
    n1 = fnoise(S, S, 0.15)
    n2 = fnoise(S, S, 0.9)
    a = 0.55 + 0.45 * n2
    a = a * (0.75 + 0.25 * n1)
    holes = rng.random((S, S)) < 0.06
    a[holes] *= 0.35
    a = np.clip(a * 1.15, 0, 1)
    rgba = np.zeros((S, S, 4), np.uint8)
    rgba[..., :3] = 255
    rgba[..., 3] = (a * 255).astype(np.uint8)
    Image.fromarray(rgba).save(os.path.join(OUT, 'grain.png'))


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    board((46, 78, 62), 'board_green.jpg')
    board((38, 48, 60), 'board_slate.jpg')
    grain()
    print('ok')
