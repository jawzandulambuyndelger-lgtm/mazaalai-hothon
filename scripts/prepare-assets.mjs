import sharp from 'sharp';
import fs from 'node:fs/promises';
await fs.mkdir('public/images', { recursive: true });
await fs.mkdir('public/floor-plans', { recursive: true });
const files = await fs.readdir('reference-assets');
for (const name of files.filter(n => n.endsWith('.webp'))) {
  const isPlan = name.startsWith('apartment_');
  await fs.copyFile(`reference-assets/${name}`, `public/${isPlan ? 'floor-plans' : 'images'}/${name}`);
  if (isPlan) {
    const meta = await sharp(`reference-assets/${name}`).metadata();
    const left = Math.round(meta.width * .365), top = Math.round(meta.height * .11);
    await sharp(`reference-assets/${name}`).extract({ left, top, width: meta.width - left, height: Math.round(meta.height * .84) }).resize({ width: 850, withoutEnlargement: true }).webp({ quality: 85 }).toFile(`public/floor-plans/preview_${name.slice(10)}`);
  }
}
// Isolate the actual supplied golden bear, keeping its contours and highlights.
const { data, info } = await sharp('reference-assets/mazaalai_logo.webp').extract({ left: 490, top: 100, width: 750, height: 590 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i=0;i<data.length;i+=4) {
 const chroma=data[i]-data[i+2]; data[i+3]=Math.round(Math.max(0,Math.min(1,(chroma-8)/28))*255);
}
await sharp(data,{raw:info}).trim().resize({width:280}).png().toFile('public/images/mazaalai-bear.png');
await sharp('public/images/mazaalai-bear.png').resize(96,96,{fit:'contain',background:'#103d2f'}).png().toFile('app/icon.png');
// Reuse the latest owner-supplied exterior when regenerating site assets.
await import('./prepare-exterior.mjs');
await import('./isolate-plans.mjs');
console.log('Reference images, original plans, plan previews and bear identity prepared.');
