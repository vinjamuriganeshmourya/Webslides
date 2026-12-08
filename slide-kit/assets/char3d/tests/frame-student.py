"""Frames the student's front figure for tests/compare.mjs.

    python3 -I tests/frame-student.py

The turnaround sheet's front figure is small (soles on row 560, centre column 121.5, 0.317 cm per pixel).
compare.mjs renders at the first character's framing: 1086 x 1448, 1350/165 px per cm, soles on a given row.
This scales the figure to that framing (soles on row 1400, centre on column 543) on white and writes
compare/student/reference-front.png. Nothing is traced: the picture is only set beside the render.
"""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent.parent
SRC = HERE / 'Tech Student Character Turnaround Sheet.png'
OUT = HERE / 'compare' / 'student' / 'reference-front.png'
CM_PER_PX, SOLE_ROW, CX = 0.317, 560, 121.5
PX_PER_CM, W, H, SOLE, CX_OUT = 1350 / 165, 1086, 1448, 1400, 543

sheet = Image.open(SRC).convert('RGB')
crop = sheet.crop((10, 0, 233, 600))                      # the front figure only (the back view's arm starts at 234)
k = CM_PER_PX * PX_PER_CM
fig = crop.resize((round(crop.width * k), round(crop.height * k)), Image.LANCZOS)
canvas = Image.new('RGB', (W, H), 'white')
canvas.paste(fig, (round(CX_OUT - (CX - 10) * k), round(SOLE - SOLE_ROW * k)))
OUT.parent.mkdir(parents=True, exist_ok=True)
canvas.save(OUT)
print(OUT, canvas.size)
