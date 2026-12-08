import glob
import math
import os
import random
import struct
import wave
from collections import deque
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.getcwd()
ARTIFACT_DIR = "/Users/ananyabiju/.gemini/antigravity/brain/1db496f0-e93b-4d6e-9a88-9e972ffc1ec9"

EVENT_MAP = {
    "nischayam": "nischayam_*.jpg",
    "preparations": "preparations_*.jpg",
    "muhurtham": "muhurtham_*.jpg",
    "reception": "reception_*.jpg",
    "sadya": "sadya_*.jpg",
}

SADYA_GRIDS = {
    "raw_grid_1": ["upperi", "sharkara-varatti", "pappadam", "mango-pickle"],
    "raw_grid_2": ["inji-curry", "naranga-curry", "thoran", "avial"],
    "raw_grid_3": ["kaalan", "olan", "erissery", "pachadi"],
    "raw_grid_4": ["kichadi", "rasam", "sambar", "parippu"],
}


def process_events():
    out_dir = os.path.join(ROOT, "public", "images", "events")
    os.makedirs(out_dir, exist_ok=True)
    for name, pattern in EVENT_MAP.items():
        matches = sorted(glob.glob(os.path.join(ARTIFACT_DIR, pattern)))
        if not matches:
            print(f"[warn] missing event image for {name}")
            continue
        img = Image.open(matches[-1]).convert("RGB")
        img = img.resize((1280, 720), Image.Resampling.LANCZOS)
        out_path = os.path.join(out_dir, f"{name}.png")
        img.save(out_path, format="PNG", optimize=True)
        print(f"Saved event image: {out_path}")


def white_bg_to_alpha(tile: Image.Image) -> Image.Image:
    rgba = tile.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    visited = [[False] * h for _ in range(w)]
    q = deque()

    # Include light neutral studio shadows (r,g,b > 188, low chroma) in floodfill
    # and convert neutral bright grays into soft translucent dark shadow instead of opaque white!
    def is_neutral_bg(r, g, b):
        return r > 188 and g > 188 and b > 188 and (max(r, g, b) - min(r, g, b)) < 20

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_neutral_bg(r, g, b):
                visited[x][y] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[x][y]:
                r, g, b, _ = px[x, y]
                if is_neutral_bg(r, g, b):
                    visited[x][y] = True
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        r, g, b, _ = px[cx, cy]
        lum = (r + g + b) / 3.0
        if lum >= 242:
            px[cx, cy] = (0, 0, 0, 0)
        else:
            # Convert neutral studio shadow into soft dark translucent contact shadow
            shadow_alpha = int(max(0, min(140, (242 - lum) * 2.4)))
            px[cx, cy] = (18, 12, 8, shadow_alpha)
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[nx][ny]:
                nr, ng, nb, _ = px[nx, ny]
                if is_neutral_bg(nr, ng, nb):
                    visited[nx][ny] = True
                    q.append((nx, ny))

    alpha = rgba.getchannel("A")
    bbox = alpha.getbbox()
    if bbox:
        pad = 12
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(w, bbox[2] + pad)
        y1 = min(h, bbox[3] + pad)
        cropped = rgba.crop((x0, y0, x1, y1))
    else:
        cropped = rgba

    cw, ch = cropped.size
    side = max(cw, ch)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(cropped, ((side - cw) // 2, (side - ch) // 2))
    return canvas.resize((512, 512), Image.Resampling.LANCZOS)


def process_sadya_grids():
    out_dir = os.path.join(ROOT, "public", "images", "sadya")
    os.makedirs(out_dir, exist_ok=True)
    for grid_prefix, names in SADYA_GRIDS.items():
        matches = sorted(glob.glob(os.path.join(ARTIFACT_DIR, f"{grid_prefix}*.jpg")))
        if not matches:
            print(f"[warn] missing sadya grid {grid_prefix}")
            continue
        grid_img = Image.open(matches[-1]).convert("RGB")
        w, h = grid_img.size
        hw, hh = w // 2, h // 2
        quads = [
            (0, 0, hw, hh),
            (hw, 0, w, hh),
            (0, hh, hw, h),
            (hw, hh, w, h),
        ]
        for idx, dish_id in enumerate(names):
            tile = grid_img.crop(quads[idx])
            sprite = white_bg_to_alpha(tile)
            out_path = os.path.join(out_dir, f"{dish_id}.png")
            sprite.save(out_path, format="PNG", optimize=True)
            print(f"Saved sadya sprite: {out_path}")


def generate_procedural_sadya_final_four():
    """
    Creates consistent top-down 512x512 transparent sprites for the 4 concluding dishes
    (matta-rice, ada-pradhaman, palada-payasam, nendran-banana) when image quota is exhausted.
    """
    out_dir = os.path.join(ROOT, "public", "images", "sadya")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(42)

    # 1. Kerala Matta Rice (soft shaded mound of rose-red parboiled rice grains)
    rice = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    shadow = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).ellipse((66, 108, 450, 418), fill=(26, 16, 8, 95))
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))
    rice = Image.alpha_composite(rice, shadow)

    mound = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    rdraw = ImageDraw.Draw(mound)
    rdraw.ellipse((74, 98, 438, 398), fill=(198, 168, 148, 255))
    rdraw.ellipse((110, 118, 390, 350), fill=(224, 198, 180, 255))
    mound = mound.filter(ImageFilter.GaussianBlur(4))

    grains = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(grains)
    for _ in range(2800):
        ang = rng.uniform(0, math.tau)
        rad = math.sqrt(rng.uniform(0, 1))
        cx = 256 + math.cos(ang) * rad * 172
        cy = 248 + math.sin(ang) * rad * 136
        light = max(0.75, min(1.15, 1.08 - (cy - 180) * 0.0012 - (cx - 220) * 0.0005))
        grain_ang = rng.uniform(0, math.pi)
        dx = math.cos(grain_ang) * 6.5
        dy = math.sin(grain_ang) * 6.5
        base = rng.choice([
            (242, 224, 210),
            (226, 192, 170),
            (194, 148, 128),
            (250, 238, 228),
            (178, 130, 110),
        ])
        col = (
            min(255, int(base[0] * light)),
            min(255, int(base[1] * light)),
            min(255, int(base[2] * light)),
            245,
        )
        gdraw.line([(cx - dx, cy - dy), (cx + dx, cy + dy)], fill=col, width=4)
    grains = grains.filter(ImageFilter.GaussianBlur(0.65))
    rice = Image.alpha_composite(rice, mound)
    rice = Image.alpha_composite(rice, grains)
    rice.save(os.path.join(out_dir, "matta-rice.png"), format="PNG", optimize=True)

    # Helper for brass katori payasams with radial specular gradient & soft depth
    def make_payasam(filename, base_rgb, mid_rgb, highlight_rgb, garnish_fn):
        img = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
        sh = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse((84, 96, 434, 446), fill=(24, 14, 8, 95))
        sh = sh.filter(ImageFilter.GaussianBlur(16))
        img = Image.alpha_composite(img, sh)

        bowl = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
        d = ImageDraw.Draw(bowl)
        # Metallic brass bowl rim gradient
        for r, col in [
            (182, (148, 112, 46, 255)),
            (176, (218, 184, 108, 255)),
            (168, (242, 214, 144, 255)),
            (162, (168, 128, 56, 255)),
            (156, (108, 76, 30, 255)),
        ]:
            d.ellipse((256 - r, 256 - r, 256 + r, 256 + r), fill=col)

        # Liquid radial fill
        d.ellipse((106, 106, 406, 406), fill=base_rgb + (255,))
        glow = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow)
        gd.ellipse((125, 122, 375, 368), fill=mid_rgb + (180,))
        gd.ellipse((150, 140, 290, 260), fill=highlight_rgb + (120,))
        glow = glow.filter(ImageFilter.GaussianBlur(24))
        bowl = Image.alpha_composite(bowl, glow)

        garnish_layer = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
        garnish_fn(ImageDraw.Draw(garnish_layer))
        garnish_layer = garnish_layer.filter(ImageFilter.GaussianBlur(0.8))
        bowl = Image.alpha_composite(bowl, garnish_layer)

        # Specular sheen crescent on bowl top-left
        sheen = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
        ImageDraw.Draw(sheen).arc((84, 84, 428, 428), start=200, end=275, fill=(255, 250, 232, 160), width=5)
        sheen = sheen.filter(ImageFilter.GaussianBlur(2))
        bowl = Image.alpha_composite(bowl, sheen)

        img = Image.alpha_composite(img, bowl)
        img.save(os.path.join(out_dir, filename), format="PNG", optimize=True)

    def ada_garnish(d):
        for _ in range(55):
            ang = rng.uniform(0, math.tau)
            rad = math.sqrt(rng.uniform(0, 1)) * 118
            x, y = 256 + math.cos(ang) * rad, 256 + math.sin(ang) * rad
            d.ellipse((x - 7, y - 4, x + 7, y + 4), fill=(92, 46, 20, 180))
        for (cx, cy) in [(216, 224), (294, 212), (258, 292), (206, 282)]:
            d.ellipse((cx - 11, cy - 6, cx + 11, cy + 6), fill=(228, 188, 122, 245))
            d.ellipse((cx - 7, cy - 4, cx + 5, cy + 2), fill=(252, 232, 188, 200))
        for _ in range(22):
            ang = rng.uniform(0, math.tau)
            rad = math.sqrt(rng.uniform(0, 1)) * 108
            x, y = 256 + math.cos(ang) * rad, 256 + math.sin(ang) * rad
            d.rectangle((x, y, x + 6, y + 5), fill=(248, 238, 218, 220))

    def palada_garnish(d):
        for _ in range(60):
            ang = rng.uniform(0, math.tau)
            rad = math.sqrt(rng.uniform(0, 1)) * 116
            x, y = 256 + math.cos(ang) * rad, 256 + math.sin(ang) * rad
            d.ellipse((x - 7, y - 3, x + 7, y + 3), fill=(255, 244, 238, 220))
        for _ in range(14):
            ang = rng.uniform(0, math.tau)
            rad = math.sqrt(rng.uniform(0, 1)) * 96
            x, y = 256 + math.cos(ang) * rad, 256 + math.sin(ang) * rad
            d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=(116, 78, 44, 190))

    make_payasam("ada-pradhaman.png", (102, 52, 22), (144, 78, 36), (196, 134, 76), ada_garnish)
    make_payasam("palada-payasam.png", (232, 204, 190), (248, 228, 218), (255, 246, 240), palada_garnish)

    # 4. Nendran Banana (smooth curved ripe golden plantain with ridge highlight & natural spots)
    ban = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    bsh = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    bsdraw = ImageDraw.Draw(bsh)
    pts = []
    for i in range(61):
        t = i / 60.0
        x = 76 + t * 360
        y = 308 - math.sin(t * math.pi) * 102
        pts.append((x, y, t))
    for x, y, t in pts:
        r = 14 + math.sin(t * math.pi) * 28
        bsdraw.ellipse((x - r, y - r + 14, x + r, y + r + 14), fill=(24, 14, 8, 55))
    bsh = bsh.filter(ImageFilter.GaussianBlur(14))
    ban = Image.alpha_composite(ban, bsh)

    body = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    bd = ImageDraw.Draw(body)
    for x, y, t in pts:
        r = 12 + math.sin(t * math.pi) * 30
        bd.ellipse((x - r, y - r, x + r, y + r), fill=(222, 168, 38, 255))
    ridge = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    rd = ImageDraw.Draw(ridge)
    for x, y, t in pts:
        r = (12 + math.sin(t * math.pi) * 30) * 0.55
        rd.ellipse((x - r, y - r - 6, x + r, y + r * 0.5), fill=(246, 210, 82, 220))
    ridge = ridge.filter(ImageFilter.GaussianBlur(8))
    body = Image.alpha_composite(body, ridge)
    # Stem & blossom tip
    sd = ImageDraw.Draw(body)
    sd.rounded_rectangle((62, 294, 92, 316), radius=5, fill=(108, 82, 36, 255))
    sd.ellipse((426, 296, 444, 312), fill=(82, 58, 26, 255))
    for sx, sy in [(180, 225), (255, 205), (315, 218), (220, 240)]:
        sd.ellipse((sx - 3, sy - 2, sx + 3, sy + 2), fill=(138, 92, 32, 135))
    ban = Image.alpha_composite(ban, body)
    ban.save(os.path.join(out_dir, "nendran-banana.png"), format="PNG", optimize=True)
    print("Generated 4 procedural Sadya sprites.")


def generate_initial_posters():
    out_dir = os.path.join(ROOT, "public", "posters")
    os.makedirs(out_dir, exist_ok=True)
    palettes = [
        ((255, 232, 188), (217, 173, 102)),
        ((248, 219, 168), (140, 86, 48)),
        ((240, 214, 174), (73, 48, 34)),
        ((232, 209, 172), (96, 62, 42)),
        ((246, 232, 203), (120, 84, 52)),
        ((198, 134, 66), (72, 28, 34)),
        ((130, 56, 62), (49, 14, 23)),
        ((218, 192, 148), (73, 48, 34)),
        ((52, 75, 53), (73, 48, 34)),
        ((64, 24, 34), (28, 10, 16)),
        ((32, 22, 34), (16, 26, 36)),
        ((44, 14, 24), (16, 6, 12)),
    ]
    w, h = 1280, 720
    for idx, (top_rgb, bot_rgb) in enumerate(palettes, start=1):
        img = Image.new("RGB", (w, h))
        draw = ImageDraw.Draw(img)
        for y in range(h):
            t = y / (h - 1)
            r = int(top_rgb[0] * (1 - t) + bot_rgb[0] * t)
            g = int(top_rgb[1] * (1 - t) + bot_rgb[1] * t)
            b = int(top_rgb[2] * (1 - t) + bot_rgb[2] * t)
            draw.line([(0, y), (w, y)], fill=(r, g, b))
        glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        gdraw = ImageDraw.Draw(glow)
        cx, cy = w // 2, int(h * 0.45)
        gdraw.ellipse((cx - 260, cy - 260, cx + 260, cy + 260), fill=(230, 201, 138, 90))
        glow = glow.filter(ImageFilter.GaussianBlur(80))
        combined = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
        out_path = os.path.join(out_dir, f"chapter-{idx:02d}.png")
        combined.save(out_path, format="PNG", optimize=True)
    print("Saved 12 initial chapter posters.")


def generate_audio():
    out_dir = os.path.join(ROOT, "public", "audio")
    os.makedirs(out_dir, exist_ok=True)
    sr = 22050

    dur_bell = 2.8
    n_bell = int(sr * dur_bell)
    partials = [
        (528.0, 0.42, 1.8),
        (1056.0, 0.24, 2.7),
        (1588.0, 0.14, 3.6),
        (2120.0, 0.08, 4.8),
        (264.0, 0.18, 1.4),
    ]
    bell_path = os.path.join(out_dir, "bell-chime.wav")
    with wave.open(bell_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames = bytearray()
        for i in range(n_bell):
            t = i / sr
            attack = min(1.0, t / 0.008)
            sample = 0.0
            for freq, amp, decay in partials:
                sample += amp * math.exp(-decay * t) * math.sin(2 * math.pi * freq * t)
            val = max(-0.95, min(0.95, sample * attack * 0.7))
            frames.extend(struct.pack("<h", int(val * 32767)))
        wf.writeframes(bytes(frames))

    dur_amb = 6.0
    n_amb = int(sr * dur_amb)
    tones = [
        (132.0, 0.28),
        (198.0, 0.18),
        (264.0, 0.14),
        (330.0, 0.06),
    ]
    amb_path = os.path.join(out_dir, "dawn-ambience.wav")
    with wave.open(amb_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames = bytearray()
        for i in range(n_amb):
            t = i / sr
            lfo = 0.85 + 0.15 * math.sin(2 * math.pi * (1.0 / 3.0) * t)
            sample = 0.0
            for freq, amp in tones:
                sample += amp * math.sin(2 * math.pi * freq * t)
            val = max(-0.9, min(0.9, sample * lfo * 0.45))
            frames.extend(struct.pack("<h", int(val * 32767)))
        wf.writeframes(bytes(frames))
    print("Generated CC0 audio files in public/audio/.")


if __name__ == "__main__":
    process_events()
    process_sadya_grids()
    generate_procedural_sadya_final_four()
    generate_initial_posters()
    generate_audio()
