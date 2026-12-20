import { framedWindow } from './facade-relief.js';

const stone = '#f6e2be';
const metal = '#364955';

// Baked bands of sky and street color keep the glazing in the masonry batch.
function glazing(left, width, bottom, top, rect, poly) {
  const panes = Math.max(2, Math.round(width / 1.55));
  const step = width / panes;
  const height = top - bottom;
  rect(left,bottom,width,height,metal,0.035);
  for (let i = 0; i < panes; i++) {
    const x = left + step*i + 0.05;
    const w = step - 0.1;
    const horizon = bottom + height * (0.34 + 0.16*i/panes);
    rect(x,bottom+0.12,w,height-0.24,i%3 ? '#80a8bc' : '#7197ad',0.06);
    rect(x,bottom+0.12,w,horizon-bottom-0.12,'#536c77',0.075);
    poly([[x,horizon],[x+w,horizon+0.18],[x+w,horizon+0.63],[x,horizon+0.45]],'#b8ced2',0.09);
  }
  const rows = Math.max(2,Math.round(height/2));
  for (let i = 1; i < rows; i++) rect(left,bottom+height*i/rows,width,0.07,metal,0.12);
}

// The three long edges run from Maksima Gorkog toward the centre.
// Continue the sand finish around the short return at the junction.
export function sandWings(edge,top,count,length,rect,poly) {
  if (edge === 1) {
    glazing(0,length,0,top,rect,poly);
    return;
  }
  const mid = top / 2;
  rect(0,0,length,mid,'#b88754',0.02);
  rect(0,0,length,0.55,'#847261',0.04);
  rect(0,mid-0.12,length,0.24,stone,0.16);
  rect(0,top-0.45,length,0.28,stone,0.19);
  const step = length/count;
  for (let i = 0; i < count; i++) {
    const x = (i+0.5)*step;
    const door = i === 2;
    framedWindow(x,door ? 0.14 : 0.98,1.87,door ? 4.34 : 3.5,rect);
    framedWindow(x,mid+0.86,1.87,3.64,rect);
    rect(x-1.16,mid+0.63,2.32,0.18,stone,0.15);
  }
  // Shallow projecting eaves on the solid wings only.
  const tile = '#804b39';
  rect(0,top-0.17,length,0.17,tile,0.52);
  poly([[0,top-0.17,0],[length,top-0.17,0],[length,top-0.17,0.52],[0,top-0.17,0.52]],'#543a32');
  if (edge > 2) {
    poly([[0,top,0.52],[length,top,0.52],[length,top,0],[0,top,0]],tile);
    return;
  }
  const a = [0,top,0.52], b = [length,top,0.52];
  const c = [length,top,-4], d = [0,top,-4];
  const l = [2,top+1.8,-2], r = [length-2,top+1.8,-2];
  poly([a,b,r,l],tile);
  poly([b,c,r],tile);
  poly([c,d,l,r],tile);
  poly([d,a,l],tile);
}

export function glassStorey(edge,top,count,length,rect,poly) {
  const split = length*0.76;
  rect(0,0,split,4.6,'#f3f2ea',0.02);
  for (let i = 0; i < count-1; i++) {
    const x = i*split/(count-1);
    rect(x+0.22,0.14,split/(count-1)-0.44,3.7,metal,0.06);
    rect(x+0.32,0.24,split/(count-1)-0.64,3.44,'#647f8c',0.09);
  }
  glazing(0,split,4.6,top,rect,poly);
  glazing(split,length-split,0,top,rect,poly);
}

export function sandBlock(edge,top,count,length,rect,poly) {
  const step = length/count;
  glazing(0,step,0,top,rect,poly);
  for (let level = 0; level < 3; level++) {
    const y = level * top / 3;
    rect(step,y+top/3-0.26,length-step,0.18,stone,0.14);
    for (let i = 1; i < count; i++) {
      const door = level === 0 && i === 2;
      framedWindow((i+0.5)*step,y+(door ? 0.14 : 0.8),1.68,door ? 3.13 : 2.47,rect);
    }
  }
}
