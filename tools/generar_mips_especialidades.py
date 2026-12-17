"""Genera batas de especialidad sobre los sprites originales sin alterar sus siluetas."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "dist/art/mips"
OUT = ROOT / "dist/art/mips-especialidad"
SPECIALTIES = {
    "cirugia": ("Cirugía", "#d52d35"),
    "ginecologia": ("Ginecología", "#ed78ab"),
    "pediatria": ("Pediatría", "#287bdc"),
    "medicina_interna": ("Medicina interna", "#279950"),
}
IDS = [f"mip_{n}_{sex}" for n in range(1, 5) for sex in ("masculino", "femenino")]
DIRECTIONS = ("frente", "espalda", "izquierda", "derecha")

def coat_pixel(x, y, rgba, direction):
    r, g, b, a = rgba
    if not a or not 29 <= y <= 40:
        return False
    # Conserva la camisa blanca visible entre las solapas.
    if direction == "frente" and 15 <= x <= 18:
        return False
    return min(r, g, b) >= 135 and max(r, g, b) - min(r, g, b) <= 40

def recolor(image, color, direction):
    target = tuple(bytes.fromhex(color[1:]))
    result = image.convert("RGBA")
    pixels = result.load()
    for y in range(result.height):
        for x in range(result.width):
            rgba = pixels[x, y]
            if coat_pixel(x, y, rgba, direction):
                light = sum(rgba[:3]) / 3
                shade = max(.60, min(1.13, .60 + (light - 135) / 120 * .53))
                pixels[x, y] = (*[min(255, round(c * shade)) for c in target], 255)
    # Reduce los tonos menos frecuentes entre colores cercanos para respetar
    # la paleta de 24 colores del juego.
    counts = Counter(result.getdata())
    while len(counts) > 24:
        opaque = [p for p in counts if p[3]]
        a, b = min(((a, b) for a in opaque for b in opaque if a != b),
                   key=lambda pair: min(counts[pair[0]], counts[pair[1]]) *
                   sum((pair[0][i] - pair[1][i]) ** 2 for i in range(3)))
        if counts[a] > counts[b]:
            a, b = b, a
        pixels = result.load()
        for y in range(result.height):
            for x in range(result.width):
                if pixels[x, y] == a:
                    pixels[x, y] = b
        counts[b] += counts.pop(a)
    return result

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for spec, (label, color) in SPECIALTIES.items():
        atlas = Image.new("RGBA", (34 * 4, 50 * 24))
        for row, mip in enumerate(IDS):
            for col, direction in enumerate(DIRECTIONS):
                for frame in range(1, 4):
                    src = BASE / mip / f"{direction}_{frame}.png"
                    with Image.open(src) as image:
                        sprite = recolor(image, color, direction)
                        assert len(set(sprite.getdata())) <= 24
                        atlas.paste(sprite, (col * 34, (row * 3 + frame - 1) * 50))
        atlas.save(OUT / f"{spec}.png", optimize=True)
    manifest = ROOT / "sprite-manifest.json"
    data = json.loads(manifest.read_text())
    data["humanoids"] = [a for a in data["humanoids"] if not a["file"].startswith("mips-especialidad/")]
    data["atlases"] = [{"file": f"mips-especialidad/{spec}.png", "cellWidth": 34,
                         "cellHeight": 50, "columns": 4, "rows": 24,
                         "mips": IDS, "directions": list(DIRECTIONS), "frames": 3}
                        for spec in SPECIALTIES]
    manifest.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    make_sheet()

def make_sheet():
    font_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    font = ImageFont.truetype(font_path, 15)
    bold = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
    sheet = Image.new("RGB", (760, 1090), "#18283d")
    draw = ImageDraw.Draw(sheet)
    draw.text((20, 14), "POKENARM · MIP de especialidades", font=bold, fill="#ffe2a0")
    for col, (spec, (label, _)) in enumerate(SPECIALTIES.items()):
        draw.text((140 + col * 154, 51), label, font=font, fill="#fff4df")
    for row, mip in enumerate(IDS):
        y = 83 + row * 125
        label = mip.split("_")
        draw.text((12, y + 42), f"MIP {label[1]}", font=bold, fill="#fff4df")
        draw.text((12, y + 68), label[2].capitalize(), font=font, fill="#b9cbd8")
        for col, spec in enumerate(SPECIALTIES):
            x = 130 + col * 154
            draw.rounded_rectangle((x, y, x + 147, y + 119), radius=5, fill="#30465b")
            for offset, direction in [(4, "frente"), (76, "espalda")]:
                with Image.open(OUT / f"{spec}.png") as atlas:
                    col_index = DIRECTIONS.index(direction)
                    row_index = IDS.index(mip) * 3 + 1
                    image = atlas.crop((col_index*34, row_index*50, (col_index+1)*34, (row_index+1)*50))
                    image = image.resize((68, 100), Image.Resampling.NEAREST)
                    sheet.paste(image, (x + offset, y + 7), image)
    sheet.save(ROOT / "assets/mips_especialidades/vista_general.png", optimize=True)

if __name__ == "__main__":
    main()
