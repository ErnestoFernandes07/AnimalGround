"""Encode reviewed image_gen masters for the game; create QA contact sheets."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, hashlib

PROJECT = Path(__file__).resolve().parents[2]
ROOT = PROJECT / 'art'
plan = json.loads((ROOT / 'portrait-prompts.json').read_text(encoding='utf-8'))
cards = plan['prompts']
assert len(cards) > 0 and len({c['id'] for c in cards}) == len(cards)
out = PROJECT / 'outputs' / 'expansao' / 'revisao-arte'
out.mkdir(parents=True, exist_ok=True)
manifest = []
for c in cards:
    source = PROJECT / c['file']
    target = PROJECT / 'assets' / 'portraits' / (c['id']+'.webp')
    with Image.open(source) as image:
        image.load()
        assert min(image.size) >= 1024, (source, image.size)
        master_size = image.size
        if not target.exists() or target.stat().st_mtime < source.stat().st_mtime:
            image = image.convert('RGB')
            image.thumbnail((768, 768), Image.Resampling.LANCZOS)
            image.save(target, 'WEBP', quality=88, method=6)
    with Image.open(target) as image:
        image.verify()
    manifest.append({'id': c['id'], 'source': c['file'], 'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(), 'gameFile': target.relative_to(PROJECT).as_posix(), 'masterSize': master_size, 'bytes': target.stat().st_size, 'sha256': hashlib.sha256(target.read_bytes()).hexdigest()})

try:
    font = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 18)
except OSError:
    font = ImageFont.load_default()
ordered = sorted(cards, key=lambda c: (c['family'], c['tier'], c['id']))
for page in range(0, len(ordered), 15):
    sheet = Image.new('RGB', (1500, 1020), '#13221f')
    draw = ImageDraw.Draw(sheet)
    for i, c in enumerate(ordered[page:page + 15]):
        x, y = (i % 5) * 300, (i // 5) * 340
        with Image.open(PROJECT / c['file']) as image:
            image.thumbnail((292, 292), Image.Resampling.LANCZOS)
            sheet.paste(image, (x + (300-image.width)//2, y))
        draw.text((x + 8, y + 296), f"{c['id']} · T{c['tier']}", fill='#f0e3c6', font=font)
        draw.text((x + 8, y + 318), c['family'], fill='#a4b8ad', font=font)
    sheet.save(out / f'colecao-{page//15+1}.jpg', quality=94)

(ROOT / 'manifest.json').write_text(json.dumps({'format': 'WebP', 'quality': 88, 'maxSize': 768, 'cards': manifest}, indent=2, ensure_ascii=False)+'\n', encoding='utf-8')
print(json.dumps({'portraits': len(manifest), 'gameBytes': sum(c['bytes'] for c in manifest), 'contactSheets': (len(cards)+14)//15}))
