/**
 * Channel DNA · Kinetic data poster
 * Parameterised from styles/kinetic-data-poster/demo/index.html (upstream, never edited in place).
 *
 * Two card kinds, both driven entirely by CONFIG:
 *   { kind: "rank",  rows: [[label, value], ...] }          ranked bars + a headline total
 *   { kind: "share", part, whole, partLabel, restLabel }    two-disc share comparison
 *
 * Numbers print via formatNumber(), which rounds to whole units. Where an exact string
 * is needed (percentages, currency) pass it: rows take [label, value, text] and a share
 * card takes partText / restText. The value still drives bar length and disc area.
 *
 * Removed from the upstream demo: the Tesla sedan, the gigafactory, and every hardcoded
 * string ("TESLA DELIVERIES", "2023 BY QUARTER", "MODEL 3 AND Y", "MODEL 3 / Y", "OTHERS").
 * The demo also assumed five-second chapters, so its easing constants broke at any other
 * length - progress is now normalised over each card's own span and a card can run any length.
 */
import * as THREE from "three";
import { ExplainerStage } from "/core/runtime/stage.js";
import { TAU, createRng, Easing, smoothstep, formatNumber, stagger, lerp } from "/core/runtime/motion.js";

const ink = "#100F19", paper = "#F9F7EF", gold = "#FFCF49", scarlet = "#EA2643";
const steel = "#829BCD", ice = "#CFDDF5", sky = "#211E36";

let g, stage;
const total = card => card.rows.reduce((s, [, n]) => s + n, 0);

function local(x,y,scale,draw) {
  g.save(); g.translate(x,y); g.scale(scale,scale); draw(); g.restore();
}
function grad(x,y,X,Y,...colors) {
  const fill = g.createLinearGradient(x,y,X,Y);
  colors.forEach((c,i) => fill.addColorStop(i/(colors.length-1),c));
  return fill;
}
function glow(x,y,r,...colors) {
  const fill = g.createRadialGradient(x,y,0,x,y,r);
  colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));
  return fill;
}
function rect(x,y,w,h,c) {
  g.fillStyle = c; g.fillRect(x,y,w,h);
}
function paint(path,fill,stroke,width=1) {
  if (fill) { g.fillStyle = fill; g.fill(path); }
  if (stroke) { g.lineWidth = width; g.strokeStyle = stroke; g.stroke(path); }
}
function shape(d,...colors) {
  paint(new Path2D(d),...colors);
}
function poly(points,...colors) {
  const p = new Path2D();
  points.forEach(([x,y],i) => i ? p.lineTo(x,y) : p.moveTo(x,y));
  if (colors[0]) p.closePath();
  paint(p,...colors);
}
function dot(x,y,r,fill,stroke,width=1,ry=r) {
  const p = new Path2D();
  p.ellipse(x,y,r,ry,0,0,TAU);
  paint(p,fill,stroke,width);
}
function arc(r,a,b,color,width) {
  const path = new Path2D();
  path.arc(0,0,r,a,b);
  paint(path,null,color,width);
}

// Cap-height sizing keeps the white and gold lines on the same optical axis.
const display = 'Impact, "DIN Condensed", "Arial Narrow", sans-serif';
const body = '"Arial", "Helvetica Neue", sans-serif';
function type(str,x,y,w,h,color=paper,role="title",align="center",spacing=0) {
  const face = role === "label" ? body : display;
  const weight = face === body ? 800 : 700;
  g.save();
  g.font = weight+" 100px "+face;
  const cap = g.measureText("H").actualBoundingBoxAscent || 74;
  const size = Math.min(100*h/cap, 100*(w-spacing*str.length)/g.measureText(str).width);
  const half = size*cap/200;
  const stroke = role === "title" || role === "number" ? Math.min(7,h*.042) : 0;
  if(color===gold) color=grad(x,y-half,x,y+half,"#FFDF73",gold,"#FFBB37");
  g.shadowOffsetY = stroke*.86; g.shadowColor = "#0A0914EB";
  stage.drawText(str,x,y+half,{
    family:face,weight,size,color,align,role,letterSpacing:spacing,maxWidth:w,
    strokeColor:ink,strokeWidth:stroke
  });
  g.restore();
}
function band(text,x,y,w,h) {
  rect(x-w/2+6,y-h/2+8,w,h,"#260F22A3");
  rect(x-w/2,y-h/2,w,h,ink);
  rect(x-w/2,y-h/2,9,h,scarlet);
  type(text,x+4,y,w-50,h*.62,paper,"caption","center",2);
}

// Stars, distant sandstone and foreground escarpments have separate tracking speeds.
const rng = createRng(153);
const stars = Array.from({length:1180},()=>[rng(),rng(),rng()**3]);
const ridges = [0,1,2].map(i=>Array.from({length:32},(_,j)=>[
  (j-3)*146+42*rng(), 54*i-122-117*rng()+43*Math.sin(j*1.6+i)
]));
function landscape(st,t,horizon,drive=false,sunset=false) {
  const {W,H} = st;
  const bleed = 112, width = W+bleed*2;
  rect(-bleed,-bleed,width,H+2*bleed,grad(0,0,0,horizon,"#15142A",sky,"#372D49","#984250"));
  const sx = W*(sunset ? .795 : drive ? .69 : .31), sy = horizon-112;
  rect(-bleed,-bleed,width,H+2*bleed,glow(sx,sy,W*.47,"#FFAA65D9","#D042343D","#BA314000"));
  for (const [u,v,s] of stars) {
    const a = (.18+s*.46)*(1-v*v);
    const x = (u*width+width-t*(1+3*s))%width-bleed;
    g.globalAlpha = a;
    dot(x,v*(horizon+bleed)-bleed,.65+1.12*s,paper);
  }
  g.globalAlpha = 1;
  if (sunset) {
    // Leave the plant behind. A low sun takes its place in the last spread.
    local(sx,horizon-53,1,()=>{
      dot(0,0,360,glow(0,0,360,"#FFCE59","#F8723866","#E7573500"));
      dot(0,0,112,grad(0,-112,0,0,"#FFEFB2",gold,"#F8974A"));
      g.beginPath(); g.arc(0,0,112,0,TAU); g.clip();
      for(let i=0;i<6;i++) rect(-112,-70+14*i,224,2+i*.8,"#F47345");
    });
  }
  const fills = [["#F28C60","#B33F47"],["#B93840","#72213B"],["#601D34","#25152D"]];
  for (let i=0;i<3;i++) {
    const offset = t*(drive?[12,36,85]:[3,8,16])[i];
    const ridge = ridges[i].map(([x,y])=>{
      const valley = sunset ? Math.max(0,1-Math.abs(x-offset-sx)/475) : 0;
      return [x-offset,horizon+y*(1-.84*valley)];
    });
    const fill = grad(0,horizon-220+i*50,0,horizon+70,...fills[i]);
    poly([[-bleed,H+bleed],...ridge,[W+bleed,H+bleed]],fill);
    for(let j=1;j<ridge.length;j++) {
      const [x,y] = ridge[j], [px,py] = ridge[j-1];
      if (x < -bleed || px > W+bleed) continue;
      if (y<py) {
        poly([[px,py],[x,y],[x-45,y+102],[px-120,horizon+130]],
          grad(0,y,0,horizon+25,["#FFBA75","#F9654C","#A93644"][i],"#A02D3900"));
        poly([[px,py],[x,y],[x-24,y+13]],["#FFD48A","#F99863","#CE4848"][i]);
      } else {
        poly([[px,py],[x,y],[x-76,horizon+80],[px-65,py+157]],"#35152C3D");
      }
    }
  }
  rect(-bleed,horizon-180,width,H-horizon+300,grad(0,horizon-180,0,H,"#1B122900","#120F25BF"));
  if (!drive) {
    // Sink the backlit ridge behind the lowest row of figures.
    const y = st.isPortrait ? 1230 : 563;
    rect(-bleed,y,width,H-y+bleed,grad(0,y,0,H,"#1B102400","#1811285E","#1A1028B0"));
  }
}
function road(st,t,y) {
  const w = st.W, h = st.H-y;
  rect(-112,y,w+224,h+112,grad(0,y,0,st.H,"#C9483D","#692138","#32182F",ink));
  rect(-112,y,w+224,5,"#FFB078");
  for (let i=0;i<19;i++) {
    const p = (i/19)**2;
    rect(-112,y+p*h,w+224,2+p*4,i%2 ? "#F064493D" : "#210F2933");
  }
  // The shoulder crawls in the distance. The near lane rushes past the lens.
  for(const [level,speed] of [[.09,290],[.76,895]]) {
    const spacing = 320+345*level;
    for (let j=-1;j<8;j++) {
      const x = j*spacing-(t*speed)%spacing, top = y+h*level;
      const d = 8+23*level, length=spacing*.62;
      poly([[x,top],[x+length,top],[x+length-3*d,top+d],[x-3*d,top+d]],
        grad(0,top,0,top+d,"#FFB85D","#EC6145"));
    }
  }
  for (let i=0;i<23;i++) {
    const pos = (i*457+t*(415+i*22))%(w+650);
    rect(w+128-pos,y-46+i*10,54+i*7,2+(i%3),i%4===0?gold:"#FF9D80A6");
  }
}

// Longitude/latitude contours simplified for the map medallion.
const coasts = [
  [[-165,67],[-142,70],[-125,69],[-106,73],[-87,71],[-90,58],[-79,53],[-66,60],[-55,49],[-70,45],[-75,36],[-80,26],[-84,31],[-97,25],[-96,18],[-86,20],[-82,10],[-78,9],[-89,13],[-105,19],[-121,34],[-126,51],[-144,59],[-165,55]],
  [[-80,9],[-72,12],[-52,4],[-48,-2],[-35,-6],[-40,-20],[-54,-33],[-67,-54],[-74,-49],[-72,-28],[-81,-5],[-76,1]],
  [[-73,78],[-25,83],[-18,71],[-43,59],[-52,68]],
  [[-17,15],[-9,29],[0,36],[12,37],[23,32],[33,31],[42,12],[51,12],[41,-2],[39,-16],[32,-28],[20,-35],[13,-24],[9,1],[0,6],[-11,5]],
  [[-10,36],[-9,44],[-2,44],[-5,49],[9,55],[6,61],[22,70],[33,70],[30,60],[44,67],[59,69],[79,72],[104,76],[143,71],[177,64],[161,54],[139,49],[123,38],[121,23],[106,8],[96,18],[78,7],[68,24],[56,26],[49,15],[41,13],[34,30],[27,40],[21,37],[13,45],[15,38],[5,44]],
  [[-8,51],[-5,59],[1,52]],[[49,-13],[50,-24],[45,-25]]
];
function spherePoint(lon,lat) {
  const a = lon*TAU/360, b = lat*TAU/360;
  return new THREE.Vector3(Math.sin(a)*Math.cos(b),-Math.sin(b),Math.cos(a)*Math.cos(b));
}
// Densify the coast before rotation so a hidden stretch follows the globe's rim.
const land = coasts.map(loop=>loop.flatMap(([a,b],i)=>{
  const [c,d] = loop[(i+1)%loop.length];
  const n = Math.ceil(Math.hypot(c-a,d-b)/3);
  return Array.from({length:n},(_,j)=>spherePoint(lerp(a,c,j/n),lerp(b,d,j/n)));
}));
const grid = [];
for(let i=-75;i<=75;i+=15)
  grid.push(Array.from({length:91},(_,j)=>spherePoint(j*4-180,i)));
for(let i=-180;i<180;i+=15)
  grid.push(Array.from({length:46},(_,j)=>spherePoint(i,j*4-90)));
function globe(x,y,r,u) {
  const spin = new THREE.Matrix4().makeRotationFromEuler(
    new THREE.Euler(-.39,.98-.098*u,-.17,"ZXY"));
  const project = v => v.clone().applyMatrix4(spin);
  local(x,y,r/320,()=>{
    dot(0,0,362,glow(0,0,362,"#98CCFF00","#98CCFF00","#86ADF51A","#75A0F000"));
    dot(0,0,322,grad(-170,-270,130,233,"#768EB6","#384571","#19182E"),ice,3);
    g.save();
    const mask = new Path2D();
    mask.arc(0,0,320,0,TAU); g.clip(mask);
    const fill = grad(-95,-295,84,210,"#EBF1FA","#98B5DA","#4C5B93");
    for(const outline of land) {
      const pts = outline.map(project);
      if (pts.every(p=>p.z<0)) continue;
      poly(pts.map(p=>{
        const k = p.z<0 ? 326/Math.hypot(p.x,p.y) : 320;
        return [k*p.x,k*p.y];
      }),fill,"#C6DBF5",1.7);
    }
    for (const line of grid) {
      const p = new Path2D();
      let visible = false;
      for(const v of line) {
        const q = project(v);
        if(q.z>=0) {
          if(visible) p.lineTo(q.x*320,q.y*320);
          else p.moveTo(q.x*320,q.y*320);
        }
        visible = q.z>=0;
      }
      paint(p,null,"#DDEEFF45",1.25);
    }
    dot(0,0,321,glow(-134,-148,475,"#FFEFDE25","#1A194A05","#120F32B0"));
    dot(0,0,320,glow(0,0,320,"#A8D7FF00","#A8D7FF00","#A8D7FF00","#A8D7FF00","#BADFFF54"));
    arc(318,2.8,5.47,"#F3F6FC",5);
    g.restore();
    // Both route endpoints are attached to the rotating map. The light follows
    // the same projected quadratic as the ink, including at arbitrary seeks.
    const a = project(spherePoint(-98,30)).multiplyScalar(320);
    const b = project(spherePoint(13,52)).multiplyScalar(320);
    const path = new Path2D();
    path.moveTo(a.x,a.y); path.quadraticCurveTo(-26,-301,b.x,b.y);
    paint(path,null,"#342239A8",9); paint(path,null,gold,4);
    const f = (u*.43)%1;
    const route = (a,c,b)=>lerp(lerp(a,c,f),lerp(c,b,f),f);
    for(const v of [a,b]) {
      dot(v.x,v.y,15,ink,paper,2);
      dot(v.x,v.y,9,scarlet);
    }
    const px = route(a.x,-26,b.x), py = route(a.y,-301,b.y);
    dot(px,py,28,glow(px,py,28,"#FFCB4C","#FFCB4C00"));
    dot(px,py,7,paper,gold,3);
  });
}

// The camera orbits the plant. Project face details and cast shadows in the
// same world coordinates as the walls so they stay locked through the move.
const camera = new THREE.OrthographicCamera(-500,500,500,-500,1,3000);
function track(st,cx,cy,zoom,dx,dy,draw) {
  const shift = 1-1/zoom;
  st.useCamera({zoom,x:(cx-st.W/2)*shift-dx/zoom,y:(cy-st.H/2)*shift-dy/zoom},draw);
}
function drawRank(st, t, u, card, span) {
  const p = st.isPortrait, s = st.safe;
  const x = p?st.W/2:s.left+404, w = p?s.w-20:790;
  const y = s.top+(p ? 70 : 81);
  const d = u/span, enter = Easing.easeOutCubic(u/1.3);
  landscape(st,t,p ? 1845 : 1065);
  globe(p ? 309 : 376,p ? 790 : 755,p ? 182 : 226,u);
  type(card.title,x,y,w,85,paper,"title","center",3);
  // The lengths reveal in rank order. Final values print from frame one, so a
  // still taken mid-animation never shows a number that was never true.
  type(card.headline ?? formatNumber(total(card)),x,y+(p ? 167 : 153),w,162,gold,"number");
  band(card.band,x,y+(p ? 330 : 315),w,82);
  const left = p?s.left+12:s.right-811, right = s.right-12;
  const top = p ? 1056 : 168, step = p ? 140 : 181;
  type(card.legend,left,top,right-left,50,ice,"label","left",2);
  rect(left,top+50,right-left,2,"#DFE6FF87");
  card.rows.forEach(([label,n,text],i)=>{
    const yy = top+(p ? 117 : 144)+step*i;
    const color = i===0 ? gold : ice;
    type(label,left,yy,127,62,color,"title","left");
    type(text ?? formatNumber(n),right,yy,right-left-160,62,color,"number","right");
    const y0 = yy+51, h = p ? 25 : 34;
    const length = (right-left)*n/card.rows[0][1];
    const f = stagger(u,i,.03,.31,.86);
    rect(left,y0,right-left,h+4,"#100F19B8");
    rect(left,y0,length,h-6,i?"#424967":"#866437");
    rect(left,y0,length*f,h,i ? "#44527D" : "#C3642B");
    rect(left,y0,length*f,h-6,grad(left,y0,right,y0,i?steel:"#F9A439",color));
    rect(left,y0,length*f,3,i?ice:"#FFF0A2");
    rect(left+length-5,y0,5,h-6,color);
  });
}

function drawShare(st, t, u, card, span) {
  const p = st.isPortrait, s = st.safe;
  const x = p?st.W/2:s.right-383, w = p?s.w-24:745;
  const y = s.top+(p ? 76 : 83);
  landscape(st,t,p ? 1820 : 1105);
  const part = card.part, whole = card.whole, share = part/whole;
  const f = Easing.easeOutCubic(u/1.36);
  const d = u/span;
  // The sunset and the comparison symbol use exactly the same area scale.
  // Upstream assumed the highlighted slice was the MAJORITY (Model 3/Y was 94% of
  // deliveries): the gold disc was always the big one and sat in the roomy left slot,
  // with a small companion tucked beside the text column. When the subject is the
  // MINORITY both of those break - the companion outgrew the frame and ran under the
  // type. So: areas stay proportional, the larger disc always takes the base radius,
  // and the two slots swap so the larger disc always gets the roomy one.
  // Below roughly 5% the gold disc gets too small to read - use a "rank" card instead.
  const ratio = (whole-part)/part;
  const base = (p ? 334 : 369)*(.76+.22*f+.04*d);
  const goldIsBigger = ratio <= 1;
  const r = goldIsBigger ? base : base/Math.sqrt(ratio);
  const smallR = r*Math.sqrt(ratio);
  const roomy = p ? 418 : 445, tucked = p ? 890 : 941;
  const dx = goldIsBigger ? roomy : tucked, dy = p ? 1051 : 531;
  const otherX = goldIsBigger ? tucked : roomy;
  dot(dx,dy,r+14,null,"#FFD467BB",3);
  dot(dx,dy,r,grad(dx,dy-r,dx,dy+r,"#FFEA93",gold,"#ED7438"),ink,6);
  local(dx,dy,r/320,()=>{
    g.beginPath(); g.arc(0,0,317,0,TAU); g.clip();
    // Mountains recede within the gold disc. The roadway is cropped at the
    // circle, so neither the car nor its contact shadow distorts the symbol.
    const drift = 64*d;
    local(-drift,0,1,()=>{
      shape("M-380 -5 L-291 -85 L-239 -55 L-145 -90 L-23 -28 L160 -67 L234 -34 L321 -110 L414 -53 V98 H-380Z","#EF9139");
      shape("M-380 -17 L-291 -85 L-313 -43 L-183 32 L-145 -90 L-88 23 L321 -110 L267 -41 L368 52 H-380Z","#FFB344");
      shape("M-380 12 L-305 -21 L-177 27 L-56 -12 L82 10 L219 -43 L273 -3 L397 -41 V108 H-380Z","#C05637");
    });
    rect(-320,73,640,252,grad(0,73,0,320,"#9A3134","#EA6933","#FFAA44"));
    for(let i=0;i<13;i++) rect(-320,76+i*19,640,2+i*.6,"#FFC452BA");
    const lane = (215*u)%294;
    for(let i=-1;i<=2;i++){
      const x = i*294-lane;
      poly([[x,173],[x+176,173],[x+139,185],[x-37,185]],"#FFDD79");
    }
  });
  dot(otherX,dy,smallR+10,null,ice,2);
  dot(otherX,dy,smallR,grad(otherX,dy-smallR,otherX,dy+smallR,paper,ice,steel),ink,4);
  type(((1-share)*100).toFixed(1)+"%",otherX,dy,smallR*1.68,smallR*.7,ink,"caption");

  type(card.title,x,y,w,91,paper,"title","center",3);
  type((share*100).toFixed(1)+"%",x,y+(p ? 211 : 213),w,245,gold,"number");
  band(card.band,x,y+(p ? 408 : 422),w,89);
  const left = x-w/2, right = x+w/2;
  [[part,card.partText],[whole-part,card.restText]].forEach(([n,text],i)=>{
    const yy = (p?1496:750)+i*(p?127:135);
    const color = i ? ice : gold;
    dot(left+17,yy,16,color,ink,3);
    type(i?card.restLabel:card.partLabel,left+54,yy,w*.43,38,paper,"label","left");
    type(text ?? formatNumber(n),right,yy,w*.48,67,color,"number","right");
    if(!i) rect(left,yy+64,w,2,"#CEDDF47D");
  });
}


/**
 * @param {object} cfg
 * @param {string} cfg.id          stage id
 * @param {string} cfg.title       stage/browser title
 * @param {number} [cfg.tail=3]    seconds held after the final card
 * @param {string} [cfg.bgm]       mixer preset
 * @param {Array}  cfg.cards       { kind, at, name, note, title, band, ... }
 */
export function mount(cfg) {
  const tail = cfg.tail ?? 3;
  const duration = +(cfg.cards[cfg.cards.length - 1].at + tail).toFixed(3);
  const scenes = cfg.cards.map((c, i) => ({
    ...c, start: c.at, end: cfg.cards[i + 1]?.at ?? duration,
  }));
  const captions = scenes.map(s => ({ start: s.start, end: s.end, text: s.note }));
  const events = [
    { t: 0, sfx: "impact" },
    ...scenes.slice(1).map(s => ({ t: Math.max(0, s.start - 0.2), sfx: "whoosh" })),
    ...scenes.flatMap(s => [0.23, 0.54, 0.85, 1.16, 1.56].map(o => ({ t: s.start + o, sfx: "data_tick" }))),
  ].sort((a, b) => a.t - b.t);

  stage = new ExplainerStage({
    id: cfg.id, title: cfg.title, duration, fps: 30, bg: sky,
    chapters: scenes.map(s => ({ start: s.start, title: s.name })),
    captions, events,
  });
  stage.meta.narration = captions.map(c => c.text).join(" ");
  stage.meta.bgm = cfg.bgm ?? "editorial_pulse";
  g = stage.ctx;

  stage.start((t, st) => {
    const i = scenes.findIndex(s => t < s.end);
    const index = i < 0 ? scenes.length - 1 : i;
    const card = scenes[index];
    const span = card.end - card.start;
    const u = t - card.start;
    g.lineJoin = "round";
    const entry = 1 - Easing.easeOutCubic(u / 0.53);
    const last = index === scenes.length - 1;
    const exit = last ? 0 : smoothstep(card.end - 0.38, card.end, t);
    const travel = u / span;
    const zoom = 0.97 + 0.015 * travel + 0.015 * exit - 0.042 * entry;
    const dx = st.isPortrait ? 0 : (index % 2 ? -1 : 1) * entry * 33;
    st.useCamera({ zoom, x: dx, y: st.isPortrait ? 26 * entry : 9 * entry }, () => {
      (card.kind === "share" ? drawShare : drawRank)(st, t, u, card, span);
    });
    // A continuous pass of reflected lane markings below the live type area.
    const cut = index && u < 0.29 ? u : !last && card.end - t < 0.29 ? t - card.end : null;
    if (cut !== null) {
      const front = lerp(st.W + 960, -820, (cut + 0.29) / 0.58);
      for (let k = 0; k < 3; k++) {
        const x = front + 135 * k, y = st.safe.bottom + 43 + k * 17;
        poly([[x, y], [x - 800, y + 13], [x - 730, y + 24], [x + 170, y + 9]], k === 1 ? gold : scarlet);
      }
    }
  });
}
