# Generates the original Rapho art (rank emblems, assistant forms, cursors) into assets/. Run: python3 tools/make-rapho-art.py
# Rapho = Blade (dark green + black, discipline) first, then Sun (dark purple + white, joy and freedom).
import os,pathlib
R=pathlib.Path(__file__).resolve().parent.parent;A=R/'assets'
NAMES=['stowaway','deckhand','lookout','single-blade','two-blades','three-blades','first-mate','captain','drummer','dawn','sun-crown']
# glyphs drawn in a 40x40 box centred on (32,32) of a 64x64 emblem
def G(i,c,d):
    s=f'stroke="{c}" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';f=f'fill="{c}"'
    sw=lambda x,y,r:f'<g transform="translate({x} {y}) rotate({r})"><path d="M0-15v22" {s}/><path d="M-4 7h8M0 7v5" {s}/><path d="M0-15l-2 3v8M0-15l2 3v8" stroke="{d}" stroke-width="1" fill="none"/></g>'
    return [
    f'<rect x="21" y="23" width="22" height="18" rx="2" {s}/><path d="M21 29h22M32 23v18" {s}/>',
    f'<circle cx="32" cy="32" r="10" {s}/><circle cx="32" cy="32" r="4.5" {s}/><path d="M42 32c4 0 6 3 6 6" {s}/>',
    f'<path d="M20 38 41 24l3 5-21 14z" {s}/><path d="M41 24l5-3 2 5-5 3" {s}/><circle cx="21" cy="41" r="3" {f}/>',
    sw(32,32,0),
    sw(32,32,-38)+sw(32,32,38),
    sw(32,32,-42)+sw(32,32,42)+sw(32,32,0),
    f'<circle cx="32" cy="32" r="11" {s}/><circle cx="32" cy="32" r="3.5" {f}/><path d="M32 17v6M32 41v6M17 32h6M41 32h6M21.5 21.5l4.2 4.2M38.3 38.3l4.2 4.2M42.5 21.5l-4.2 4.2M25.7 38.3l-4.2 4.2" {s}/>',
    f'<path d="M24 46V18" {s}/><path d="M24 19c8-4 12 4 20 0v12c-8 4-12-4-20 0z" {f}/>',
    f'<ellipse cx="32" cy="26" rx="13" ry="5" {s}/><path d="M19 26v12c0 3 6 5 13 5s13-2 13-5V26" {s}/><path d="M19 31l26 6M45 31l-26 6" {s} stroke-width="1.4"/><path d="M12 14l10 8M52 14l-10 8" {s}/>',
    f'<path d="M16 42h32" {s}/><path d="M20 42a12 12 0 0 1 24 0" {f}/><path d="M32 18v6M18 24l4 4M46 24l-4 4M13 36h6M45 36h6" {s}/>',
    f'<path d="M18 42 16 24l8 7 8-12 8 12 8-7-2 18z" {f}/><path d="M18 46h28" {s}/><circle cx="32" cy="14" r="3" {f}/><path d="M32 8v-2M24 11l-2-2M40 11l2-2" {s} stroke-width="2"/>'][i]
def emblem(i):
    sun=i>=6;top=i==10
    ring=('#ffffff','#b79bff','#5b2db8') if sun else ('#6ee7a0','#1f9d55','#0b3d22')
    core=('#1a0b33','#0c0518') if sun else ('#0b140e','#040705')
    gl=('#c9b2ff' if sun else '#3ddc84');ink=('#ffffff' if sun else '#8bf0b6');dark=('#5b2db8' if sun else '#0b3d22')
    if top: ring=('#ffffff','#e6d8ff','#8b5cf6');ink='#fff7d6'
    p=f'rp{i:02d}'
    flame=''
    if top:flame=f'<g class="immortal-flame"><path d="M32 2c4 6 9 9 9 15 0 3-2 5-4 6 1-4-2-7-5-9-3 2-6 5-5 9-2-1-4-3-4-6 0-6 5-9 9-15z" fill="#d9c4ff" opacity=".9"/></g>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="mhap-medal rp-emblem" data-rank="{NAMES[i]}"><defs><linearGradient id="{p}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{ring[0]}"/><stop offset=".5" stop-color="{ring[1]}"/><stop offset="1" stop-color="{ring[2]}"/></linearGradient><radialGradient id="{p}c" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="{core[0]}"/><stop offset="1" stop-color="{core[1]}"/></radialGradient><radialGradient id="{p}g" cx="32" cy="32" r="31" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{gl}" stop-opacity=".7"/><stop offset=".6" stop-color="{gl}" stop-opacity=".2"/><stop offset="1" stop-color="{gl}" stop-opacity="0"/></radialGradient><clipPath id="{p}k"><circle cx="32" cy="32" r="26"/></clipPath></defs>
<circle class="rank-glow" cx="32" cy="32" r="31" fill="url(#{p}g)"/>{flame}<circle cx="32" cy="32" r="26" fill="url(#{p}r)" stroke="#000" stroke-width="1.2"/><circle cx="32" cy="32" r="20.5" fill="url(#{p}c)" stroke="#000" stroke-width="1"/>
<g class="rank-emblem">{G(i,ink,dark)}</g><g clip-path="url(#{p}k)"><g class="rank-sheen"><rect class="sheen-bar" x="-40" y="-8" width="14" height="80" fill="#fff" opacity=".28" transform="rotate(20 32 32)"/></g></g></svg>'''
d=A/'ranks/rapho';d.mkdir(parents=True,exist_ok=True)
for i,n in enumerate(NAMES):(d/f'{i+1:02d}-{n}.svg').write_text(emblem(i))
# ---- assistant forms: a round "cloud-drum sprite" (Sun) and a "three-blade wisp" (Blade); original characters
def avatar(sun):
    if sun:
        bg=('#2a1450','#0d0620');body=('#ffffff','#d9c9ff');acc='#8b5cf6';face='#2a1450'
        extra='<g class="sun-puff"><circle cx="30" cy="40" r="13" fill="#fff"/><circle cx="66" cy="40" r="13" fill="#fff"/><circle cx="48" cy="34" r="17" fill="#fff"/></g>'
        mark='<path d="M40 22l8-9 8 9" stroke="#8b5cf6" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="48" cy="12" r="3" fill="#ffd9ff"/>'
        return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" class="mhap-av av-rapho-s" data-form="sun"><defs><radialGradient id="rsb" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="{bg[0]}"/><stop offset="1" stop-color="{bg[1]}"/></radialGradient><radialGradient id="rsw" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="{body[0]}"/><stop offset="1" stop-color="{body[1]}"/></radialGradient></defs><circle cx="48" cy="48" r="46" fill="url(#rsb)"/><g class="rp-rays" stroke="#c9b2ff" stroke-width="2.2" stroke-linecap="round" opacity=".7"><path d="M48 4v8M48 84v8M4 48h8M84 48h8M16 16l6 6M74 74l6 6M80 16l-6 6M22 74l-6 6"/></g>
<g class="rp-body"><ellipse cx="48" cy="56" rx="26" ry="22" fill="url(#rsw)"/><circle cx="30" cy="52" r="12" fill="url(#rsw)"/><circle cx="66" cy="52" r="12" fill="url(#rsw)"/><circle cx="48" cy="44" r="18" fill="url(#rsw)"/></g>
<g class="rp-face"><ellipse cx="40" cy="52" rx="3.2" ry="4.4" fill="{face}"/><ellipse cx="56" cy="52" rx="3.2" ry="4.4" fill="{face}"/><circle cx="41" cy="50.5" r="1.2" fill="#fff"/><circle cx="57" cy="50.5" r="1.2" fill="#fff"/><path d="M36 60c4 10 20 10 24 0z" fill="{face}"/><path d="M42 65c3 3 9 3 12 0" stroke="#ff9ec8" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="33" cy="60" r="3" fill="#ffb7dc" opacity=".7"/><circle cx="63" cy="60" r="3" fill="#ffb7dc" opacity=".7"/></g>
<g class="rp-drums"><circle cx="30" cy="76" r="6" fill="{acc}" stroke="#fff" stroke-width="1.6"/><circle cx="66" cy="76" r="6" fill="{acc}" stroke="#fff" stroke-width="1.6"/></g><g class="rp-halo"><ellipse cx="48" cy="22" rx="14" ry="4" fill="none" stroke="#fff" stroke-width="2.4"/></g></svg>'''
    return '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" class="mhap-av av-rapho" data-form="blade"><defs><radialGradient id="rbb" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#0f3d22"/><stop offset="1" stop-color="#030604"/></radialGradient><linearGradient id="rbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ddc84"/><stop offset="1" stop-color="#0b6b34"/></linearGradient><linearGradient id="rbs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2fff7"/><stop offset="1" stop-color="#8fb9a0"/></linearGradient></defs><circle cx="48" cy="48" r="46" fill="url(#rbb)"/><circle class="rp-ring" cx="48" cy="48" r="44" fill="none" stroke="#1f9d55" stroke-width="1.6" stroke-dasharray="3 5" opacity=".8"/>
<g class="rp-blades"><g transform="rotate(-28 48 30)"><path d="M48 4l3 22h-6z" fill="url(#rbs)" stroke="#031" stroke-width=".8"/><rect x="45" y="26" width="6" height="3" fill="#1f9d55"/></g><g><path d="M48 2l3.4 24h-6.8z" fill="url(#rbs)" stroke="#031" stroke-width=".8"/><rect x="44.8" y="26" width="6.4" height="3" fill="#1f9d55"/></g><g transform="rotate(28 48 30)"><path d="M48 4l3 22h-6z" fill="url(#rbs)" stroke="#031" stroke-width=".8"/><rect x="45" y="26" width="6" height="3" fill="#1f9d55"/></g></g>
<g class="rp-mask"><path d="M22 54c0-18 12-26 26-26s26 8 26 26c0 16-12 28-26 28S22 70 22 54z" fill="#06100a" stroke="url(#rbg)" stroke-width="2.6"/><path d="M30 46l10 4-10 5zM66 46l-10 4 10 5z" fill="url(#rbg)"/><circle class="rp-eye" cx="38" cy="51" r="2.2" fill="#eafff2"/><circle class="rp-eye" cx="58" cy="51" r="2.2" fill="#eafff2"/><path d="M36 68c6 5 18 5 24 0" stroke="#3ddc84" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M44 36l4 6 4-6" stroke="#3ddc84" stroke-width="2.2" fill="none" stroke-linecap="round"/></g><path class="rp-wisp" d="M20 74c6-6 10-6 14 0M62 74c4-6 8-6 14 0" stroke="#3ddc84" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/></svg>'''
(A/'avatars/rapho-blade.svg').write_text(avatar(False));(A/'avatars/rapho-sun.svg').write_text(avatar(True))
# ---- cursors (32x32): a blade for Blade form, a cloud arrow for Sun form; hotspot is the top-left tip (1,1)
(A/'cursors').mkdir(exist_ok=True)
(A/'cursors/cursor-rapho.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><defs><linearGradient id="cb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4fff8"/><stop offset=".6" stop-color="#7fe0a8"/><stop offset="1" stop-color="#1f9d55"/></linearGradient></defs><g filter="drop-shadow(1px 1.5px 1px rgba(0,0,0,.55))"><path d="M1 1l5 16 5-5 12 14 3-3-13-12 6-4z" fill="url(#cb)" stroke="#031a0c" stroke-width="1.3" stroke-linejoin="round"/><path d="M5.5 14.5l-4-13.5 12 4.5" fill="none" stroke="#fff" stroke-width=".9" opacity=".7"/><path d="M17.5 18.5l6 6-2.5 2.5-6-6z" fill="#0b3d22" stroke="#031a0c" stroke-width="1"/></g></svg>')
(A/'cursors/cursor-rapho-sun.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><defs><linearGradient id="cs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#d4c0ff"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs><g filter="drop-shadow(1px 1.5px 1px rgba(0,0,0,.55))"><path d="M1 1l5 17 5-5 8 3a5 5 0 0 0 1-9 5 5 0 0 0-8-3 5 5 0 0 0-9 0z" fill="url(#cs)" stroke="#2a1450" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 14l12 12" stroke="#2a1450" stroke-width="3" stroke-linecap="round"/><path d="M12 14l12 12" stroke="#c9b2ff" stroke-width="1.2" stroke-linecap="round"/></g></svg>')
print('ok')
