"""Rapho final touches: all original art, drawn from the story's ideas rather than copied from it.

Writes
  assets/avatars/rapho-blade.svg, rapho-sun.svg   the crew's laughing sun figurehead (night / day)
  assets/brand/rapho-snail.svg                    the snail-phone crest for the top-left logo
  assets/brand/katana-{pale,crimson,black,lilac}.svg   the four katanas laid along card edges
  assets/brand/katana-sheath.svg                  a sheathed katana for section dividers
  assets/icons-rapho/<page>.svg                   one nav icon per page (Log Pose, chest, pouch, wheel...)
  assets/flags-rapho/<page>.svg                   one original skull flag per page
and edits the emblem of rank emblems 01-06 and 08 in assets/ranks/rapho (the frame from the
Second Run pack is kept). Run tools/build-art.py afterwards.
"""
import math, os, re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
A = ROOT / 'assets'
def w(p, s):
    p = A / p; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(s)
f = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')

# ------------------------------------------------------------------ the figurehead avatar
def rays(cx, cy, r0, r1, n, w0, fill, stroke, cls='fh-rays'):
    out = []
    for k in range(n):
        a = 2 * math.pi * k / n - math.pi / 2
        ro = r1 if k % 2 == 0 else r1 - 4
        p1 = (cx + r0 * math.cos(a - w0), cy + r0 * math.sin(a - w0))
        p2 = (cx + ro * math.cos(a), cy + ro * math.sin(a))
        p3 = (cx + r0 * math.cos(a + w0), cy + r0 * math.sin(a + w0))
        out.append(f'M{f(p1[0])} {f(p1[1])}L{f(p2[0])} {f(p2[1])}L{f(p3[0])} {f(p3[1])}Z')
    return f'<path class="{cls}" d="{"".join(out)}" fill="{fill}" stroke="{stroke}" stroke-width="1.4" stroke-linejoin="round"/>'

def puff(x, y, s, fill, stroke, cls='fh-puff'):
    return (f'<g class="{cls}" transform="translate({f(x)} {f(y)}) scale({f(s)})"><path d="M-9 3a5 5 0 0 1 3-8 6 6 0 0 1 11-1 5 5 0 0 1 4 9z" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="1.3" stroke-linejoin="round"/></g>')

def figurehead(form):
    sun = form == 'sun'
    bg = ('<radialGradient id="fhb{0}" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#7c4ddb"/><stop offset=".6" stop-color="#3b1a78"/><stop offset="1" stop-color="#140827"/></radialGradient>' if sun else
          '<radialGradient id="fhb{0}" cx=".7" cy=".2" r=".9"><stop offset="0" stop-color="#16402a"/><stop offset=".55" stop-color="#0a1a12"/><stop offset="1" stop-color="#020604"/></radialGradient>').format(form)
    face = ('<radialGradient id="fhf{0}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f6dfb4"/><stop offset="1" stop-color="#d9a866"/></radialGradient>' if sun else
            '<radialGradient id="fhf{0}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#8a6240"/><stop offset=".7" stop-color="#5a3c24"/><stop offset="1" stop-color="#2e1d10"/></radialGradient>').format(form)
    wood = ('<linearGradient id="fhw{0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c58b52"/><stop offset="1" stop-color="#6e4422"/></linearGradient>' if sun else
            '<linearGradient id="fhw{0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a301b"/><stop offset="1" stop-color="#1a0f07"/></linearGradient>').format(form)
    ink = '#2a1450' if sun else '#020a05'
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" class="mhap-av av-rapho{"-s" if sun else ""} rp-fh" data-form="{form}">',
         f'<defs>{bg}{face}{wood}<clipPath id="fhc{form}"><circle cx="48" cy="48" r="46"/></clipPath></defs>',
         f'<circle cx="48" cy="48" r="46" fill="url(#fhb{form})"/>', f'<g clip-path="url(#fhc{form})">']
    if sun:
        s.append('<g class="fh-glow"><circle cx="48" cy="44" r="34" fill="#fff" opacity=".10"/><circle cx="48" cy="44" r="27" fill="#fff" opacity=".10"/></g>')
        s += [puff(14, 30, 1.1, '#f4efff', '#7c5cc4'), puff(82, 26, .9, '#f4efff', '#7c5cc4'), puff(10, 66, 1.3, '#ffffff', '#7c5cc4'), puff(86, 64, 1.2, '#ffffff', '#7c5cc4')]
    else:
        s.append('<path d="M72 12a10 10 0 1 0 8 16 8 8 0 1 1-8-16z" fill="#e9fff1" opacity=".9"/>')
        s.append('<g fill="#c8ffe0"><circle cx="18" cy="18" r=".9"/><circle cx="28" cy="10" r=".7"/><circle cx="84" cy="44" r=".8"/><circle cx="12" cy="40" r=".6"/></g>')
    # sea and prow
    s.append(f'<path d="M0 80q8-4 16 0t16 0 16 0 16 0 16 0 16 0V96H0z" fill="{"#5b34b0" if sun else "#06261a"}" opacity=".9"/>')
    s.append(f'<path d="M14 98C22 82 34 74 48 72c14 2 26 10 34 26z" fill="url(#fhw{form})" stroke="{ink}" stroke-width="1.6"/>')
    s.append(f'<path d="M24 90c8-8 16-11 24-12m0 0c8 1 16 4 24 12" fill="none" stroke="{ink}" stroke-width=".9" opacity=".55"/>')
    if not sun:  # a sheathed katana laid across the prow
        s.append('<g class="fh-blade"><path d="M18 80 76 70" stroke="#0b1a12" stroke-width="5" stroke-linecap="round"/>'
                 '<path d="M18 80 58 73" stroke="#1d5c3a" stroke-width="3.2" stroke-linecap="round"/>'
                 '<path d="M60 72.6 76 70" stroke="#e9fff1" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="1.6 1.2"/>'
                 '<ellipse cx="59" cy="72.8" rx="1.6" ry="3.6" fill="#c9a227" stroke="#000" stroke-width=".6" transform="rotate(-10 59 72.8)"/></g>')
    # rays and face
    s.append(rays(48, 44, 18, 31, 14, .2, '#c9b2ff' if sun else '#1f4a33', ink))
    s.append('<g class="fh-face">')
    s.append(f'<circle cx="48" cy="44" r="18.5" fill="url(#fhf{form})" stroke="{ink}" stroke-width="2"/>')
    s.append(f'<path d="M34 38c2-9 10-13 14-13s12 4 14 13" fill="none" stroke="{ink}" stroke-width=".9" opacity=".35"/>')  # carved brow line
    if sun:
        s.append(f'<path d="M37 40q4.5-5 9 0M50 40q4.5-5 9 0" fill="none" stroke="{ink}" stroke-width="2.4" stroke-linecap="round"/>')
        s.append('<circle cx="36" cy="48" r="3" fill="#ff8fb8" opacity=".55"/><circle cx="60" cy="48" r="3" fill="#ff8fb8" opacity=".55"/>')
        s.append(f'<path class="fh-laugh" d="M37 47.5Q48 64 59 47.5z" fill="#3a1020" stroke="{ink}" stroke-width="1.6" stroke-linejoin="round"/>')
        s.append('<path d="M38.6 48.4Q48 52.6 57.4 48.4L56.6 50.6Q48 54.6 39.4 50.6z" fill="#fff"/>')
        s.append('<path d="M43 56.6q5-3.4 10 0q-5 3-10 0z" fill="#ff7a9c"/>')
    else:
        s.append('<path d="M37 40.5l8 1.4M59 40.5l-8 1.4" stroke="#020a05" stroke-width="2.2" stroke-linecap="round"/>')
        s.append('<g class="fh-eye"><circle cx="41.5" cy="42.6" r="1.5" fill="#5bff9e"/><circle cx="54.5" cy="42.6" r="1.5" fill="#5bff9e"/></g>')
        s.append('<path d="M41 52.5q8 3.8 15-1.4" fill="none" stroke="#020a05" stroke-width="2" stroke-linecap="round"/>')
        s.append('<path d="M60 31l-5 8" stroke="#020a05" stroke-width="1" opacity=".6"/>')  # an old nick in the wood
    s.append('</g></g>')
    s.append(f'<circle cx="48" cy="48" r="46" fill="none" stroke="{"#e6dcff" if sun else "#3ddc84"}" stroke-width="2"/></svg>')
    return ''.join(s)

w('avatars/rapho-blade.svg', figurehead('blade'))
w('avatars/rapho-sun.svg', figurehead('sun'))

# ------------------------------------------------------------------ the snail phone crest
def spiral(cx, cy, turns, r1, step=0.18):
    pts, t = [], 0.0
    while t <= turns * 2 * math.pi:
        r = r1 * t / (turns * 2 * math.pi)
        pts.append((cx + r * math.cos(t + math.pi), cy + r * math.sin(t + math.pi)))
        t += step
    return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts)

def coil(x0, y0, x1, y1, n, amp):
    pts = []
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L
    for k in range(n * 8 + 1):
        t = k / (n * 8); o = amp * math.sin(t * n * 2 * math.pi)
        pts.append((x0 + dx * t + nx * o, y0 + dy * t + ny * o))
    return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts)

def snail(pfx='sn'):
    return (f'<defs><linearGradient id="{pfx}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f0ff"/><stop offset="1" stop-color="#bfa4f5"/></linearGradient>'
            f'<radialGradient id="{pfx}s" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#8b5cf6"/><stop offset=".6" stop-color="#4c1d95"/><stop offset="1" stop-color="#1e0a45"/></radialGradient>'
            f'<linearGradient id="{pfx}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8bf0b6"/><stop offset=".5" stop-color="#22a35a"/><stop offset="1" stop-color="#0b3d22"/></linearGradient></defs>'
            # foot and head
            f'<path d="M5 52c0-6 8-8 18-8h20c5 0 7-4 7-10V22c0-6 4-9 8-7 3 2 3.4 7 1.4 12L57 40c-1 8-5 14-13 14H9c-3 0-4-1-4-2z" fill="url(#{pfx}b)" stroke="#1b0b3a" stroke-width="2.4" stroke-linejoin="round"/>'
            f'<path d="M52 17 47 6M57 16l2-11" stroke="#1b0b3a" stroke-width="4.4" stroke-linecap="round"/><path d="M52 17 47 6M57 16l2-11" stroke="#e6dcff" stroke-width="2.2" stroke-linecap="round"/>'
            f'<g class="sn-eyes"><circle cx="47" cy="5.6" r="3.4" fill="#fff" stroke="#1b0b3a" stroke-width="1.6"/><circle cx="59" cy="4.6" r="3.4" fill="#fff" stroke="#1b0b3a" stroke-width="1.6"/>'
            f'<circle cx="47.8" cy="6" r="1.5" fill="#1b0b3a"/><circle cx="59.8" cy="5" r="1.5" fill="#1b0b3a"/></g>'
            f'<path d="M51.4 28q3 2.4 6-.6" fill="none" stroke="#1b0b3a" stroke-width="1.8" stroke-linecap="round"/>'
            # the shell
            f'<circle cx="27" cy="31" r="17" fill="url(#{pfx}s)" stroke="#1b0b3a" stroke-width="2.6"/>'
            f'<path d="{spiral(27, 31.4, 2.4, 13)}" fill="none" stroke="#f5c542" stroke-width="2" stroke-linecap="round"/>'
            f'<ellipse cx="20" cy="22" rx="5" ry="3" fill="#fff" opacity=".22" transform="rotate(-30 20 22)"/>'
            # the cord and the handset
            f'<path d="{coil(38, 12.5, 44, 27, 5, 1.7)}" fill="none" stroke="#1b0b3a" stroke-width="1.4"/>'
            f'<g class="sn-hand"><path d="M11 12.6Q24 7 38 11" fill="none" stroke="#062b17" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M11 12.6Q24 7 38 11" fill="none" stroke="url(#{pfx}h)" stroke-width="3.8" stroke-linecap="round"/>'
            f'<ellipse cx="10.5" cy="13.4" rx="4" ry="3" fill="url(#{pfx}h)" stroke="#062b17" stroke-width="1.4"/>'
            f'<ellipse cx="38.4" cy="11.6" rx="4" ry="3" fill="url(#{pfx}h)" stroke="#062b17" stroke-width="1.4"/>'
            f'<path d="M15 10.6Q24 7 34 9" fill="none" stroke="#fff" stroke-width=".9" opacity=".7"/></g>')

w('brand/rapho-snail.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="rp-snail">{snail()}</svg>')

# ------------------------------------------------------------------ the four katanas (and a sheathed one)
KAT = {  # blade, edge, wrap, guard, sheath-mouth
    'pale':    ('#eef2fa', '#ffffff', '#f4f4f4', '#c9a227', '#2b2b30'),
    'crimson': ('#dfe3ea', '#ffffff', '#b3122e', '#2a2a2a', '#7a0d1f'),
    'black':   ('#16161b', '#9aa3b2', '#0d0d10', '#4a3b1a', '#000000'),
    'lilac':   ('#e8e4f4', '#ffffff', '#8b6fd6', '#d9b25a', '#3a2466'),
}
def katana(k):
    bl, ed, wr, gd, _ = KAT[k]
    # horizontal, hilt on the left, a gentle curve; 300 x 18
    wrap = ''.join(f'<path d="M{10+i*7} 6.2l3.5 5.6M{13.5+i*7} 6.2l-3.5 5.6" stroke="{"#000" if k!="black" else "#4a4a55"}" stroke-width=".7" opacity=".55"/>' for i in range(7))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 18" preserveAspectRatio="xMinYMid meet">'
            f'<path d="M66 7.6Q180 3.6 296 1.2L298 2.6Q182 8.6 66 11.2z" fill="{bl}" stroke="{"#fff" if k=="black" else "#3a3f4a"}" stroke-width=".7"/>'
            f'<path d="M70 7.8Q182 4.2 294 1.8" fill="none" stroke="{ed}" stroke-width=".8" opacity=".9"/>'
            f'<path d="M66 7.6h8v3.6h-8z" fill="#c9cdd6"/>'
            f'<rect x="6" y="6" width="52" height="6" rx="2" fill="{wr}" stroke="#000" stroke-width=".8"/>{wrap}'
            f'<rect x="2" y="6.4" width="5" height="5.2" rx="1" fill="{gd}" stroke="#000" stroke-width=".6"/>'
            f'<ellipse cx="62" cy="9" rx="3.2" ry="8" fill="{gd}" stroke="#000" stroke-width=".8"/>'
            f'<ellipse cx="62" cy="9" rx="1.2" ry="4" fill="#000" opacity=".35"/></svg>')
for k in KAT: w(f'brand/katana-{k}.svg', katana(k))
w('brand/katana-sheath.svg',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 12" preserveAspectRatio="xMidYMid meet">'
  '<path d="M64 3.4Q180 1.6 294 3.4q4 2.6 0 5.2Q180 10.4 64 8.6z" fill="#0d0912" stroke="#66379b" stroke-width=".9"/>'
  '<path d="M120 3.4v5.2M126 3.2v5.6" stroke="#3ddc84" stroke-width="1.1"/>'
  '<rect x="6" y="3.6" width="52" height="4.8" rx="1.6" fill="#1d5c3a" stroke="#000" stroke-width=".7"/>'
  '<ellipse cx="61" cy="6" rx="2.6" ry="5.6" fill="#c9a227" stroke="#000" stroke-width=".7"/></svg>')

# ------------------------------------------------------------------ nav icons (24 x 24, line art in currentColor)
S = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'
def wheel(cx, cy, r, n=8):
    sp = ''.join(f'M{f(cx+r*.35*math.cos(2*math.pi*k/n))} {f(cy+r*.35*math.sin(2*math.pi*k/n))}L{f(cx+(r+2.6)*math.cos(2*math.pi*k/n))} {f(cy+(r+2.6)*math.sin(2*math.pi*k/n))}' for k in range(n))
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" {S}/><circle cx="{cx}" cy="{cy}" r="{f(r*.35)}" {S}/><path d="{sp}" {S}/>'
ICONS = {
 'dashboard':  f'<path d="M5 18h14v3H5z" {S}/><path d="M12 15v3" {S}/><circle cx="12" cy="9" r="6" {S}/><path d="M12 4.6l1.6 4.6L12 13.4l-1.6-4.2z" fill="currentColor"/>',
 'accounts':   f'<path d="M3 11h18v9H3z" {S}/><path d="M3 11q9-9 18 0" {S}/><path d="M12 11v9" {S}/><rect x="10" y="12.6" width="4" height="3.6" rx=".8" fill="currentColor"/>',
 'transactions': f'<path d="M8 7h8l-1.2 2.4C19 12 20 17 17 20H7c-3-3-2-8 2.2-10.6z" {S}/><path d="M9 7q3-3 6 0" {S}/><path d="M12.6 12.4c-2.6-.6-3 2-.6 2.4s2 3-.6 2.4M12 11.4v7.4" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
 'budget':     wheel(12, 12, 6),
 'family':     f'<path d="M3 15h18l-3 5H6z" {S}/><path d="M12 3v12" {S}/><path d="M12 4q6 4 0 9z" fill="currentColor" opacity=".85"/><path d="M12 6q-5 3 0 7" {S}/>',
 'familyview': f'<path d="M3.6 15.2l13-7.6 2 3.4-13 7.6z" {S}/><path d="M16.6 7.6l3-1.8 2 3.4-3 1.8M8.6 12.3l1.6 2.8" {S}/>',
 'cashflow':   f'<path d="M2 10q2.5-3 5 0t5 0 5 0 5 0M2 15q2.5-3 5 0t5 0 5 0 5 0M2 20q2.5-3 5 0t5 0 5 0 5 0" {S}/>',
 'recurring':  f'<path d="M12 3v2M7 17V12a5 5 0 0 1 10 0v5l2 2H5z" {S}/><circle cx="12" cy="21" r="1.4" fill="currentColor"/>',
 'goals':      f'<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z" {S}/><path d="M6 15q3-5 6-3t3-3" stroke="currentColor" stroke-width="1.3" stroke-dasharray="1.6 1.8" fill="none"/><path d="M15.6 7.4l3 3M18.6 7.4l-3 3" {S}/>',
 'debt':       f'<rect x="2.6" y="9" width="8" height="6" rx="3" {S}/><rect x="13.4" y="9" width="8" height="6" rx="3" {S}/><path d="M11.4 6.6l1.2 2M12.6 15.4l-1.2 2M8.6 5.6v1.6M15.4 16.8v1.6" {S}/>',
 'invest':     f'<ellipse cx="12" cy="18" rx="7" ry="2.6" {S}/><path d="M5 18v-3m14 3v-3" {S}/><ellipse cx="12" cy="15" rx="7" ry="2.6" {S}/><path d="M5 15v-3m14 3v-3" {S}/><ellipse cx="12" cy="11" rx="7" ry="2.6" {S}/><path d="M17 3l2 2 2-2" {S}/>',
 'plan':       f'<path d="M2 18h20M6 18a6 6 0 0 1 12 0" {S}/><path d="M12 6v2M5.6 9.6l1.4 1.4M18.4 9.6 17 11M3 14h2M19 14h2" {S}/><path d="M5 21h14" {S} opacity=".6"/>',
 'assistant':  f'<path d="M3 19c0-2 3-3 7-3h5c2 0 3-1 3-3V8c0-2 1.6-3 3-2.4 1 .6 1 2.4.4 4L20 15c-.4 3-2 5-5 5H4c-.6 0-1-.4-1-1z" {S}/><circle cx="10" cy="11" r="5" {S}/><path d="M10 11m0 0a1.6 1.6 0 1 1 1.6 1.6 3 3 0 0 1-3-3" stroke="currentColor" stroke-width="1.2" fill="none"/><path d="M19 6l-1-3M21 6l1-3" {S}/>',
 'famsettings': f'<circle cx="12" cy="12" r="9" {S}/><path d="M12 3l2 9-2 9-2-9zM3 12l9-2 9 2-9 2z" {S}/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
 'setup':      f'<circle cx="12" cy="12" r="8" {S}/><circle cx="12" cy="12" r="4.6" {S}/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><path d="M19.6 15c2 1 2.4 3 1.4 5" {S}/>',
}
for k, v in ICONS.items():
    w(f'icons-rapho/{k}.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" color="#3ddc84">{v}</svg>')

# ------------------------------------------------------------------ one original skull flag per page
WH = '#f4efe6'
def item(kind):
    """a long object drawn along the y axis from -11 to 11, in white"""
    st = f'stroke="{WH}" stroke-linecap="round" fill="none"'
    return {
     'katana':  f'<path d="M0-11q1.2 9 0 15" {st} stroke-width="1.6"/><path d="M-2.4 4h4.8" {st} stroke-width="1.4"/><path d="M0 4v7" {st} stroke-width="2.2"/>',
     'key':     f'<circle cx="0" cy="-8" r="2.6" {st} stroke-width="1.5"/><path d="M0-5.4V11M0 7h2.6M0 9.6h2" {st} stroke-width="1.5"/>',
     'quill':   f'<path d="M0 11V-2" {st} stroke-width="1.2"/><path d="M0-11c3 3 3 8 0 11-3-3-3-8 0-11z" fill="{WH}"/>',
     'oar':     f'<path d="M0-11V5" {st} stroke-width="1.5"/><path d="M0 4c2 1 2 6 0 7-2-1-2-6 0-7z" fill="{WH}"/>',
     'anchor':  f'<path d="M0-8V9M-4 6q4 6 8 0M-2.4-5h4.8" {st} stroke-width="1.5"/><circle cx="0" cy="-9.6" r="1.6" {st} stroke-width="1.3"/>',
     'spyglass':f'<path d="M0-11V-3" {st} stroke-width="2.4"/><path d="M0-3V4" {st} stroke-width="3"/><path d="M0 4V11" {st} stroke-width="3.6"/>',
     'mallet':  f'<path d="M0-6V11" {st} stroke-width="1.5"/><circle cx="0" cy="-8.4" r="2.8" fill="{WH}"/>',
    }[kind]
def skull(top):
    s = (f'<path d="M14 9a6 6 0 1 1 12 0c0 2-.8 3.4-2 4.2V15.6h-8v-2.4C14.8 12.4 14 11 14 9z" fill="{WH}" stroke="#000" stroke-width=".6"/>'
         '<circle cx="17.7" cy="9.4" r="1.6" fill="#0b0710"/><circle cx="22.3" cy="9.4" r="1.6" fill="#0b0710"/><path d="M20 11l-.8 1.6h1.6z" fill="#0b0710"/>'
         '<path d="M17.6 15.6v-1.6M20 15.6v-1.6M22.4 15.6v-1.6" stroke="#0b0710" stroke-width=".7"/>')
    if top == 'sun':
        s += ''.join(f'<path d="M{f(20+7.6*math.cos(a))} {f(9+7.6*math.sin(a))}L{f(20+10*math.cos(a))} {f(9+10*math.sin(a))}" stroke="#f5c542" stroke-width="1.3" stroke-linecap="round"/>'
                     for a in [math.radians(d) for d in (-160, -130, -105, -75, -50, -20)])
    else:  # a cloud cap
        s += f'<path d="M13.4 6.6a2.6 2.6 0 0 1 3-3 3.4 3.4 0 0 1 6-.6 2.8 2.8 0 0 1 4.4 3.4z" fill="#d9ccff" stroke="#000" stroke-width=".6"/>'
    return s
PAGES = ['dashboard', 'accounts', 'transactions', 'budget', 'family', 'familyview', 'cashflow', 'recurring', 'goals', 'debt', 'invest', 'plan', 'assistant', 'setup', 'famsettings']
ITEMS = ['katana', 'key', 'quill', 'oar', 'anchor', 'spyglass', 'mallet']
for i, pg in enumerate(PAGES):
    it, top = ITEMS[i % 7], ('sun' if i < 7 else 'cloud')
    cross = f'<g transform="translate(20 12.4) rotate(-38)">{item(it)}</g><g transform="translate(20 12.4) rotate(38)">{item(it)}</g>'
    w(f'flags-rapho/{pg}.svg',
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 28" class="rp-flagsvg">'
      '<path d="M3 1v27" stroke="#8a6240" stroke-width="2" stroke-linecap="round"/>'
      '<path class="fl-cloth" d="M4 2q9-2.4 18 0t18 0v20q-9 2.4-18 0t-18 0z" fill="#0b0710" stroke="#3a2a4a" stroke-width=".8"/>'
      f'<g transform="translate(2 0)">{cross}{skull(top)}</g></svg>')

# ------------------------------------------------------------------ rank emblems: new drawings inside the pack's frames
def emb(n, ink, fillg):
    """the drawing for rank n; ink is the stroke (gradient url, or #000 for the shadow copy)"""
    L = f'stroke="{ink}" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'
    T = f'stroke="{ink}" fill="none" stroke-width="1.3" stroke-linecap="round"'
    if n == 1:   # stowaway: a barrel with the lid popping, eyes peeking out
        eyes = '' if ink == '#000' else '<circle cx="28.6" cy="31.6" r="1.3" fill="#eafff2"/><circle cx="34.6" cy="31.6" r="1.3" fill="#eafff2"/>'
        return (f'<path d="M21.6 31Q19.6 39.5 21.6 48H42.4Q44.4 39.5 42.4 31" {L}/><path d="M21.6 48H42.4" {L}/>'
                f'<path d="M20.6 36.4Q32 38.4 43.4 36.4M20.6 43Q32 45 43.4 43" {T}/><path d="M27 31.4v16.4M37 31.4v16.4" {T} opacity=".6"/>'
                f'<ellipse cx="32" cy="31" rx="10.6" ry="2.6" {L}/>{eyes}'
                f'<g transform="rotate(-24 24 25)"><ellipse cx="32" cy="23" rx="10" ry="2.4" {L}/><path d="M23 23v2.2M41 23v2.2" {T}/></g>'
                f'<path d="M45 22l3-2M46 27h3.4M44 17.6l2-2.6" {T}/>')
    if n == 2:   # deckhand: a mop and a coil of rope
        return (f'<path d="M24 18l16 20" {L}/><path d="M38.4 36l-2 8M40 37.4l1 8M41.6 38.4l3.6 6.6M37 35.4l-4.6 6.6" stroke="{ink}" fill="none" stroke-width="1.6" stroke-linecap="round"/>'
                f'<ellipse cx="25.4" cy="42" rx="7.6" ry="4" {L}/><ellipse cx="25.4" cy="42" rx="4.2" ry="2" {T}/><path d="M33 42.6q4 2 5.6 6" {T}/>')
    if n == 3:   # crow's nest: the mast, the basket and a spyglass
        return (f'<path d="M30 16v34M23 46h14" {L}/><path d="M24 25h14l-2 8H26z" {L}/><path d="M26.6 26v6M30 26v6M33.4 26v6" {T}/>'
                f'<path d="M36 26.4l9-4.6" stroke="{ink}" stroke-width="3" stroke-linecap="round"/><path d="M43.4 22.6l2.6-1.4" stroke="{ink}" stroke-width="4" stroke-linecap="round"/>'
                f'<path d="M30 16l8 3-8 3" {L}/>')
    if n == 8:   # captain: the coat on the shoulders and the ship's wheel
        sp = ''.join(f'M{f(32+3*math.cos(2*math.pi*k/8))} {f(37+3*math.sin(2*math.pi*k/8))}L{f(32+12*math.cos(2*math.pi*k/8))} {f(37+12*math.sin(2*math.pi*k/8))}' for k in range(8))
        return (f'<path d="M17 30q4-12 15-13 11 1 15 13" {L} opacity=".75"/><path d="M17 30l-2 16M47 30l2 16" {L} opacity=".75"/>'
                f'<circle cx="32" cy="37" r="8.6" {L}/><circle cx="32" cy="37" r="2.6" {L}/><path d="{sp}" stroke="{ink}" fill="none" stroke-width="2" stroke-linecap="round"/>')
    raise ValueError(n)

BLADE = {'pale': ('#eef2fa', '#c9a227', '#f4f4f4'), 'crimson': ('#e6e9ef', '#2a2a2a', '#c4142f'), 'black': ('#141418', '#4a3b1a', '#0d0d10')}
def blade(ang, kind, shadow):
    bl, gd, wr = BLADE[kind]
    if shadow:
        return (f'<g transform="translate(32 32) rotate({ang})"><path d="M0-15q1.4 11 0 22M-4 7h8M0 7v6" stroke="#000" fill="none" stroke-width="2.8" stroke-linecap="round"/></g>')
    out = f'<g transform="translate(32 32) rotate({ang})">'
    if kind == 'black': out += '<path d="M0-15q1.4 11 0 22" stroke="#d7dde8" fill="none" stroke-width="3.6" stroke-linecap="round"/>'
    out += (f'<path d="M0-15q1.4 11 0 22" stroke="{bl}" fill="none" stroke-width="2.4" stroke-linecap="round"/>'
            f'<path d="M-4 7h8" stroke="{gd}" stroke-width="2.6" stroke-linecap="round"/>'
            f'<path d="M0 8v5" stroke="{wr}" stroke-width="2.8" stroke-linecap="round"/>'
            f'<path d="M-1.2 9.4l2.4 1.4M-1.2 11.6l2.4 1.2" stroke="#000" stroke-width=".5" opacity=".6"/></g>')
    return out
SETS = {4: [(0, 'pale')], 5: [(-30, 'pale'), (30, 'crimson')], 6: [(-42, 'pale'), (42, 'crimson'), (0, 'black')]}

RK = A / 'ranks/rapho'
for fn in sorted(os.listdir(RK)):
    n = int(fn[:2])
    if n not in (1, 2, 3, 4, 5, 6, 8): continue
    p = RK / fn; s = p.read_text()
    m = re.search(r'id="(rf\d\d)r"', s); pre = m.group(1)
    if n in SETS:
        sh = ''.join(blade(a, k, True) for a, k in SETS[n]); mn = ''.join(blade(a, k, False) for a, k in SETS[n])
    else:
        sh = emb(n, '#000', None); mn = emb(n, f'url(#{pre}m)', None)
    new = (f'<g opacity=".55" transform="translate(.7 1)">{sh}</g>\n'
           f'<g class="rank-emblem" filter="url(#{pre}f)">{mn}</g>\n')
    s2, k = re.subn(r'<g opacity="\.55" transform="translate\(\.7 1\)">.*?\n<g class="rank-emblem".*?\n(?=<circle cx="32" cy="32" r="21\.3" fill="url\(#' + pre + r'h\)"/>)', new, s, flags=re.S)
    assert k == 1, fn
    if n == 3: s2 = s2.replace('data-rank="lookout"', 'data-rank="crows-nest"')
    p.write_text(s2)
print('rapho final art written')
