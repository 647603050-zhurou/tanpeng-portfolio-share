from argparse import ArgumentParser
from pathlib import Path
import json
import shutil

from PIL import Image, ImageOps

root = Path(__file__).resolve().parent
parser = ArgumentParser(description='Prepare the V3 image sizes from V2 portfolio assets.')
parser.add_argument('source', type=Path, help='Path to the V2 portfolio source directory')
source = parser.parse_args().source.resolve()
data = json.loads((root / 'content.json').read_text(encoding='utf-8'))
files = {'portrait.webp', 'projects/baobao-space-1.webp', 'projects/mozuofang-keyvisual.webp',
         'luoxiaofen/luoxiaofen-67.webp', 'sports/cover-display.webp'}
for project in data['projects']:
    if project['title'] != '鲍堡芝':
        files.add(project['hero'])
    files.update(image['file'] for chapter in project['chapters'] for image in chapter['images'])
    files.update(image['file'] for image in project['gallery'])

metadata = {}
for name in sorted(files):
    actual = source / name
    with Image.open(actual) as original:
        image = ImageOps.exif_transpose(original).convert('RGB')
        width, height = image.size
        sizes = sorted({min(width, 840), min(width, 1560)})
        metadata[name] = {'width': width, 'height': height, 'sizes': sizes}
        for display_width in sizes:
            display_height = round(height * display_width / width)
            output = root / 'dist' / 'media' / str(display_width) / name
            output.parent.mkdir(parents=True, exist_ok=True)
            if not output.exists() or actual.stat().st_mtime > output.stat().st_mtime:
                image.resize((display_width, display_height), Image.Resampling.LANCZOS).save(
                    output, format='WEBP', quality=84, method=5)
    if name != 'portrait.webp':
        output = root / 'dist' / 'media' / 'full' / name
        output.parent.mkdir(parents=True, exist_ok=True)
        if not output.exists() or actual.stat().st_mtime > output.stat().st_mtime:
            shutil.copy2(actual, output)

(root / 'media-manifest.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'{len(metadata)} source images prepared')
