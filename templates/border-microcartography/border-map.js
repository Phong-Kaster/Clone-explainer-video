/**
 * Channel DNA · Editorial relief map
 * Parameterised from styles/border-microcartography/demo/index.html (upstream, never
 * edited in place).
 *
 * Upstream hardcodes three subjects (Lesotho, San Marino, Vatican City), two baked
 * relief textures (southern Africa, Italy) and a caption list keyed by scene index.
 * Here the atlas, the relief box and every label come from CONFIG, so the same engine
 * renders any country. The projection, the procedural relief and the coastline data
 * were already general — only the wiring was not.
 *
 * Card shape:
 *   { at, name, note, center:[lon,lat], scale, caption:[l1,l2],
 *     places:[{text,lon,lat,w,size,water}], cities:[{text,lon,lat,side,dy,focus}] }
 */
import { OrthographicCamera, Vector3 } from "three";
import { ExplainerStage } from "/core/runtime/stage.js";
import { TAU, clamp, lerp, noise2D, createRng, smoothstep, Easing } from "/core/runtime/motion.js";
import { BOX, RECT, BELTS, HOST, REGION } from "./vietnam-atlas.js";

const red = "#D00D30", black = "#050507", sea = "#0D304E";
const face = '"Arial Black", "Avenir Next", Arial, sans-serif';

let g, st;
function relief(w,h,[west,north,east,south],belts,region) {
  const c=document.createElement("canvas");
  c.width=w; c.height=h;
  const ctx=c.getContext("2d"), img=ctx.createImageData(w,h);
  const ranges=new Float32Array(w*h), rand=createRng(region);
  const dx=(east-west)/w, dy=(north-south)/h;
  for (const [width,height,...points] of belts) {
    for (let i=2;i<points.length;i+=2) {
      const x=(points[i-2]-west)/dx, y=(north-points[i-1])/dy;
      const u=(points[i]-west)/dx-x, v=(north-points[i+1])/dy-y;
      const r=width/dy, len=u*u+v*v;
      const x0=Math.max(0,Math.floor(x+Math.min(0,u)-r)), x1=Math.min(w,x+Math.max(0,u)+r);
      const y0=Math.max(0,Math.floor(y+Math.min(0,v)-r)), y1=Math.min(h,y+Math.max(0,v)+r);
      for (let b=y0;b<y1;b++) for (let a=x0;a<x1;a++) {
        const f=clamp(((a-x)*u+(b-y)*v)/len);
        const d=((a-x-f*u)**2+(b-y-f*v)**2)/(r*r);
        ranges[b*w+a]=Math.max(ranges[b*w+a],height*smoothstep(1,0,d));
      }
    }
  }
  const world=region==="world", europe=region==="italy";
  const prev=new Float32Array(w);
  for (let y=0;y<h;y++) {
    const lat=north-y*dy;
    let left=0;
    for (let x=0;x<w;x++) {
      const lon=west+x*dx, n=y*w+x;
      const a=noise2D(x/121,y/111,70), b=noise2D(x/36,y/31,311);
      const detail=noise2D(x/10,y/11,216), fine=noise2D(x/2.6,y/2.4,71);
      const u=(x+15*b+4*detail)/26, v=(y+24*a+5*detail)/26;
      const ridge=1-Math.abs(noise2D(u,v,15));
      const rock=1-Math.abs(noise2D(2.6*u-v,u+2.6*v,19));
      const m=ranges[n], rough=clamp(m+.17+.18*b+.1*detail,.08,1.25);
      const z=rough*(ridge**2+.48*rock**2+.094*fine+.36)+.16*detail+.045*fine;
      const slope=2*z-left-prev[x];
      prev[x]=left=z;
      const light=clamp(137*slope,-88,95)+(rand()-.5)*13;
      let dry=.31, snow=0;
      const variation=.26*a+.15*b+.08*detail+.05*fine;
      if(world) {
        const desert=smoothstep(8,22,lat+5*a)*smoothstep(40,30,lat)*
          smoothstep(-24,-10,lon)*smoothstep(79,54,lon+b*7);
        const steppe=smoothstep(32,43,lat)*smoothstep(58,42,lat)*
          smoothstep(38,70,lon)*smoothstep(130,94,lon);
        dry=.08+.54*Math.max(0,1-Math.abs(Math.abs(lat)-25)/14)+desert*.7+steppe*.6;
        const ice=Math.abs(lat)+a*6+b*5;
        const peaks=smoothstep(1.13,2.05,z)*m*smoothstep(14,34,Math.abs(lat));
        snow=clamp(smoothstep(65,82,ice)+peaks);
        if(lat<-61 || (lon>-74 && lon<-13 && lat>60)) snow=Math.max(snow,smoothstep(59,68,Math.abs(lat)));
      } else if(europe) {
        dry=.24+.26*smoothstep(45,38,lat)-m*.16;
        snow=smoothstep(44,46,lat)*smoothstep(.74,1.77,z)*m;
      } else if(region==="cape") {
        dry=.22+.56*smoothstep(31,18,lon)-m*.22;
      }
      dry=clamp(dry+variation);
      const tone=light+z*17+b*11+a*7+fine*4;
      img.data[4*n]=lerp(43+dry*181+tone,239+.38*light,snow);
      img.data[4*n+1]=lerp(78+dry*121+tone,245+.41*light,snow);
      img.data[4*n+2]=lerp(36+dry*108+tone*.88,248+.4*light,snow);
      img.data[4*n+3]=255;
    }
  }
  ctx.putImageData(img,0,0);
  return c;
}

function mapView(lon, lat, x, y, scale, parallel = lat) {
  const { W, H } = st;
  const ratio = Math.cos(parallel * Math.PI / 180);
  const cam = new OrthographicCamera(-x/scale, (W-x)/scale, y/scale, (y-H)/scale, .1, 10);
  cam.position.set(lon*ratio, lat, 1);
  cam.updateMatrixWorld();
  function project(a, b) {
    const p = new Vector3(a*ratio, b, 0).project(cam);
    return [(1+p.x)*W/2, (1-p.y)*H/2];
  }
  function paint(unit, fn) {
    g.save();
    g.translate(...project(0, 0));
    g.scale(scale*ratio/unit, scale/unit);
    fn(unit/scale);
    g.restore();
  }
  return { project, paint };
}


function stroke(path, color, width) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke(path);
}
function circle(x, y, r) {
  const path = new Path2D();
  path.arc(x, y, r, 0, TAU);
  return path;
}
function solid(path, color) {
  g.fillStyle = color;
  g.fill(path);
}
function backdrop() {
  const { W,H }=st;
  const ocean=g.createRadialGradient(W*.44,H*.4,10,W*.5,H*.48,Math.max(W,H)*.68);
  ocean.addColorStop(0,"#154868");
  ocean.addColorStop(.68,sea);
  ocean.addColorStop(1,"#09243c");
  g.fillStyle=ocean;
  g.fillRect(0,0,W,H);
}
function texture(path,image,rect,wash) {
  g.save();
  g.clip(path);
  g.drawImage(image,...rect);
  if(wash) {
    g.fillStyle=wash;
    g.fillRect(...rect);
  }
  g.restore();
}

function label(text, x, y, width, size, options={}) {
  st.drawText(text,x,y,{
    align:"center", baseline:"middle", family:face, size, weight:900,
    strokeWidth:5, strokeColor:"#0e1b1ea6", maxWidth:width, role:"map", ...options
  });
}

function strips(lines, y, size, width, age, title=false) {
  const x = st.safe.left + 4;
  const line = Math.round(size*(title?1.19:1.23));
  lines.forEach((text,i) => {
    const enter = Easing.easeOutCubic((age - .055*i + .145)/.34);
    const dx = (1-enter)*36;
    const top = y+line*i;
    g.save();
    g.font = '900 '+size+'px '+face;
    const w = Math.min(width, g.measureText(text).width);
    g.fillStyle = i%2 ? black : red;
    g.fillRect(0,top,x+w+size*.38+dx,line+1);
    label(text,x+dx,top+line*.51,width,size,{
      role:title?"title":"caption",align:"left",strokeWidth:0,strokeColor:null
    });
    g.restore();
  });
}

function locator(x,y,r,t) {
  const pulse=(t*.73)%1;
  stroke(circle(x,y,r+6+23*pulse),'rgba(255,255,255,'+(.84*(1-pulse))+')',3);
  stroke(circle(x,y,r),"#071d30b8",11);
  stroke(circle(x,y,r),"white",6);
  solid(circle(x,y,Math.min(15,r*.6)),red);
}

// Follow the tangent of the growing leader, so the head always meets the shaft.

function arrow(x,y,X,Y,bow,progress=1) {
  if(progress<=0) return;
  const f=progress, d=Math.hypot(X-x,Y-y);
  const u=f*d,v=2*f*(1-f)*bow;
  g.save();
  g.translate(x,y);
  g.rotate(Math.atan2(Y-y,X-x));
  g.shadowColor="#06121ec7";
  g.shadowBlur=6;
  g.shadowOffsetY=4;
  const path=new Path2D();
  path.moveTo(0,0);
  path.quadraticCurveTo(u*.5,f*bow,u,v);
  stroke(path,"white",8);
  g.translate(u,v);
  g.rotate(Math.atan2(2*bow*(1-2*f),d));
  const k=Math.min(1,f*4);
  g.scale(k,k);
  solid(new Path2D("M22 0 L-14 -17 -7 0 -14 17Z"),"white");
  g.restore();
}

const hostPath = new Path2D(HOST);
const regionPath = new Path2D(REGION);
let terrainImage = null;   // built on first mount: 2700x2500 of procedural relief

// Upstream's regionSurface() with the africa/europe switch replaced by the config atlas.
function surface(px) {
  stroke(regionPath, "#66a5b333", 5 * px);
  texture(regionPath, terrainImage, RECT, "#11233177");
  stroke(regionPath, "#eeeece96", 1.45 * px);

  // Shadow to the southeast, then a fine dark casing under the white border.
  g.save();
  g.translate(px * 1.8, px * 4);
  stroke(hostPath, "#02192655", 8 * px);
  g.restore();
  texture(hostPath, terrainImage, RECT, "#f7d97716");
  stroke(hostPath, "#0f1c22aa", 5.8 * px);
  stroke(hostPath, "#fffdf2", 3.1 * px);
}

function drawCard(card, age, span) {
  const p = st.isPortrait;
  const enter = Easing.easeOutCubic(age / 0.83), drift = age / span;
  const zoom = 0.865 + 0.115 * enter + 0.077 * drift;
  const x = (p ? st.W * 0.5 : st.W * 0.42) + (1 - enter) * 46 + 14 * drift;
  const y = st.H * (p ? 0.44 : 0.47) + (1 - enter) * -38 + 8 * drift;
  const view = mapView(card.center[0], card.center[1], x, y, (card.scale ?? 60) * zoom);
  view.paint(100, px => surface(px));

  const place = (o) => label(o.text, ...view.project(o.lon, o.lat), o.w ?? 220, o.size ?? (p ? 46 : 52),
    o.water ? { family: "Georgia, serif", style: "italic", weight: 400, color: "#cae1ec", strokeWidth: 3 } : {});
  const city = (o) => {
    const [cx, cy] = view.project(o.lon, o.lat);
    const focus = !!o.focus, dim = o.dim;
    solid(circle(cx, cy, focus ? 14 : 10), black);
    solid(circle(cx, cy, focus ? 12 : 6), dim ? "#6b7b85" : "white");
    if (focus) solid(circle(cx, cy, 9), dim ? "#2a3840" : red);
    label(o.text, cx + (o.side ?? 1) * (focus ? 30 : 18), cy + (o.dy ?? 0), 260, p ? 33 : 30, {
      align: (o.side ?? 1) > 0 ? "left" : "right", weight: 700, family: "Arial, sans-serif",
      color: dim ? "#8d9aa2" : "#ffffff", strokeColor: "#061420cf", strokeWidth: 5,
    });
  };
  (card.places ?? []).forEach(place);
  (card.cities ?? []).forEach(city);
  if (card.caption) {
    const size = p ? 59 : 57;
    strips(card.caption, st.safe.bottom - card.caption.length * Math.round(size * 1.23) - 3,
      size, p ? st.safe.w - 42 : 1060, age);
  }
}

/**
 * @param {object} cfg  { id, title, tail, bgm, cards }
 */
export function mount(cfg) {
  const hold = cfg.tail ?? 3;
  const duration = +(cfg.cards[cfg.cards.length - 1].at + hold).toFixed(3);
  const scenes = cfg.cards.map((c, i) => ({ ...c, start: c.at, end: cfg.cards[i + 1]?.at ?? duration }));
  const captions = scenes.map(s => ({ start: s.start, end: s.end, text: s.note }));

  st = new ExplainerStage({
    id: cfg.id, title: cfg.title, duration, fps: 30, bg: sea, captions,
    chapters: scenes.map(s => ({ start: s.start, title: s.name })),
    events: scenes.map((s, i) => ({ t: s.start, sfx: i === 0 ? "radar_ping" : "whoosh" })),
  });
  st.meta.narration = captions.map(c => c.text).join(" ");
  st.meta.bgm = cfg.bgm ?? "docu_drone";
  g = st.ctx;
  terrainImage ??= relief(RECT[2], RECT[3], BOX, BELTS, "sea-asia");

  st.start((t) => {
    const i = scenes.findIndex(s => t < s.end);
    const index = i < 0 ? scenes.length - 1 : i;
    const card = scenes[index];
    backdrop();
    drawCard(card, t - card.start, card.end - card.start);
  });
}
