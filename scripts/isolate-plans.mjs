import sharp from 'sharp';
import fs from 'node:fs/promises';

// Image-coordinate masks follow the existing rendered apartment footprints.
// They remove poster text, logos, scenery and compasses without redrawing a plan.
const outlines={
 '1room_35-47sqm':[[51.2,15],[84.9,15],[86,71.4],[62.2,71.4],[61.8,96],[47.6,94],[49.1,70],[49.6,42]],
 '1room_35-61sqm':[[49.8,15.2],[86,15.2],[88.4,68.8],[87,69],[87,89.5],[75.2,89.5],[75.2,69],[48.7,69]],
 '2room_46-67sqm':[[46,18.1],[68.5,18.1],[68.5,26.1],[90.3,26.1],[92.4,74.9],[62.8,74.9],[62.8,95.3],[35.1,95.3],[35.5,71.2],[45.3,71.2]],
 '2room_46-69sqm':[[40.5,19.5],[64.4,19.5],[64.4,26.5],[92.8,26.5],[95,79.7],[73,79.7],[73.4,90],[50.3,90],[50.5,37.5],[40.3,37.5]],
 '2room_46-71sqm':[[66.2,16],[91.3,16],[92.5,37],[80.4,37],[82.4,90],[61.3,90],[61.3,81],[40.8,81],[41.7,35.4],[66.2,35.4]],
 '2room_46-83sqm':[[62,16],[83,16],[83,21],[86.6,21],[89,65.8],[97,65.8],[98.7,89.2],[69.6,89.2],[69.6,72],[44.2,72],[46.5,21],[62,21]],
 '2room_48-55sqm':[[48.7,17.3],[68.2,17.3],[68.2,25.7],[89.5,25.7],[92.2,75.2],[75,75.2],[75,94.2],[36.4,94.2],[36.6,71.8],[47.2,71.8]],
 '2room_49-84sqm':[[64.3,15.5],[85,15.5],[85,23],[87.1,23],[89,60],[96.5,60],[98.8,92.4],[59.6,92.4],[59.6,75.2],[44.2,75.2],[46.5,23],[64.3,23]],
 '3room_70-36sqm':[[46.2,22.6],[96.8,22.6],[97.5,40.2],[88.2,40.2],[89.8,86],[72.3,86],[72.3,95.2],[55.8,95.2],[55.8,86],[37,86],[38.4,39.9],[46.2,39.9]],
 '3room_74-80sqm':[[45.2,22.7],[95.2,22.7],[96.8,40.5],[99.7,86.5],[72.7,86.5],[72.7,95.5],[55.2,95.5],[55.2,86.5],[36.5,86.5],[38,39.8],[45.2,39.8]],
};
await fs.mkdir('public/floor-plans/isolated',{recursive:true});
const thumbnails=[];
for(const [id,points]of Object.entries(outlines)){
 const input=`reference-assets/apartment_${id}.webp`;
 const {width,height}=await sharp(input).metadata();
 const polygon=points.map(([x,y])=>`${x*width/100},${y*height/100}`).join(' ');
 const mask=Buffer.from(`<svg width="${width}" height="${height}"><polygon points="${polygon}" fill="white" stroke="white" stroke-width="3" stroke-linejoin="round"/></svg>`);
 const isolated=await sharp(input).ensureAlpha().composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
 const output=`public/floor-plans/isolated/${id}.webp`;
 await sharp(isolated).trim({background:'#00000000',threshold:5}).webp({quality:95,alphaQuality:100}).toFile(output);
 const index=thumbnails.length;
 thumbnails.push({input:await sharp(output).resize(280,340,{fit:'contain',background:'#f5f2ea'}).png().toBuffer(),left:index%5*280,top:Math.floor(index/5)*340});
}
await sharp({create:{width:1400,height:680,channels:3,background:'#f5f2ea'}}).composite(thumbnails).png().toFile('reference-assets/isolated-plans-review.png');
console.log('Prepared 10 isolated apartment images, preserving the supplied interior pixels.');
