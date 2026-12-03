# Draws the original Rapho silhouette: a leaping drummer wearing a sun crown, one hand swinging a
# mallet and the other on a hand drum. An original character — the Rapho crew's own figure.
# Built from a joint skeleton, with every limb fanned into open space so the shape reads at 32px.
# Run: python3 tools/make-rapho-silhouette.py  (then tools/build-art.py to pack it into art.js)
import pathlib, math
R = pathlib.Path(__file__).resolve().parent.parent
A = R / 'assets'


def _n(ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    d = math.hypot(dx, dy) or 1.0
    return -dy / d, dx / d


def limb(a, b, w0, w1):
    """A tapered capsule from joint a to joint b, round-capped at both ends."""
    (ax, ay), (bx, by) = a, b
    nx, ny = _n(ax, ay, bx, by)
    r0, r1 = w0 / 2, w1 / 2
    return (f'<path d="M{ax + nx * r0:.1f} {ay + ny * r0:.1f}'
            f'L{bx + nx * r1:.1f} {by + ny * r1:.1f}'
            f'A{r1:.1f} {r1:.1f} 0 0 1 {bx - nx * r1:.1f} {by - ny * r1:.1f}'
            f'L{ax - nx * r0:.1f} {ay - ny * r0:.1f}'
            f'A{r0:.1f} {r0:.1f} 0 0 1 {ax + nx * r0:.1f} {ay + ny * r0:.1f}Z"/>')


def crown(cx, cy, r, a0=-205.0, a1=25.0, n=11, long=20.0, short=9.5, spread=6.4):
    """A sun crown: rays over the top arc only, so the shoulders stay clear of them."""
    out = []
    for k in range(n):
        a = math.radians(a0 + k * (a1 - a0) / (n - 1))
        tip = r + (long if k % 2 == 0 else short)
        w = math.radians(spread if k % 2 == 0 else spread * 0.66)
        x0, y0 = cx + r * math.cos(a - w), cy + r * math.sin(a - w)
        x1, y1 = cx + tip * math.cos(a), cy + tip * math.sin(a)
        x2, y2 = cx + r * math.cos(a + w), cy + r * math.sin(a + w)
        out.append(f'M{x0:.1f} {y0:.1f}L{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}Z')
    return '<path class="rs-ray" d="' + ''.join(out) + '"/>'


# ---- the figure ------------------------------------------------------------------------------
# Kumo, the Rapho crew's cloud drummer, caught mid-leap on a lower-left to upper-right diagonal:
# crowned head leading, puffed cloud body, mallet arm thrown forward, drum swinging low off the
# other hand and both legs streaming out behind. A chunky mass reads better than a stick figure
# once it shrinks to a 32px logo, so the body is built from overlapping puffs.
HEAD, HR = (136.0, 50.0), 16.0
PUFFS = [(102, 98, 29), (80, 104, 20), (122, 104, 20), (102, 78, 20)]
CLOUD = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in PUFFS)

SH_A, EL_A, HD_A = (124.0, 100.0), (152.0, 116.0), (170.0, 112.0)   # mallet arm, thrown forward
SH_B, EL_B, HD_B = (112.0, 118.0), (124.0, 138.0), (132.0, 154.0)   # drum hand, down on the skin
LEG1 = [(84.0, 114.0), (50.0, 122.0), (20.0, 125.0)]                # upper trailing leg
LEG2 = [(94.0, 126.0), (70.0, 154.0), (50.0, 176.0)]                # lower trailing leg

FIG = f'''<g class="rs-fig">
 <g class="rs-leg-b">{limb(LEG1[0], LEG1[1], 19, 13)}{limb(LEG1[1], LEG1[2], 13, 9)}
  <path d="M22 119l-15 1v12l15-1z"/></g>
 <g class="rs-leg-f">{limb(LEG2[0], LEG2[1], 19, 13)}{limb(LEG2[1], LEG2[2], 13, 9)}
  <path d="M52 170l-11 10 8 9 11-10z"/></g>
 <g class="rs-arm-b">{limb(SH_B, EL_B, 13, 10)}{limb(EL_B, HD_B, 10, 7)}</g>
 <g class="rs-drum">
  <ellipse cx="142" cy="166" rx="19" ry="15" transform="rotate(16 142 166)"/>
  <ellipse cx="142" cy="166" rx="9" ry="6.5" transform="rotate(16 142 166)" fill="#fff" class="rs-skin"/>
 </g>
 <g class="rs-arm-a">{limb(SH_A, EL_A, 13, 10)}{limb(EL_A, HD_A, 10, 7)}</g>
 <g class="rs-mallet">{limb(HD_A, (184.0, 106.0), 5, 5)}<circle cx="187" cy="105" r="8"/></g>
 <g class="rs-neck">{limb((130.0, 62.0), (116.0, 80.0), 18, 21)}</g>
 <g class="rs-body">{CLOUD}</g>
 {crown(HEAD[0], HEAD[1], HR, n=13, long=18.0, short=8.5, spread=5.6)}
 <circle class="rs-head" cx="{HEAD[0]}" cy="{HEAD[1]}" r="{HR}"/>
</g>'''

SIL = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="mhap-sil rp-sil" '
       f'role="img" aria-label="The Rapho drummer, mid-leap">\n<g fill="currentColor">{FIG}</g></svg>')
(A / 'brand').mkdir(parents=True, exist_ok=True)
(A / 'brand/rapho-silhouette.svg').write_text(SIL)

# ---- the same figure on a cream parchment panel, for the logo plate and the about card --------
PAR = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="mhap-sil rp-par" role="img" aria-label="The Rapho drummer on old paper">
<defs><radialGradient id="rpp" cx=".42" cy=".36" r=".78"><stop offset="0" stop-color="#fdf5de"/><stop offset=".62" stop-color="#f2e2ba"/><stop offset="1" stop-color="#d9c38e"/></radialGradient>
<filter id="rpg"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" result="n"/><feColorMatrix in="n" type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".13"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="over"/></filter></defs>
<rect width="200" height="200" fill="url(#rpp)"/><rect width="200" height="200" fill="url(#rpp)" filter="url(#rpg)" opacity=".85"/>
<g fill="#140b05">{FIG}</g>
<rect x="3" y="3" width="194" height="194" fill="none" stroke="#140b05" stroke-width="2.5" opacity=".5"/></svg>'''
(A / 'brand/rapho-parchment.svg').write_text(PAR)
print('ok: assets/brand/rapho-silhouette.svg, assets/brand/rapho-parchment.svg')
