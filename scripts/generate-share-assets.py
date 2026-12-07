"""Generate share assets from the project's built Patola tile and favicon SVG.
Requires Pillow and a prior npm run build:lib; fonts are local system fonts.
"""
from pathlib import Path
import json, re, subprocess
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent.parent
assets = root / 'public'
pkg = json.loads((root / 'package.json').read_text(encoding='utf-8'))
node = "const m=await import('./dist-lib/styles/patola.js');let s=m.patolaStyle;let o={};for(const c of s.controls)o[c.key]=c.defaultValue;console.log(JSON.stringify(s.render(o,s.presets[0])))"
raw = subprocess.run(['node', '--input-type=module', '-e', node], cwd=root, text=True, capture_output=True, check=True)
tile = json.loads(raw.stdout)
xml = ET.fromstring('<svg>' + tile['tile'] + '</svg>')
S = 3
size = tile['size']
canvas = Image.new('RGBA', (size * S, size * S), (0,0,0,0))

def coord(value): return round(float(value) * S)
def color(value, opacity=1):
    from PIL import ImageColor
    if not value or value == 'none': return None
    rgb = ImageColor.getrgb(value)
    return (*rgb[:3], round(255 * float(opacity)))
for element in xml:
    a = element.attrib; tag = element.tag
    layer = Image.new('RGBA', canvas.size, (0,0,0,0)); draw = ImageDraw.Draw(layer)
    fill = color(a.get('fill', 'none'), a.get('opacity', 1)); stroke = color(a.get('stroke'), a.get('opacity', 1))
    width = max(1, coord(a.get('stroke-width', 1)))
    if tag == 'rect':
        x, y = coord(a.get('x', 0)), coord(a.get('y', 0)); draw.rectangle((x,y,x+coord(a['width']),y+coord(a['height'])), fill=fill, outline=stroke, width=width)
    elif tag == 'circle':
        x,y,r = coord(a['cx']),coord(a['cy']),coord(a['r']); draw.ellipse((x-r,y-r,x+r,y+r), fill=fill, outline=stroke, width=width)
    elif tag == 'polygon':
        points = [coord(n) for n in re.findall(r'-?\d+(?:\.\d+)?',a['points'])]; pairs=list(zip(points[::2],points[1::2])); draw.polygon(pairs,fill=fill)
        if stroke: draw.line(pairs+[pairs[0]],fill=stroke,width=width,joint='curve')
    elif tag == 'path' and stroke:
        tokens=re.findall(r'[ML]|-?\d+(?:\.\d+)?',a['d']); i=0; current=None
        while i < len(tokens):
            command=tokens[i]; i+=1; point=(coord(tokens[i]),coord(tokens[i+1])); i+=2
            if command=='L' and current is not None: draw.line((current,point),fill=stroke,width=width)
            current=point
    canvas=Image.alpha_composite(canvas,layer)
pattern=canvas.resize((size,size),Image.Resampling.LANCZOS).convert('RGB')
# Rasterise the simple geometric logo directly from the same SVG shapes.
root_svg=ET.parse(assets/'favicon.svg').getroot(); scale=6
icon=Image.new('RGBA',(64*scale,64*scale),(0,0,0,0))
for el in root_svg:
    a=el.attrib; tag=el.tag.split('}')[-1]; layer=Image.new('RGBA',icon.size,(0,0,0,0)); d=ImageDraw.Draw(layer)
    def c(v): return round(float(v)*scale)
    f=color(a.get('fill','none'),a.get('opacity',1)); st=color(a.get('stroke'),a.get('opacity',1)); w=max(1,c(a.get('stroke-width',1)))
    if tag=='rect':
        x,y=c(a.get('x',0)),c(a.get('y',0)); d.rounded_rectangle((x,y,x+c(a['width']),y+c(a['height'])),radius=c(a.get('rx',0)),fill=f,outline=st,width=w)
    elif tag=='circle':
        x,y,r=c(a['cx']),c(a['cy']),c(a['r']); d.ellipse((x-r,y-r,x+r,y+r),fill=f,outline=st,width=w)
    elif tag=='ellipse':
        x,y,rx,ry=c(a['cx']),c(a['cy']),c(a['rx']),c(a['ry']); d.ellipse((x-rx,y-ry,x+rx,y+ry),fill=f,outline=st,width=w)
        match=re.search(r'rotate\((-?[\d.]+)',a.get('transform',''))
        if match: layer=layer.rotate(-float(match.group(1)),center=(x,y),resample=Image.Resampling.BICUBIC)
    elif tag=='polygon':
        numbers=[c(v) for v in re.findall(r'-?\d+(?:\.\d+)?',a['points'])]; pts=list(zip(numbers[::2],numbers[1::2])); d.polygon(pts,fill=f)
        if st: d.line(pts+[pts[0]],fill=st,width=w,joint='curve')
    icon=Image.alpha_composite(icon,layer)
for n,filename in [(32,'favicon-32.png'),(180,'apple-touch-icon.png'),(192,'icon-192.png'),(512,'icon-512.png')]:
    icon.resize((n,n),Image.Resampling.LANCZOS).save(assets/filename,optimize=True)

art=Image.new('RGB',(1200,630),'#f3f1ec'); start=660
for y in range(0,630,size):
    for x in range(start,1200,size): art.paste(pattern,(x,y))
draw=ImageDraw.Draw(art)
font='C:/Windows/Fonts/georgia.ttf'; mono='C:/Windows/Fonts/consola.ttf'
mark = icon.resize((72,72), Image.Resampling.LANCZOS)
art.paste(mark, (64,64), mark)
heading_font = ImageFont.truetype(font,84)
draw.text((64,160),'Kalanaksh',font=heading_font,fill='#272822',anchor='lt')
draw.text((64,235),'Studio',font=heading_font,fill='#272822',anchor='lt')
draw.rectangle((64,320,111,322),fill='#e5a93b')
tagline_font = ImageFont.truetype(font,36)
draw.text((64,344),"Gujarat\u2019s textile patterns",font=tagline_font,fill='#595a54',anchor='lt')
draw.text((64,388),'as a web library.',font=tagline_font,fill='#595a54',anchor='lt')
command = f'npm i {pkg["name"]}'
command_font = ImageFont.truetype(mono,26)
command_width = int(draw.textlength(command,font=command_font))
command_height = draw.textbbox((0,0),command,font=command_font,anchor='lt')[3]
pill_bottom = 566
pill_top = pill_bottom - command_height - 28
draw.rounded_rectangle((64,pill_top,64+command_width+40,pill_bottom),radius=12,fill='#eae7e0',outline='#d5d1c7',width=1)
draw.text((84,pill_top+14),command,font=command_font,fill='#272822',anchor='lt')
art.save(assets/'og.png',optimize=True)

print('og.png', (assets/'og.png').stat().st_size, 'bytes')
