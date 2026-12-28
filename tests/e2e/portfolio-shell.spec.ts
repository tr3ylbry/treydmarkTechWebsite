import {expect,test} from '@playwright/test';

test.beforeEach(async({page})=>{
  await page.route('**/*',route=>{
    const request=route.request();
    if(request.url().includes('/api/inquiry'))return route.abort();
    if(request.isNavigationRequest()&&request.frame().parentFrame())return route.fulfill({contentType:'text/html',body:'<html><body style="margin:0;background:#ece8e1;height:3000px;font-family:system-ui"><h1 style="padding:24px">Client preview fixture</h1><button>Fixture control</button><p style="padding:24px">Native frame scrolling remains available.</p></body></html>'});
    return route.continue();
  });
});

for(const path of ['/','/projects'])for(const width of [320,375,639,640,768,1023,1024,1440]){
  test(`${path} ${width}px single browser shell and responsive previews`,async({page},info)=>{
    await page.setViewportSize({width,height:900});await page.goto(path);
    const shells=page.locator('.browser-preview-shell');await expect(shells).toHaveCount(path==='/'?2:6);
    for(const shell of await shells.all()){
      await shell.scrollIntoViewIfNeeded();
      await expect(shell.locator('.browser-chrome')).toHaveCount(1);
      const address=shell.locator('.browser-chrome a');
      await expect(address).toHaveAttribute('target','_blank');
      await expect(address).toHaveAttribute('rel','noopener noreferrer');
      expect(await address.evaluate(a=>{const box=a.getBoundingClientRect(),outer=a.closest('.browser-preview-shell')!.getBoundingClientRect();return box.width>100&&box.left>=outer.left&&box.right<=outer.right})).toBe(true);
      if(width<640){
        const image=shell.getByRole('img',{name:/mobile website preview/});await expect(image).toBeVisible();
        await expect.poll(()=>image.evaluate((i:HTMLImageElement)=>i.complete&&i.naturalWidth>0)).toBe(true);
        await expect(shell.getByRole('button',{name:/Explore Live Preview/})).toHaveCount(0);
        await expect(shell.getByRole('link',{name:'View Live Site',exact:true})).toBeVisible();
      }else{
        const preview=shell.locator('[data-live-preview]');await expect(preview).toBeVisible();
        await expect(preview.locator('iframe')).toHaveAttribute('sandbox','allow-scripts allow-forms allow-same-origin');
        const stage=preview.locator('.browser-stage');
        const before=(await stage.boundingBox())!;
        await preview.getByRole('button',{name:/Explore Live Preview/}).click();
        await expect(preview.getByRole('button',{name:/Exit preview:/})).toBeFocused();
        // Ignore subpixel transform rounding while detecting visible layout changes.
        expect((await stage.boundingBox())!.height).toBeCloseTo(before.height,1);
        await preview.getByRole('button',{name:/Exit preview:/}).click();
        await expect(preview.getByRole('button',{name:/Explore Live Preview/})).toBeFocused();
      }
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const articles=page.locator('main article').filter({has:page.locator('.browser-preview-shell')});
    if (path === '/projects') {
      await expect(articles.locator('h2')).toHaveText([
        'Luxe Realty Photography', 'Sell With Casey James', 'Jorge Pensky Tennis Academy',
        'The Brassanovas', 'Heart of the Matter School of Music', 'Hondo’s Handyman',
      ]);
      // Layout offsets ignore the cards' hover and entrance transforms.
      const cards = await articles.evaluateAll(nodes => nodes.map(node => {
        const card = node as HTMLElement;
        return { x: card.offsetLeft, y: card.offsetTop, width: card.offsetWidth };
      }));
      const rows = width >= 1024 ? [[0], [1, 2], [3], [4, 5]] : cards.map((_, i) => [i]);
      const gridWidth = await articles.first().evaluate(card => card.parentElement!.clientWidth);
      let previousTop = -1;
      for (const [first, second] of rows) {
        const left = cards[first];
        expect(left.y).toBeGreaterThan(previousTop);
        previousTop = left.y;
        if (second === undefined) {
          expect(left.width).toBe(gridWidth);
        } else {
          const right = cards[second];
          expect(right.y).toBe(left.y);
          expect(right.x).toBeGreaterThanOrEqual(left.x + left.width);
          expect(Math.abs(right.width - left.width)).toBeLessThanOrEqual(1);
          expect(Math.abs(right.x + right.width - left.x - gridWidth)).toBeLessThanOrEqual(1);
        }
      }
    }
    await shells.first().evaluate(shell=>window.scrollTo({top:shell.getBoundingClientRect().top+scrollY-100,behavior:'instant'}));
    await shells.first().screenshot({path:info.outputPath(`shell-${width}-paused.png`)});
    if(width>=640){
      await shells.first().getByRole('button',{name:/Explore Live Preview/}).click();
      await shells.first().screenshot({path:info.outputPath(`shell-${width}-active.png`)});
      const iframe=await shells.first().locator('iframe').elementHandle();
      const frame=await iframe!.contentFrame();
      await frame!.getByRole('button',{name:'Fixture control'}).hover();
      await page.mouse.wheel(0,300);
      await expect.poll(()=>frame!.evaluate(()=>window.scrollY)).toBeGreaterThan(0);
      await shells.first().getByRole('button',{name:/Exit preview:/}).click();
    }
  });
}

test('mobile preview reserves its image height before loading',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  const held: Array<()=>Promise<void>>=[];let ready=false;
  await page.route('**/_next/image?**',route=>ready?route.continue():new Promise<void>(resolve=>held.push(async()=>{await route.continue();resolve();})));
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const image=page.locator('.browser-preview-shell').first().getByRole('img');
  await image.scrollIntoViewIfNeeded();const before=(await image.boundingBox())!;
  ready=true;await Promise.all(held.map(release=>release()));
  await expect.poll(()=>image.evaluate((i:HTMLImageElement)=>i.complete&&i.naturalWidth>0)).toBe(true);
  const after=(await image.boundingBox())!;expect(after.height).toBeCloseTo(before.height,1);expect(after.width).toBeCloseTo(before.width,1);
});
