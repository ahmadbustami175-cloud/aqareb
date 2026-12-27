"""
يولّد نسخ «بدون عقارب» من صورتي الساعة الأساسيتين (src/assets/base-watch*.png) لاستخدامها في بطاقة «ساعة اليوم»
(العقارب هناك بترسم SVG وبتدور للوقت الحقيقي).

الفكرة: الميناء مصقول شعاعياً (sunburst) والأعمدة (indices) متطابقة كل 30°، فالميناء ما بيتغير لو دوّرناه بمضاعفات 30° حول المحور.
فكل بكسل تحت العقارب (أو ظلها) منستبدله ببكسل من نفس المكان بعد تدوير k×30° بحيث ما يكون المصدر تحت العقارب أيضاً.
المحور نفسه (الغطاء بالنص) بيضل زي ما هو.

التشغيل: python3 scripts/make-bare-bases.py   (بيحتاج Pillow وnumpy)
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CW = 520  # عرض الـ canvas المرجعي بالتطبيق (src/lib/watchImage.ts)

SPECS = {
    # اسم الملف: (x0 للقص, y0 للقص, مقياس الصورة بالنسبة للـ canvas, محور الميناء بإحداثيات القص, عقارب بإحداثيات القص)
    'base-watch': dict(
        scale=1.6,
        hub=(302.5, 300.5),
        hands=[
            ((165, 218), (303, 303), 26),   # الساعات
            ((527, 158), (303, 303), 24),   # الدقايق
            ((529, 180), (330, 306), 11),   # ظل عقرب الدقايق (مزاح للأسفل)
            ((160, 488), (345, 245), 13),   # الثواني (طرف، ذيل)
        ],
        crop=(99, 276, 694, 871),
        # ميلان كل عمود عن موضعه المثالي (درجات)، مقيس من الصورة؛ الأعمدة 0°=12 ثم كل 30°
        index_tilt=(-0.14, 1.69, 2.2, 0.39, -2.51, -2.26, 0.03, 1.26, 2.23, -0.39, -2.38, -1.55),
    ),
    'base-watch-leather': dict(
        scale=1024 / 520,
        hub=(365.5, 367.0),
        hands=[
            ((206, 270), (366, 368), 28),
            ((627, 200), (366, 368), 26),
            ((629, 232), (405, 372), 13),   # ظل عقرب الدقايق
            ((202, 584), (415, 303), 14),
        ],
        crop=(138, 357, 867, 1086),
        index_tilt=(-0.11, 1.34, 1.85, 0.54, -2.17, -2.47, 0.0, 1.3, 1.85, -0.54, -2.08, -1.16),
    ),
}


def capsule_mask(shape, p, q, half):
    h, w = shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    px, py = p
    qx, qy = q
    dx, dy = qx - px, qy - py
    L2 = dx * dx + dy * dy
    t = np.clip(((xx - px) * dx + (yy - py) * dy) / L2, 0, 1)
    d = np.hypot(xx - (px + t * dx), yy - (py + t * dy))
    return d <= half


def bilinear(img, xs, ys):
    h, w = img.shape[:2]
    xs = np.clip(xs, 0, w - 1.001)
    ys = np.clip(ys, 0, h - 1.001)
    x0 = xs.astype(int)
    y0 = ys.astype(int)
    fx = (xs - x0)[..., None]
    fy = (ys - y0)[..., None]
    a = img[y0, x0]
    b = img[y0, x0 + 1]
    c = img[y0 + 1, x0]
    d = img[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def box_smooth(row, width):
    """متوسط متحرك دائري على المحور الأول (row: n×3)"""
    n = row.shape[0]
    pad = np.concatenate([row[-width:], row, row[:width]])
    cs = np.cumsum(np.concatenate([np.zeros((1, row.shape[1]), np.float32), pad]), axis=0)
    half = width // 2
    idx = np.arange(n) + width
    return (cs[idx + half + 1] - cs[idx - half]) / (2 * half + 1)


def polar_fill(img, fill, hub, rmin, rmax, exclude=None, nth=3600):
    """
    نعبّي بكسلات `fill` بالميناء الشعاعي: نفرد الصورة بإحداثيات قطبية (نصف قطر × زاوية)؛
    بكل حلقة نملأ الفجوات (تحت العقارب) بتدرّج خطي بين جيرانها (الإضاءة المحلية) + حبيبات الصقل من نفس الحلقة بعد تدويرها k×30° (الأعمدة والميناء متطابقين كل 30°).
    """
    hx, hy = hub
    h, w = fill.shape
    rs = np.arange(rmin, rmax, 1.0, dtype=np.float32)
    th = (np.arange(nth, dtype=np.float32) * (2 * math.pi / nth))
    X = hx + rs[:, None] * np.sin(th)[None, :]
    Y = hy - rs[:, None] * np.cos(th)[None, :]
    P = bilinear(img, X, Y)  # (nr, nth, c)
    # exclude: بكسلات (الأعمدة) ما بنكتب عليها، بس كمان ما منعتمد عليها كمرجع للإضاءة
    unknown = fill if exclude is None else (fill | exclude)
    M = bilinear(unknown.astype(np.float32)[..., None], X, Y)[..., 0] > 0.02
    F = P.copy()
    step30 = nth // 12
    shifts = []
    for k in range(1, 7):
        shifts += [k * step30, -k * step30]
    smooth_w = 60  # 6° عرض نافذة الإضاءة
    for i in range(len(rs)):
        m = M[i]
        if not m.any():
            continue
        known = np.nonzero(~m)[0]
        if known.size < 40:
            continue
        pos = np.nonzero(m)[0]
        kx = np.concatenate([known - nth, known, known + nth])
        base = np.empty((pos.size, P.shape[2]), np.float32)
        row = P[i]
        for c in range(P.shape[2]):
            base[:, c] = np.interp(pos, kx, np.concatenate([row[known, c]] * 3))
        # الصف مع الفجوات معبّاة تدرّجياً: منه نحسب الإضاءة والحبيبات
        filled_row = row.copy()
        filled_row[pos] = base
        low = box_smooth(filled_row, smooth_w)
        grain = filled_row - low
        grain = np.where(np.abs(grain) > 14, 0, grain)  # حبيبات الصقل خفيفة؛ أي قيمة كبيرة معناها حافة عمود، منتجاهلها
        assigned = np.zeros(pos.size, bool)
        out = base.copy()
        for d in shifts:
            src = (pos + d) % nth
            ok = ~assigned & ~m[src]
            if ok.any():
                out[ok] = base[ok] + grain[src[ok]]
                assigned |= ok
            if assigned.all():
                break
        F[i, pos] = np.clip(out, 0, 255)
    # رجوع للإحداثيات الديكارتية للبكسلات المطلوبة فقط
    ys, xs = np.nonzero(fill)
    dx = xs - hx
    dy = ys - hy
    r = np.hypot(dx, dy)
    ok = (r >= rmin) & (r < rmax - 1)
    ys, xs, dx, dy, r = ys[ok], xs[ok], dx[ok], dy[ok], r[ok]
    t = (np.arctan2(dx, -dy) % (2 * math.pi)) / (2 * math.pi) * nth
    Fp = np.concatenate([F, F[:, :1]], axis=1)  # لف دائري
    out = img.copy()
    out[ys, xs] = bilinear(Fp, t.astype(np.float32), (r - rmin).astype(np.float32))
    return out


def process(name, spec):
    src = ROOT / 'src' / 'assets' / f'{name}.png'
    out = ROOT / 'src' / 'assets' / f'{name}-bare.png'
    im = Image.open(src).convert('RGBA')
    x0, y0, x1, y1 = spec['crop']
    crop = np.asarray(im.crop((x0, y0, x1, y1))).astype(np.float32)
    h, w = crop.shape[:2]
    mask = np.zeros((h, w), bool)
    for tip, tail, half in spec['hands']:
        mask |= capsule_mask((h, w), tip, tail, half)
    hx, hy = spec['hub']
    R = 176 * spec['scale']
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.hypot(xx - hx, yy - hy)
    hub_r = 24 * spec['scale'] / 1.6
    keep_hub = r < hub_r
    mask &= ~keep_hub

    # الأعمدة (indices) ما بنلمسها: بنطلّعها من منطقة التعبئة (العقارب أصلاً ما بتغطيها، بس قريبة منها)
    idx_zone = np.zeros((h, w), bool)
    for k, tilt in enumerate(spec['index_tilt']):
        a = math.radians(k * 30 + tilt)
        ux, uy = math.sin(a), -math.cos(a)  # اتجاه العمود من المحور (0° = 12، مع عقارب الساعة)
        p0 = (hx + ux * 0.64 * R, hy + uy * 0.64 * R)
        p1 = (hx + ux * 0.955 * R, hy + uy * 0.955 * R)
        idx_zone |= capsule_mask((h, w), p0, p1, 8.5 * spec['scale'] / 1.6)
    fill = mask & ~idx_zone
    work = polar_fill(crop, fill, (hx, hy), hub_r, R * 0.97, exclude=idx_zone)
    touched = fill
    # دمج ناعم عند الحواف (~2 بكسل)
    soft = touched.astype(np.float32)
    for _ in range(2):
        soft = (soft + np.roll(soft, 1, 0) + np.roll(soft, -1, 0) + np.roll(soft, 1, 1) + np.roll(soft, -1, 1)) / 5
    soft = np.where(touched, 1, soft)[..., None]
    blended = crop * (1 - soft) + work * soft
    full = np.asarray(im).astype(np.float32).copy()
    full[y0:y1, x0:x1] = blended
    Image.fromarray(np.clip(full, 0, 255).astype(np.uint8), 'RGBA').save(out, optimize=True)
    # معاينة مقصوصة للفحص
    Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8), 'RGBA').save(ROOT / f'.bare-preview-{name}.png')
    print(name, 'مستبدل:', int(touched.sum()), 'بكسل →', out.name)


if __name__ == '__main__':
    for n, s in SPECS.items():
        process(n, s)
    sys.exit(0)
