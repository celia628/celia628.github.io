"""Generate full-resolution web images; retain originals for future editing."""
from pathlib import Path
from PIL import Image, ImageOps
import os, re, json

root = Path(__file__).resolve().parents[1]
public = root / 'public'
mapping = {}
for original in public.rglob('*'):
    if original.suffix.lower() not in ('.png', '.jpg', '.jpeg') or original.stat().st_size < 100_000:
        continue
    with Image.open(original) as image:
        if getattr(image, 'is_animated', False):
            continue
        image = ImageOps.exif_transpose(image)
        if max(image.size) > 16383:
            continue
        target = original.with_name(original.name + '.webp')
        image.save(target, 'WEBP', quality=90, method=6)
    if target.stat().st_size < original.stat().st_size * .85:
        mapping[original] = target
    else:
        target.unlink()

changed = []
for folder in (root / 'src', public):
    for file in folder.rglob('*'):
        if file.suffix not in ('.html', '.css', '.js', '.ts', '.tsx', '.json'):
            continue
        old = file.read_text(encoding='utf-8')
        text = old
        for original, target in mapping.items():
            for before, after in (
                ('/' + original.relative_to(public).as_posix(), '/' + target.relative_to(public).as_posix()),
                (Path(os.path.relpath(original, file.parent)).as_posix(), Path(os.path.relpath(target, file.parent)).as_posix()),
            ):
                text = re.sub(re.escape(before) + r'(?![\w.])', lambda _: after, text)
        if file.suffix == '.html':
            first = [True]
            def image_tag(match):
                tag = match.group()
                if first[0] or 'hero-cover' in tag or 'fetchpriority="high"' in tag:
                    first[0] = False
                    return tag
                if not re.search(r'\bloading\s*=', tag):
                    tag = tag.replace('<img', '<img loading="lazy" decoding="async"', 1)
                return tag
            text = re.sub(r'<img\b[^>]*>', image_tag, text)
        if text != old:
            file.write_text(text, encoding='utf-8')
            changed.append(file.relative_to(root).as_posix())
report = {'images': len(mapping), 'beforeBytes': sum(p.stat().st_size for p in mapping), 'afterBytes': sum(p.stat().st_size for p in mapping.values()), 'changedFiles': changed}
print(json.dumps(report, ensure_ascii=False, indent=2))
