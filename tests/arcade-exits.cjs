// Run with Playwright and Chromium installed. Pass a different arcade root as argv[2].
const {chromium} = require('playwright');
const assert = require('node:assert/strict');

async function check() {
  const root = new URL(process.argv[2] || 'https://egwoo.github.io/arcade/');
  const browser = await chromium.launch(process.env.CHANNEL ? {channel:process.env.CHANNEL} : {});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    page.setDefaultTimeout(12000);
    await page.goto(root.href);
    const games = await page.locator('main a[data-for]').evaluateAll(cards =>
      cards.map(card => ({name:card.querySelector('h2').textContent,url:card.href})));
    assert.ok(games.length, 'No games found in the arcade');
    for (const game of games) {
      // A fresh navigation catches games that only work with a browser Back button.
      await page.goto(game.url, {waitUntil:'domcontentloaded'});
      const pause = page.locator('#pz');
      if (await pause.count()) await pause.tap();
      const exit = page.locator('a:visible, button:visible').filter({hasText:/Arcade/i})
        .or(page.locator('[aria-label="Back to Arcade"]:visible')).last();
      await exit.tap();
      await page.waitForURL(url => url.origin === root.origin && url.pathname === root.pathname);
      await page.locator('main a[data-for]').first().waitFor();
      console.log('Returned to Arcade from',game.name);
    }
  } finally {
    await browser.close();
  }
}
check().catch(error => { console.error(error); process.exitCode = 1; });
