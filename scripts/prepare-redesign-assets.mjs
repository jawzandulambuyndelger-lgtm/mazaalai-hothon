import sharp from 'sharp';
import fs from 'node:fs/promises';
await fs.mkdir('public/floor-plans/poster',{recursive:true});
const source='reference-assets/marketing_project_poster_and_plans.webp';
const crops=[
 ['east-1',42,814,205,239],['east-2',255,814,166,239],['east-3',440,814,177,239],['east-4',640,814,176,239],['east-5',823,814,199,239],
 ['west-1',42,1105,257,260],['west-2',330,1105,180,260],['west-3',542,1105,198,260],['west-4',768,1105,249,260],
];
for(const [id,left,top,width,height]of crops)await sharp(source).extract({left,top,width,height}).webp({quality:95}).toFile(`public/floor-plans/poster/${id}.webp`);
await sharp('reference-assets/marketing_location_project_info.webp').extract({left:460,top:859,width:644,height:338}).webp({quality:95}).toFile('public/images/project-location-reference.webp');
console.log('Nine separate poster variants and the supplied location reference extracted. No geometry or coordinates inferred.');
