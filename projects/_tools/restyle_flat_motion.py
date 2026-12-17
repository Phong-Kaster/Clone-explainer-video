#!/usr/bin/env python3
"""
Apply the channel DNA to styles/infographics-flat-motion, and optionally swap
the demo's shot list for a scene of our own.

The upstream demo is never edited in place. This reads it, injects the DNA
layer from templates/_dna/channel-dna.js, and writes a standalone HTML the
renderer can target like any style:

    python projects/_tools/restyle_flat_motion.py out/x.html
    python projects/_tools/restyle_flat_motion.py out/thumb.html \\
        --scene projects/mcd-vietnam/thumbnail/scene.js
    node core/render/render-video.mjs out/thumb.html --poster out/thumb.webp

A --scene file is pasted into the demo's module scope, not imported, so it can
use everything the demo already defines: local, box, oval, path, line, person,
the cast, and the CMAP/INKED bindings added here.

This is scaffolding, not the finished module. The real template
(templates/infographics-flat-motion/) still has to lift the character rig and
the five sets out of the demo so a segment can drive them from a CONFIG; see
projects/NEXT.md.
"""
import argparse
import pathlib
import re
import sys

REPO = pathlib.Path(__file__).resolve().parents[2]
DEMO = REPO / "styles" / "infographics-flat-motion" / "demo" / "index.html"

# Bind the DNA module into the demo's scope. `c` becomes reassignable so INKED
# can redirect a group of draw calls to its offscreen canvas.
BINDINGS = """let c = st.ctx;
import { DNA, makeCmap, makeInked } from "/templates/_dna/channel-dna.js";
const HEAD = DNA.head, HANDR = DNA.hand;
const CMAP = makeCmap(DNA.palette);
const INKED = makeInked({
  getCtx: () => c, setCtx: (v) => { c = v; }, getCanvas: () => st.canvas,
  outline: DNA.outline, outlineColor: DNA.outlineColor,
});
"""

# Route every primitive's colour through the palette snap.
PRIMITIVES = [
    ("function box(x,y,w,h,color,r=0) {\n  c.fillStyle=color;",
     "function box(x,y,w,h,color,r=0) {\n  c.fillStyle=CMAP(color);"),
    ("function oval(x,y,rx,ry,color) {\n  c.fillStyle=color;",
     "function oval(x,y,rx,ry,color) {\n  c.fillStyle=CMAP(color);"),
    ("    c.strokeStyle=color; c.lineWidth=width; c.stroke(p);\n  } else {\n    c.fillStyle=color; c.fill(p);",
     "    c.strokeStyle=CMAP(color); c.lineWidth=width; c.stroke(p);\n  } else {\n    c.fillStyle=CMAP(color); c.fill(p);"),
    ("  c.strokeStyle=color; c.lineWidth=width; c.stroke();\n}",
     "  c.strokeStyle=CMAP(color); c.lineWidth=width; c.stroke();\n}"),
    ("    size, maxWidth, color, weight});",
     "    size, maxWidth, color:CMAP(color), weight});"),
]

# person() is split into three passes. The prop stays on the main canvas:
# coupon() and certificate() call st.drawText, which always targets st.ctx and
# would land at the wrong transform if it were redirected offscreen.
PERSON_FROM = """  local(x,y,scale,0,()=>{
    if(!o.bust) legs(a,o.knee??0);
    const lean=o.lean||0;
    local(241*sin(lean),breath+241*(1-cos(lean)),1,lean,()=>{
      if(a.phase===1) {
        oval(-3,6,70,73,a.hair);
        oval(-43,41,38,45,a.hair); oval(42,44,33,44,a.hair);
      }
      jacket(a);
      face(a,t,o);
      arms.forEach((pos,i)=>sleeve(a,2*i-1,pos));
      o.prop?.(a);
      arms.forEach((pos,i)=>hand(a,2*i-1,pos,o.radius??32));
    });
  });"""

PERSON_TO = """  const lean=o.lean||0;
  const torso=(draw)=>local(241*sin(lean),breath+241*(1-cos(lean)),1,lean,draw);
  // Generous local-space box round a figure: arms reach ~300, hair tops ~-160,
  // the ground shadow sits at 504.
  const BX=[-330,-170,330,520];
  local(x,y,scale,0,()=>{
    INKED(()=>{
      if(!o.bust) legs(a,o.knee??0);
      torso(()=>{
        if(a.phase===1) {
          oval(-3,6,70,73,a.hair);
          oval(-43,41,38,45,a.hair); oval(42,44,33,44,a.hair);
        }
        jacket(a);
        face(a,t,o);
        arms.forEach((pos,i)=>sleeve(a,2*i-1,pos));
      });
    },...BX);
    if(o.prop) torso(()=>o.prop(a));
    INKED(()=>torso(()=>
      arms.forEach((pos,i)=>hand(a,2*i-1,pos,(o.radius??32)*HANDR))),...BX);
  });"""

SHOTS = re.compile(
    r"const shots=\[bank,hearing,market,lesson,payoff\];\s*st\.start\(.*?\n\}\);",
    re.S,
)


def restyle(scene: str | None) -> str:
    src = DEMO.read_text(encoding="utf-8")

    assert "const c = st.ctx;" in src
    src = src.replace("const c = st.ctx;", BINDINGS, 1)

    for old, new in PRIMITIVES:
        assert old in src, f"primitive moved upstream: {old[:48]!r}"
        src = src.replace(old, new, 1)

    assert PERSON_FROM in src, "person() moved upstream"
    src = src.replace(PERSON_FROM, PERSON_TO, 1)

    src = src.replace(
        "local(0,1+1.8*sin(t*3+f),o.faceScale??1,",
        "local(0,1+1.8*sin(t*3+f),(o.faceScale??1)*HEAD,", 1)
    src = re.sub(r"radius:(\d+)", lambda m: f"radius:{m.group(1)}*HANDR", src)

    src = src.replace('shade="#0D0C2B24", light="#FFFFFF24"',
                      'shade="#00000000", light="#00000000"', 1)

    if scene is not None:
        src, n = SHOTS.subn(lambda _m: scene, src, count=1)
        assert n == 1, "shot dispatcher moved upstream"
    return src


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("out", help="path of the HTML to write")
    ap.add_argument("--scene", help="JS file replacing the demo's five shots")
    args = ap.parse_args()

    scene = None
    if args.scene:
        scene = pathlib.Path(args.scene).read_text(encoding="utf-8")

    out = pathlib.Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(restyle(scene), encoding="utf-8")
    print(f"wrote {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
