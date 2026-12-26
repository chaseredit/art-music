# Qo'shiq muqovalari: qora-oq foto + qo'shiq nomi + ijodkor -> public/covers/<qo'shiq id>.webp
# Ishlatish: python scripts/make-covers.py <fotolar papkasi> [--all] [--sample chiqish.png]
# Mavjud muqovalar qayta yasalmaydi (--all bilan hammasi yangilanadi).
import json, re, sys, random, zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'covers'
FONTS = Path('C:/Windows/Fonts')
S = 500
# ijodkorning o'z yozuvi: shrift, KATTA harfmi, harf oralig'i (shrift o'lchamiga nisbatan)
STYLE = {
    'AZAAR': ('Tektur-SemiBold.ttf', True, .06), 'ELNO': ('Jost-ExtraBold.ttf', True, .12),
    'ROOZE': ('Montserrat-Black.ttf', True, .0), 'ZXEER': ('ZvinSerif-Bold.otf', True, .06),
    'FR MUSIC': ('Montserrat-ExtraBold.ttf', True, .02), 'NUVEX': ('Oswald-Bold.ttf', True, .04),
    'RIVANO': ('PlayfairDisplay-BoldItalic.ttf', False, 0), 'AVELIO': ('PlayfairDisplay-SemiBoldItalic.ttf', False, 0),
    'ZAKHID': ('Oswald-SemiBold.ttf', True, .1), 'NAARA': ('Montserrat-Light.ttf', True, .22),
    'EthnoMan': ('Philosopher-Bold.ttf', True, .05), 'Halid': ('Jura-Bold.ttf', True, .12),
    'ELIRA': ('Cormorant-SemiBoldItalic.ttf', False, 0), 'NORVIX': ('Tektur-SemiBold.ttf', True, .04),
    'De Armas': ('PlayfairDisplay-SemiBoldItalic.ttf', False, 0), 'MZEEL': ('Montserrat-Black.ttf', True, .0),
    "Akbarbek Sapayev": ('PlayfairDisplay-SemiBoldItalic.ttf', False, 0),
    "DJ TAB": ('Fyodor-BoldExpanded.ttf', True, 0.04),
    "Bobur": ('MursGothic-WideDark.otf', True, 0.02),
    "SAGDIEV": ('Tektur-ExtraBold.ttf', True, 0.06),
    "Muhammad Tursun": ('Jost-ExtraBold.ttf', True, 0.1),
    "Umidaxon Alimova": ('Cormorant-SemiBoldItalic.ttf', False, 0),
    "Jonibek Zoirov": ('Oswald-SemiBold.ttf', True, 0.1),
    "Yodgora G'oipova": ('Bodoni Bk BT Book Italic.ttf', False, 0),
    "Saman": ('Fyodor-BoldExpandedOblique.ttf', True, 0.02),
    "Seero7": ('Moniqa-ExtraBoldNarrowHeading.ttf', True, 0.04),
    "Wassabi": ('PlayfairDisplay-SemiBoldItalic.ttf', False, 0),
    "TANIYN": ('Montserrat-Black.ttf', True, 0),
    "Sevilsattor": ('PlayfairDisplay-BoldItalic.ttf', False, 0),
}
DEFAULT = ('Montserrat-Light.ttf', True, .16)
_cmap = {}
OWN = None  # --own <papka>: <muqova nomi>.jpg bo'lsa, o'sha qo'shiqqa ijodkorning o'z surati qo'yiladi

def cmap(name):
    if name not in _cmap: _cmap[name] = set(TTFont(FONTS / name, lazy=True).getBestCmap())
    return _cmap[name]

def pick(name, text):  # harflari yo'q shrift o'rniga Montserrat
    return name if all(ord(c) in cmap(name) or c.isspace() for c in text) else 'Montserrat-Bold.ttf'

def width(f, t, sp): return sum(f.getlength(c) + sp for c in t) - sp if sp else f.getlength(t)

def line(d, xy, t, f, sp, fill, anchor):
    x, y = xy; w = width(f, t, sp)
    if anchor == 'm': x -= w / 2
    if not sp: d.text((x, y), t, font=f, fill=fill); return
    for c in t: d.text((x, y), c, font=f, fill=fill); x += f.getlength(c) + sp

def wrap(words, n):  # n qatorga imkon qadar teng bo'lish
    best = None
    def go(i, k, cur):
        nonlocal best
        if k == 1:
            c = cur + [' '.join(words[i:])]; m = max(map(len, c))
            if best is None or m < best[0]: best = (m, c)
            return
        for j in range(i + 1, len(words) - k + 2): go(j, k - 1, cur + [' '.join(words[i:j])])
    go(0, n, []); return best[1]

def split(title, artist):
    who = artist.replace(', ', ' & ')
    m = re.match(r'^(.+?) [—–] (.+)$', title)
    if m and len(m[1]) > 2: who, title = m[1], m[2]
    note = ''
    m = re.match(r'^(.+?)\s*\(([^)]*)\)\s*$', title)
    if m: title, note = m[1], m[2]
    return title.strip(), note, who

def background(photo, seed):
    rnd = random.Random(seed)
    im = ImageOps.exif_transpose(Image.open(photo)).convert('L')
    own = OWN and Path(photo).parent == OWN  # tayyor kesilgan surat: boshqa kesilmaydi, aylantirilmaydi
    side = min(im.size) * rnd.uniform(.82, 1)
    cx = im.width / 2 + rnd.uniform(-.05, .05) * im.width
    x = min(max(0, cx - side / 2), im.width - side); y = (im.height - side) * rnd.uniform(.2, .8)
    im = (im if own else im.crop((int(x), int(y), int(x + side), int(y + side)))).resize((S, S), Image.LANCZOS)
    if not own and rnd.random() < .5: im = ImageOps.mirror(im)
    im = ImageEnhance.Contrast(im).enhance(1.08)
    # pastga qarab qorayish: yozuv o'qilsin, yuz ochiq qolsin
    grad = Image.new('L', (1, S)); grad.putdata([int(205 - 185 * max(0, (i / S - .38) / .62) ** 1.1) for i in range(S)])
    im = Image.composite(im, Image.new('L', (S, S), 0), grad.resize((S, S)))
    return Image.merge('RGB', (im, im, im))

def make(track, photo, seed):
    im = background(photo, seed); d = ImageDraw.Draw(im)

    first = track['artist'].split(',')[0].strip()
    name, up, ls = STYLE.get(first, DEFAULT)
    title, note, who = split(track['title'], track['artist'])
    if up: title = (title.replace('i', 'İ') if first == 'EthnoMan' else title).upper()  # turkcha i -> İ
    name = pick(name, title); left = zlib.crc32(first.encode()) % 2 == 1
    words = title.split(); maxw = S - 76; best = None
    for n in range(1, min(3, len(words)) + 1):
        ls_ = wrap(words, n); size = 74 if n == 1 else 62 if n == 2 else 50
        while size > 18 and max(width(ImageFont.truetype(str(FONTS / name), size), l, ls * size) for l in ls_) > maxw: size -= 2
        if best is None or size > best[0] * 1.15: best = (size, ls_)
    size, lines = best; f = ImageFont.truetype(str(FONTS / name), size); lh = size * 1.1
    x, a = (38, 'l') if left else (S / 2, 'm')
    sub = who.upper(); fs = 17
    fn = pick('Montserrat-Medium.ttf', sub + note)
    while width(ImageFont.truetype(str(FONTS / fn), fs), sub, fs * .3) > maxw and fs > 9: fs -= 1
    y = S - 44 - fs - (24 if note else 0) - 14 - lh * len(lines)
    for l in lines: line(d, (x, y), l, f, ls * size, (255, 255, 255), a); y += lh
    y += 14
    line(d, (x, y), sub, ImageFont.truetype(str(FONTS / fn), fs), fs * .3, (225, 225, 225), a)
    if note: line(d, (x, y + fs + 9), note, ImageFont.truetype(str(FONTS / fn), 14), 0, (165, 165, 165), a)
    return im

def main():
    global OWN
    args = sys.argv[1:]; OWN = Path(args[args.index('--own') + 1]) if '--own' in args else None
    photos = sorted(p for p in Path(args[0]).iterdir() if p.suffix.lower() in ('.png', '.jpg', '.jpeg'))
    music = json.loads((ROOT / 'src/data/music.json').read_text(encoding='utf8'))
    for ar in json.loads((ROOT / 'src/data/label-artists.json').read_text(encoding='utf8')):  # audiosi hali yo'q qo'shiqlar
        for x in ar['songs']: music.append({'file': f"yt-{x['id']}.x", 'title': x['title'] + (f" (ft. {x['with']})" if 'with' in x else ''), 'artist': ar['name']})
    jobs, count = [], {}
    for t in music:  # har ijodkorda fotolar aralashtirilgan tartibda, ketma-ket takrorlanmaydi
        k = t['artist'].split(',')[0].strip(); i = count.get(k, 0); count[k] = i + 1
        order = photos[:]; random.Random(f'{k}{i // len(photos)}').shuffle(order)
        mine = OWN and OWN / (Path(t['file']).stem + '.jpg')
        jobs.append((t, mine if mine and mine.exists() else order[i % len(order)], f"{t['file']}"))
    if '--sample' in args:
        seen, pickd = {}, []
        for j in jobs:
            k = j[0]['artist']; seen[k] = seen.get(k, 0) + 1
            if seen[k] in (1, 4): pickd.append(j)
        pickd = pickd[:40]; sheet = Image.new('RGB', (8 * 250, 250 * ((len(pickd) + 7) // 8)))
        with ThreadPoolExecutor(8) as ex:
            for i, im in enumerate(ex.map(lambda j: make(*j), pickd)): sheet.paste(im.resize((250, 250)), (i % 8 * 250, i // 8 * 250))
        sheet.save(args[args.index('--sample') + 1]); return
    OUT.mkdir(parents=True, exist_ok=True)
    todo = [j for j in jobs if '--all' in args or not (OUT / (Path(j[0]['file']).stem + '.webp')).exists()]
    def run(j): make(*j).save(OUT / (Path(j[0]['file']).stem + '.webp'), quality=76, method=5)
    with ThreadPoolExecutor(8) as ex: list(ex.map(run, todo))
    # pleylistlar uchun yozuvsiz fonlar (nomini saytning o'zi yozadi)
    order = photos[:]; random.Random('pl').shuffle(order)
    for i in range(24):
        f = OUT / f'pl-{i}.webp'
        if '--all' in args or not f.exists(): background(order[i % len(order)], f'pl{i}').save(f, quality=76, method=5)
    ids = sorted(p.stem for p in OUT.glob('*.webp') if not re.match(r'pl-\d+$', p.stem))
    (ROOT / 'src/data/covers.json').write_text(json.dumps(ids, ensure_ascii=False, indent=0) + '\n', encoding='utf8')
    print(f'{len(todo)} ta muqova yasaldi, jami {len(jobs)} ta qo\'shiq')

main()
