# Renders every icons/cursor-*.svg to a 32x32 PNG next to it, plus a preview sheet in tests/out/cursors.png.
# Edit the .svg files, then run: python3 tests/cursors.py
import asyncio,glob,os,pathlib
from playwright.async_api import async_playwright
HERE=pathlib.Path(__file__).resolve().parent;ROOT=HERE.parent;OUT=HERE/'out';OUT.mkdir(exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'],executable_path=os.environ.get('CHROME') or None)
        pg=await b.new_page(viewport={'width':64,'height':64})
        svgs={}
        for f in sorted(glob.glob(str(ROOT/'icons/cursor-*.svg'))):
            svg=open(f).read();svgs[pathlib.Path(f).stem]=svg
            await pg.set_content(f'<html><body style="margin:0;background:transparent">{svg}</body></html>')
            await (await pg.query_selector('svg')).screenshot(path=f[:-4]+'.png',omit_background=True)
        big=''.join(f'<div style="display:inline-block;margin:8px;text-align:center;font:12px sans-serif">{s.replace(chr(34)+"32"+chr(34),chr(34)+"96"+chr(34))}<br>{k}</div>' for k,s in svgs.items())
        pg2=await b.new_page(viewport={'width':560,'height':300})
        await pg2.set_content(f'<div style="background:#0b0c0e;color:#ccc;padding:6px">{big}</div><div style="background:#fffaf0;padding:6px">{big}</div>')
        await pg2.screenshot(path=str(OUT/'cursors.png'));await b.close()
asyncio.run(main())
