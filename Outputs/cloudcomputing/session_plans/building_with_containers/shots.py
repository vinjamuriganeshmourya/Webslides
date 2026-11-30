"""Blur identifiers (rule 53), 2x Lanczos + light unsharp (R4). Originals kept in workflow/captures."""
import sys, os, shutil
from PIL import Image, ImageFilter
SRC = '/home/nxtwave/Desktop/webslides/Web-Slides/Outputs/cloudcomputing/session_plans/building_with_containers/tr_images'
KEEP = '/home/nxtwave/Desktop/webslides/Web-Slides/Outputs/cloudcomputing/workflow/captures/session19-originals-2026-11-27'
OUT = sys.argv[1]
os.makedirs(KEEP, exist_ok=True); os.makedirs(OUT, exist_ok=True)
SHOTS = {
  'img-000.png': ('tr27-remote-ssh-palette.png', [(194, 84, 110, 24)]),
  'img-001.png': ('tr27-ssh-config.png', [(156, 150, 152, 24), (220, 175, 152, 24), (325, 200, 78, 24), (82, 126, 80, 22)]),
  'img-002.png': ('tr28-explorer-files.png', [(136, 22, 120, 22)]),
  'img-003.png': ('tr28-docker-ps-curl.png', [(8, 15, 790, 25), (76, 41, 214, 22), (76, 151, 214, 22), (76, 261, 214, 22), (16, 107, 138, 22)]),
  'img-004.png': ('tr29-ecr-image-v1.png', [(1098, 374, 140, 26)]),
  'img-005.png': ('tr30-browser-page.png', []),
}
for src, (name, boxes) in SHOTS.items():
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    shutil.copy(os.path.join(SRC, src), os.path.join(KEEP, name))
    for (x, y, w, h) in boxes:
        reg = im.crop((x, y, x + w, y + h)).filter(ImageFilter.GaussianBlur(7))
        im.paste(reg, (x, y))
    big = im.resize((im.width * 2, im.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    big.save(os.path.join(OUT, name), optimize=True)
    print(name, big.size)
