import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { allApartmentPlans, apartmentPlans, apartmentPositions, blocks, getFloorPlans, getUnitPlan, pricing, project, residentialFloors } from '../data/project.ts';
import { buildingFloorAt, residentialFloorAt } from '../lib/floor-hit.ts';
import { interiorTraces } from '../data/interiors.ts';

test('all 270 positions remain unassigned until a verified mapping is supplied',()=>{
 assert.equal(blocks.length*residentialFloors.length*apartmentPositions.length,270);
 for(const b of blocks)for(const f of residentialFloors)for(const p of apartmentPositions)assert.equal(getUnitPlan(b.id,f,p),null);
 assert.equal(project.apartmentsPerBlock,90);
});
test('all residential floor bands are precise and unrelated surfaces are excluded',()=>{
 for(let floor=1;floor<=12;floor++)assert.equal(buildingFloorAt((floor-.5)*3.2,true),floor);
 for(let floor=3;floor<=12;floor++){
  assert.equal(residentialFloorAt((floor-.5)*3.2,true),floor);
  assert.equal(residentialFloorAt((floor-.5)*3.2,false),null);
 }
 assert.equal(residentialFloorAt(6.39,true),null);
 assert.equal(residentialFloorAt(38.4,true),null);
 assert.equal(residentialFloorAt(42,true),null);
 assert.equal(buildingFloorAt(42,true),null);
 assert.equal(buildingFloorAt(.15,true),null);
});
test('floor plan browsing preserves unconfirmed mappings and excludes commercial levels',()=>{
 assert.deepEqual(getFloorPlans('A',1).plans,[]);
 assert.deepEqual(getFloorPlans('C',2).plans,[]);
 const result=getFloorPlans('B',8);
 assert.equal(result.mapped,false);assert.equal(result.plans.length,10);
});
test('published catalogue contains only the ten individual source plans',async()=>{
 assert.equal(allApartmentPlans.length,10);
 assert.ok(allApartmentPlans.every(p=>p.source==='individual'));
 for(const plan of allApartmentPlans){await fs.access(`public${plan.image}`);const image=await sharp(`public${plan.preview}`).metadata();assert.equal(image.hasAlpha,true,'Isolated plan images must retain transparency');}
 for(const plan of apartmentPlans)assert.ok(interiorTraces[plan.id],'Each individual source plan has its own traced 3D arrangement');
});
test('catalogue preserves exactly the verified areas and original assets',async()=>{
 assert.deepEqual(apartmentPlans.map(p=>p.area),[35.47,35.61,46.67,46.69,46.71,46.83,48.55,49.84,70.36,74.8]);
 for(const plan of apartmentPlans){await fs.access(`public${plan.image}`);await fs.access(`public${plan.preview}`);}
 assert.equal(pricing.currentOfferConfirmed,false);
});
test('compressed real 3D asset retains three selectable blocks and detailed site geometry',async()=>{
 await MeshoptDecoder.ready;
 const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
 const doc=await io.read('public/models/mazaalai-complex.glb');
 const nodes=doc.getRoot().listNodes();
 const green=doc.getRoot().listMaterials().find(m=>m.getName()==='green');
 assert.ok(green,'Facade green material must be preserved');
 const toLinear=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
 const expected=[24,61,50].map(c=>toLinear(c/255));
 green.getBaseColorFactor().slice(0,3).forEach((value,i)=>assert.ok(Math.abs(value-expected[i])<.001,'GLB colors must be exported in linear space'));
 for(const id of ['A','B','C']) {
  const block=nodes.find(n=>n.getName()===`Block_${id}`);
  assert.ok(block);assert.equal(block.getExtras().blockId,id);assert.ok(block.listChildren().length>=5);
 }
 assert.ok(nodes.some(n=>n.getName()==='Central_two_floor_building'));
 assert.ok(nodes.some(n=>n.getName()==='Site'));
 const rear=nodes.find(n=>n.getName()==='Rear_parking');
 assert.ok(rear,'The owner-confirmed rear parking must be included');
 assert.ok(rear.listChildren().some(n=>n.getName().includes('asphalt')));
 assert.ok(rear.listChildren().some(n=>n.getName().includes('car')));
 const triangles=doc.getRoot().listMeshes().reduce((sum,m)=>sum+m.listPrimitives().reduce((s,p)=>s+(p.getIndices()?.getCount()||0)/3,0),0);
 assert.ok(triangles>20000,`Detailed geometry expected; got ${triangles} triangles`);
 assert.ok(triangles<250000,'Keep mobile polygon budget sensible');
 assert.ok((await fs.stat('public/models/mazaalai-complex.glb')).size<1_000_000);
});
