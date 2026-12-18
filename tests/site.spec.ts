import { test, expect } from '@playwright/test';
import { PerspectiveCamera, Vector3 } from 'three';
import { blocks } from '../data/project';
test('bilingual website, 3D selections, apartment catalogue and accessible plan preview',async({page},testInfo)=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await expect(page.getByRole('heading',{level:1})).toContainText('Тайван амьдрал,');
 await expect(page.locator('.hero-buttons')).toHaveCSS('opacity','1');
 await page.screenshot({path:`test-results/${testInfo.project.name}-hero.png`});
 await page.locator('#explorer').scrollIntoViewIfNeeded();
 await expect(page.locator('canvas')).toBeVisible();
 await expect(page.locator('.building-label')).toHaveCount(3,{timeout:30000});
 await expect(page.locator('.scene-loading')).toHaveCount(0,{timeout:30000});
 await expect(page.locator('.building-label').first()).toBeVisible();
 await page.locator('.model-stage').scrollIntoViewIfNeeded();
 await page.locator('.model-stage').screenshot({path:`test-results/${testInfo.project.name}-model.png`});
 await page.locator('.block-options button').filter({hasText:'C'}).click();
 await page.locator('.floor-options button').filter({hasText:/^12$/}).click();
 await expect(page.locator('.floor-plans-dialog')).toBeVisible();
 await expect(page.locator('#floor-plans-title')).toContainText('C блок / 12-р давхар');
 await expect(page.locator('.floor-plans-notice')).toContainText('оноолт баталгаажаагүй');
 await expect(page.locator('.floor-plan-grid .plan-card')).toHaveCount(10);
 await page.locator('.floor-plan-grid .plan-card').first().click();
 await expect(page.locator('.compact-plan-dialog')).toBeVisible();
 await expect(page.locator('#plan-dialog-title')).toContainText('35.47');
 await expect(page.locator('.plan-detail-copy')).toContainText('2.32');
 await expect(page.locator('.plan-detail-image img')).toHaveCSS('object-fit','contain');
 await expect(page.locator('.plan-detail-image')).toHaveAttribute('aria-busy','false');
 expect((await page.locator('.plan-detail-image').boundingBox())!.height).toBeLessThan(page.viewportSize()!.height*.65);
 await page.locator('.compact-plan-dialog').screenshot({path:`test-results/${testInfo.project.name}-plan-details.png`});
 await page.locator('.compact-plan-dialog').getByRole('button',{name:'Хаах',exact:true}).click();
 await expect(page.locator('.position-options,.unit-result')).toHaveCount(0);
 if(testInfo.project.name==='mobile'){
  expect((await page.locator('.floor-options button').first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
 }
 await expect(page.locator('.apartment-selection,.selection-fields')).toHaveCount(0);
 await expect(page.locator('.site-header .language-switch,.site-header .nav-phone')).toHaveCount(0);
 await page.locator('#explorer').scrollIntoViewIfNeeded();
 await page.screenshot({path:`test-results/${testInfo.project.name}-explorer.png`});
 const canvas=page.locator('canvas');await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox();
 if(box){await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width*.7,box.y+box.height*.5,{steps:10});await page.mouse.up();await page.mouse.wheel(0,-150);}
 await page.locator('.block-options button').nth(1).click();
 await expect(page.locator('.block-options button').nth(1)).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.floor-options button[aria-pressed=true]')).toHaveText('12');
 await page.locator('#apartments').scrollIntoViewIfNeeded();
 await expect(page.locator('.plan-card')).toHaveCount(10);
 await page.locator('.room-filters button').nth(2).click();
 await expect(page.locator('.plan-card')).toHaveCount(6);
 await page.locator('.plan-card').first().click();
 const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
 await expect(dialog.getByRole('heading',{level:2})).toContainText('46.67');
 await expect(dialog.locator('.plan-detail-image img')).toBeVisible();
 await expect(dialog.locator('.zoom-tools,.original-toggle,.dialog-image-sizer')).toHaveCount(0);
 await dialog.getByRole('button',{name:'Дараагийн төлөвлөлт'}).click();
 await expect(dialog.getByRole('heading',{level:2})).toContainText('46.69');
 await dialog.getByRole('button',{name:'Тавилгатай 3D төлөвлөлт',exact:true}).click();
 await expect(dialog.locator('.interior-viewport canvas')).toBeVisible();
 await expect(dialog.locator('.interior-note')).toContainText('хэмжээсгүй');
 await dialog.locator('.interior-viewport').screenshot({path:`test-results/${testInfo.project.name}-interior.png`});
 await dialog.getByRole('button',{name:'360° интерьер',exact:true}).click();
 await expect(dialog.locator('.interior-unavailable')).toContainText('панорама');
 await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();
 await expect(page.locator('a[href="tel:+97699894316"]').first()).toBeAttached();
 await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
 await page.goto('/en');
 await expect(page.getByRole('heading',{level:1})).toContainText('A peaceful life.');
 await expect(page.locator('html')).toHaveAttribute('lang','en');
 await expect(page).toHaveTitle('Mazaalai Khotkhon | A peaceful life. A valuable future.');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 expect(errors).toEqual([]);
});
test('floor raycasting is accurate on A/B/C and touch requires confirmation',async({page},testInfo)=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 await page.locator('.model-stage').scrollIntoViewIfNeeded();
 await expect(page.locator('.scene-loading')).toHaveCount(0,{timeout:30000});
 await expect(page.locator('.building-label').first()).toBeVisible();
 const candidates=testInfo.project.name==='mobile'?blocks.filter(b=>b.id==='B'):blocks;
 for(const b of candidates){
  await page.locator('.block-options button').filter({hasText:b.id}).click();
  await page.locator('canvas').scrollIntoViewIfNeeded();
  const box=(await page.locator('.model-stage canvas').boundingBox())!;
  const aspect=box.width/box.height,fit=Math.max(1,.9/aspect);
  const camera=new PerspectiveCamera(40,aspect,.5,1200);
  camera.position.set(b.position[0]+52*fit,19+46*fit,b.position[2]+84*fit);
  camera.lookAt(b.position[0],19,b.position[2]);camera.updateMatrixWorld();
  for(const floor of testInfo.project.name==='mobile'?[8]:[1,2,3,4,5,6,7,8,9,10,11,12]){
   const point=new Vector3(b.position[0]+7.3,(floor-.5)*3.2,b.position[2]).project(camera);
   const x=box.x+(point.x+1)*box.width/2,y=box.y+(1-point.y)*box.height/2;
   if(testInfo.project.name==='mobile'){
    await page.touchscreen.tap(x,y);
    await expect(page.locator('.floor-tooltip')).toHaveAttribute('data-floor',String(floor));
    await expect(page.locator('.floor-options button[aria-pressed=true]')).toHaveText('7');
    await page.touchscreen.tap(x,y);
    await expect(page.locator('.floor-options button[aria-pressed=true]')).toHaveText(String(floor));
    await expect(page.locator('.floor-plans-dialog')).toBeVisible();
    await page.locator('.floor-plans-dialog').getByRole('button',{name:'Хаах',exact:true}).click();
   }else{
    await page.mouse.move(x,y);
    await expect(page.locator('.floor-tooltip')).toHaveAttribute('data-block',b.id);
    await expect(page.locator('.floor-tooltip')).toHaveAttribute('data-floor',String(floor));
    await expect(page.locator('.floor-tooltip')).toHaveText(`${String(floor).padStart(2,'0')}-р давхар`);
   }
  }
 }
 expect(errors).toEqual([]);
});
test('location filters, camera destinations, source images and simplified prices',async({page},testInfo)=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 await page.locator('.model-stage').scrollIntoViewIfNeeded();
 await expect(page.locator('.scene-loading')).toHaveCount(0,{timeout:30000});
 for(let i=0;i<5;i++){
  const previous=await page.locator('.building-label').first().getAttribute('style');
  await page.locator('.scene-location-menu button').nth(i).click();
  await expect(page.locator('.scene-location-menu button').nth(i)).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.scene-location-menu button[aria-pressed=true]')).toHaveCount(1);
  await expect.poll(()=>page.locator('.building-label').first().getAttribute('style')).not.toBe(previous);
  if(i===1){await page.locator('.model-stage').scrollIntoViewIfNeeded();await page.locator('.model-stage').screenshot({path:`test-results/${testInfo.project.name}-rear-parking.png`});}
 }
 await page.locator('#location').scrollIntoViewIfNeeded();
 await expect(page.locator('.primary-nav a[href="#location"]')).toHaveAttribute('aria-current','location');
 await expect(page.locator('.nearby-list>button')).toHaveCount(3);
 await page.locator('.nearby-list>button').first().click();
 await expect(page.locator('.nearby-marker[aria-pressed=true]')).toHaveCount(1);
 await page.getByRole('tab',{name:'Боловсрол',exact:true}).click();
 await expect(page.locator('.nearby-list>button')).toHaveCount(1);
 await page.getByRole('tab',{name:'Худалдаа',exact:true}).click();
 await expect(page.locator('.nearby-empty')).toBeVisible();
 await page.getByRole('tab',{name:'Эрүүл мэнд',exact:true}).click();
 await expect(page.locator('.nearby-list>button')).toHaveCount(1);
 await expect(page.locator('.environment-image img')).toHaveCSS('object-fit','contain');
 await expect(page.locator('.standard-price')).toContainText('3,800,000');
 await expect(page.locator('.promo-price')).toContainText('1,590,000');
 await expect(page.locator('.promo-price')).toContainText('Эхний 100% бэлэн төлөлт хийсэн 10 хүнд');
 await expect(page.locator('.promo-price em,.pricing-title>p')).toHaveCount(0);
 await page.locator('#apartments').scrollIntoViewIfNeeded();
 await expect(page.locator('.plan-card')).toHaveCount(10);
 await expect(page.locator('.plan-card.poster,.catalogue-source-tabs')).toHaveCount(0);
 // Force each source image to load in its original-image dialog.
 for(let i=0;i<10;i++){
  await page.locator('.plan-card').nth(i).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect.poll(()=>page.locator('.plan-detail-image img').evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.getByRole('dialog').getByRole('button',{name:'Хаах',exact:true}).click();
 }
 await page.locator('#location').scrollIntoViewIfNeeded();await page.screenshot({path:`test-results/${testInfo.project.name}-location.png`});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 if(testInfo.project.name==='desktop'){
  await page.setViewportSize({width:820,height:1180});
  await page.locator('#environment').scrollIntoViewIfNeeded();
  await expect(page.locator('.environment-image img')).toHaveCSS('object-fit','contain');
  await page.screenshot({path:'test-results/tablet-environment.png'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
test('navigation and reduced motion work on small screens',async({page},testInfo)=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 if(testInfo.project.name==='mobile'){
  const toggle=page.getByRole('button',{name:'Цэс нээх'});await toggle.click();
  await expect(page.locator('.primary-nav')).toBeVisible();
  await page.locator('.primary-nav').getByRole('link',{name:'Байрны сонголт'}).click();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
 }
 await page.locator('#contact').scrollIntoViewIfNeeded();
 await expect(page.locator('.contact-call')).toHaveAttribute('href','tel:+97699894316');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});
