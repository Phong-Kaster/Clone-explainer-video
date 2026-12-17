// Episode 01 thumbnail · McDonald's in Vietnam.
//
// Pasted into the restyled flat-motion demo by
// projects/_tools/restyle_flat_motion.py, so it draws with that file's
// primitives (local, box, oval, path, line, person) and the DNA bindings
// (CMAP, INKED, HANDR) rather than importing anything.
//
//   python projects/_tools/restyle_flat_motion.py out/thumbnail/mcd.html \
//       --scene projects/mcd-vietnam/thumbnail/scene.js
//
// No brand mark is drawn. The headline names the brand (nominative use); the
// picture carries the argument. THUMB_LINES is set by the host page.

const SKY="#5A6472", GROUND="#9FB0A8", BONE="#EFEADF", BRICK="#B4553F",
      CRUST="#C8714A", CRUMB="#D9A24B", HERB="#6E8B5E", DARK="#22262B";

const LINES = window.THUMB_LINES ?? ["McDONALD'S", "LOST VIETNAM"];

// A bánh mì has to read as LONG at the 320px a thumbnail actually gets shown
// at, or it turns into a pizza: pointed ends, a shallow lens of filling,
// small blobs along the split.
function banhmiShape() {
  path("M-440 0Q-388 -76 -205 -82L205 -82Q388 -76 440 0Q388 76 205 82L-205 82Q-388 76 -440 0Z",CRUST);
  path("M-392 -16Q-300 -64 -150 -68L210 -66Q348 -60 392 -18Q300 -40 150 -42L-170 -44Q-300 -40 -392 -16Z",CRUMB);
  path("M-372 10Q-200 -36 0 -32Q200 -36 372 10Q200 44 0 40Q-200 44 -372 10Z",BONE);
  for(const [dx,col] of [[-296,HERB],[-200,BRICK],[-104,HERB],[-8,BRICK],
                         [88,HERB],[184,BRICK],[280,HERB]])
    oval(dx,4,52,20,col);
  for(const dx of [-230,-78,74,226]) path(`M${dx-40} -58Q${dx} -74 ${dx+40} -54`,CRUST,12);
}

function burgerShape() {
  path("M-128 -38Q-128 -144 0 -144Q128 -144 128 -38Z",CRUMB);
  for(const [dx,dy] of [[-62,-86],[-6,-108],[56,-84],[26,-60],[-36,-56]])
    oval(dx,dy,13,8,BONE);
  box(-134,-38,268,26,HERB,8);
  box(-128,-12,256,36,DARK,9);
  box(-134,24,268,22,CRUMB,8);
  path("M-128 46H128Q128 108 0 108Q-128 108 -128 46Z",CRUST);
}

function slash(x,y,s) {
  local(x,y,s,0,()=>{
    for(const d of [-1,1]) line(-150*d,-150,150*d,150,BRICK,42);
  });
}

function priceTag(x,y,s,angle,text) {
  local(x,y,s,angle,()=>{
    INKED(()=>{
      box(-196,-74,392,148,BONE,18);
      oval(-150,0,15,15,SKY);
    },-200,-78,200,78);
    st.drawText(text,28,2,{align:"center",baseline:"middle",
      family:'"Arial Black","Arial",sans-serif',size:86,weight:900,
      color:BRICK,maxWidth:300});
  });
}

function headline(text,x,y,size,color,weight) {
  st.drawText(text,x,y,{align:"left",baseline:"middle",
    family:'"Arial Black","Arial",sans-serif',size,weight,color,maxWidth:1240});
}

function thumbnail() {
  const W=st.W, H=st.H;
  box(0,0,W,H,SKY);
  box(0,H*0.74,W,H,GROUND);
  box(0,H*0.74-9,W,9,DARK);

  local(1704,286,0.52,0.07,()=>INKED(burgerShape,-150,-160,150,124));
  slash(1704,272,0.47);
  local(1436,726,1.02,-0.15,()=>INKED(banhmiShape,-452,-96,452,96));
  priceTag(1106,536,1,-0.07,"₫25,000");

  // Cropped at the bottom edge so the face sits high in the frame.
  person("trader",360,764,2.32,0.9,{
    bust:true, look:1, angry:true, radius:22*HANDR,
    tilt:-0.06, faceScale:1.05,
    left:[-142,168,null,[-124,176]], right:[118,150,"palm",[142,158]],
  });

  headline(LINES[0], 88, 150, 136, BONE,  900);
  headline(LINES[1], 88, 292, 136, BRICK, 900);
}

st.start(()=>{
  c.lineJoin="round"; c.lineCap="round";
  thumbnail();
});
