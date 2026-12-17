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

def recolor(image, color, direction):
    """Dibuja una bata de píxeles continuos, con solapas, bolsillos y sombras."""
    source = image.convert("RGBA")
    result = source.copy()
    target = tuple(bytes.fromhex(color[1:]))
    def shade(factor, white=0):
        return tuple(min(255, round(c * factor * (1-white) + 255*white)) for c in target) + (255,)
    dark, shadow, base, light = shade(.48), shade(.70), shade(.94), shade(1, .25)
    white, linen = (246, 239, 228, 255), (193, 187, 178, 255)
    layer = Image.new("RGBA", source.size)
    pen = ImageDraw.Draw(layer)
    if direction in ("frente", "espalda"):
        pen.polygon([(13,29),(20,29),(23,31),(26,35),(23,36),(22,39),(23,41),
                     (19,41),(17,39),(15,41),(10,41),(11,36),(8,35),(10,31)], fill=base)
        pen.polygon([(10,32),(12,31),(12,36),(11,39),(14,40),(15,41),(10,41),(11,36),(8,35)], fill=shadow)
        pen.polygon([(22,31),(24,33),(26,35),(23,36),(22,39),(23,41),(20,41),(21,38)], fill=shadow)
        pen.line([(11,32),(12,31),(14,30)], fill=light)
        pen.line([(20,30),(22,31),(24,33)], fill=light)
        if direction == "frente":
            pen.polygon([(15,29),(18,29),(19,31),(18,37),(16,39),(14,32)], fill=linen)
            pen.polygon([(15,30),(18,30),(17,36),(16,37)], fill=white)
            pen.polygon([(13,29),(15,30),(16,34),(14,33),(13,32),(14,31)], fill=light)
            pen.polygon([(19,29),(21,30),(20,32),(21,33),(18,35),(19,31)], fill=light)
            pen.line([(18,35),(18,39)], fill=dark)
            pen.line([(11,36),(14,36)], fill=dark)
            pen.line([(11,37),(13,37)], fill=light)
            pen.line([(20,36),(22,36)], fill=dark)
            pen.line([(20,37),(22,37)], fill=light)
            pen.point((19,35), fill=white)
            pen.point((19,38), fill=white)
        else:
            pen.line([(13,31),(20,31)], fill=light)
            pen.line([(12,35),(21,35)], fill=shadow)
            pen.line([(16,37),(16,39)], fill=shadow)
    else:
        pen.polygon([(14,29),(19,29),(21,31),(22,35),(21,39),(22,41),(12,41),(12,37),(13,33)], fill=base)
        pen.polygon([(19,30),(21,32),(22,35),(20,38),(22,41),(18,41),(19,37)], fill=shadow)
        pen.line([(14,31),(16,30),(19,31)], fill=light)
        pen.polygon([(13,31),(15,30),(15,33),(14,35),(13,34)], fill=light)
        pen.line([(13,37),(16,37)], fill=dark)
        pen.line([(13,38),(15,38)], fill=light)
        if direction == "derecha":
            layer = layer.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    lp, sp, rp = layer.load(), source.load(), result.load()
    for y in range(source.height):
        for x in range(source.width):
            if not lp[x,y][3] or not sp[x,y][3]:
                continue
            r,g,b,a = sp[x,y]
            # Conserva las manos y el contorno exterior del sprite original.
            skin = r-g > 24 and r-b > 34
            # Las manos y el cuello conservan su color. El torso recibe
            # píxeles sólidos de tela, incluidos sus tonos oscuros.
            if skin and (y <= 31 or
                         (direction in ("frente", "espalda") and (x <= 10 or x >= 23) and y <= 38) or
                         (direction == "izquierda" and 16 <= x <= 21 and 33 <= y <= 38) or
                         (direction == "derecha" and 12 <= x <= 17 and 33 <= y <= 38)):
                continue
            if any(not sp[nx,ny][3] for nx,ny in ((x-1,y),(x+1,y),(x,y-1),(x,y+1))
                   if 0 <= nx < source.width and 0 <= ny < source.height):
                continue
            rp[x,y] = lp[x,y]
    counts = Counter(result.getdata())
    protected = {dark, shadow, base, light, white, linen}
    while len(counts) > 24:
        opaque = [p for p in counts if p[3] and p not in protected]
        choices = [(a,b) for a in opaque for b in counts if b[3] and a != b]
        a,b = min(choices, key=lambda pair: counts[pair[0]] *
                  sum((pair[0][i]-pair[1][i])**2 for i in range(3)))
        pixels = result.load()
        for y in range(result.height):
            for x in range(result.width):
                if pixels[x,y] == a:
                    pixels[x,y] = b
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
