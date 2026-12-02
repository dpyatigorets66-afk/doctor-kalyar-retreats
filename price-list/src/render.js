// Рендер прайса: NODE_PATH=$(npm root -g) node render.js  → ../Prais-Doktor-Kalyar.pdf и ../png/prais-N.png
const {chromium} = require('playwright');
const fs = require('fs');
const path = require('path');

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const root = '/opt/pw-browsers';
  if (!fs.existsSync(root)) return undefined;
  const dirs = fs.readdirSync(root).filter(x => /^chromium-\d+$/.test(x)).sort();
  for (const d of dirs.reverse()) {
    const p = path.join(root, d, 'chrome-linux', 'chrome');
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

(async () => {
  const b = await chromium.launch({executablePath: findChrome()});
  const p = await b.newPage({deviceScaleFactor: 2});
  await p.goto('file://' + __dirname + '/price.html');
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({path: path.join(__dirname, '..', 'Prais-Doktor-Kalyar.pdf'), preferCSSPageSize: true, printBackground: true});
  await p.setViewportSize({width: 794, height: 1123});
  const outDir = path.join(__dirname, '..', 'png');
  fs.mkdirSync(outDir, {recursive: true});
  const pages = await p.$$('.page');
  for (let i = 0; i < pages.length; i++) {
    await pages[i].screenshot({path: path.join(outDir, `prais-${i + 1}.png`)});
  }
  console.log('pages', pages.length);
  await b.close();
})();
