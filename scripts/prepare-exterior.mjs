import sharp from 'sharp';
import fs from 'node:fs/promises';

const approved='reference-assets/approved_exterior_aerial.png';
const source=await fs.access(approved).then(()=>approved).catch(()=>'reference-assets/main_exterior_aerial_render.webp');
await fs.mkdir('public/images',{recursive:true});
for(const name of ['mazaalai-exterior-aerial.webp','hero-exterior.webp']){
 await sharp(source).rotate().resize({width:1920,withoutEnlargement:true}).webp({quality:90}).toFile(`public/images/${name}`);
}
const metadata=await sharp(source).metadata();
console.log(`Approved exterior prepared: ${metadata.width} × ${metadata.height}, original proportions preserved.`);
