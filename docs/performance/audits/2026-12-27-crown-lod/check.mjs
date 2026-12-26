import assert from 'node:assert/strict';
import {Group, Matrix4} from 'three';
import scene from './public/scene.json' with { type: 'json' };
import {addStreetFurniture} from './src/environment/street-furniture.js';
const group = new Group();
addStreetFurniture(group, scene);
const matrices = name => group.children.filter(m=>m.name===name).flatMap(m=>{
    const a = new Matrix4();
    return Array.from({length:m.count},(_,i)=>{m.getMatrixAt(i,a);return a.toArray()});
}).sort();
const trees = matrices('Square trees');
assert.equal(trees.length,42);
console.log(JSON.stringify(trees));
if(group.updateCrowns){
    const camera = {position:{y:4.7},projectionMatrix:{elements:{5:1}}};
    for(const tree of trees){
        for(const [pixels,visible] of [[47,false],[49,false],[59,false],[61,true],[59,true],[49,true],[47,false]]){
            camera.position.x=tree[12]+4.16*360/pixels;
            camera.position.z=tree[14];
            group.updateCrowns(camera,720);
            assert.deepEqual(matrices('Square trees'),trees);
            const tips=matrices('Crown tips');
            assert.equal(tips.some(m=>m[12]===tree[12]&&m[14]===tree[14]),visible);
            for(const m of tips)assert.ok(trees.some(t=>t.every((v,i)=>v===m[i])));
        }
    }
    console.error('42 trees passed both thresholds');
}
