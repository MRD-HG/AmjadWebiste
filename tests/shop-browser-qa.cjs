'use strict';
// Shop page QA: cards, quick view, cart, order message, CMS products, languages, small screens.
// Run: node tests/shop-browser-qa.cjs   (needs php, playwright and Chrome; BROWSER_PATH overrides the browser)
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root = path.resolve(__dirname, '..');
const assert = (value, message) => { if (!value) throw new Error(message); };
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

const item = (id, extra) => ({ id, status: 'published', image_id: '', order: 1, ...extra });
const doc = (items, managed = []) => ({ _meta: { ownership_version: 1, managed_ids: managed }, items });
const cms = {
  products: doc([
    item('tshirt', { kind: 'tshirt', product_code: 'T-shirt', price: 120, currency: 'MAD', sizes: ['S', 'M'], colors: ['White'], available: true, translations: { ar: { title: 'تيشرت من الإدارة', summary: 'وصف' } } }),
    item('qa-bag', { kind: 'bag', product_code: 'BAG', price: 80, currency: 'MAD', sizes: [], colors: ['Green', 'Turquoise'], available: true, image_id: 'pic', translations: { ar: { title: '<img src=x onerror=window.__xss=1>حقيبة', summary: 'وصف' } } }),
    item('qa-mug', { kind: 'ceramic', product_code: 'MUG', price: 45, currency: 'MAD', sizes: [], colors: [], available: true, translations: { ar: { title: 'كوب', summary: '' } } })
  ], ['tshirt', 'cap', 'qa-bag', 'qa-mug']),
  media: doc([item('pic', { path: '/images/school.jpeg' })]),
  pages: doc([item('contact', { translations: { ar: {} }, settings: { email: 'cms@example.org', whatsapp: '06 12 34 56 78' } })])
};

(async () => {
  const port = 4600 + Math.floor(Math.random() * 300); const base = `http://127.0.0.1:${port}`;
  const server = spawn('php', ['-S', `127.0.0.1:${port}`, 'tests/php-router.php'], { cwd: root, stdio: 'ignore' });
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || '/usr/bin/google-chrome' });
  try {
    for (let i = 0; i < 50; i += 1) { try { if ((await fetch(`${base}/shop.html`)).ok) break; } catch (_) { /* starting */ } await wait(100); }
    const open = async (width, { data, hash = '', lang } = {}) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      await context.route(url => !url.href.startsWith(base), route => route.abort());
      if (data) await context.route('**/data/cms/*.json', route => { const name = path.basename(route.request().url(), '.json'); return data[name] ? route.fulfill({ json: data[name] }) : route.fulfill({ status: 404 }); });
      if (lang) await context.addInitScript(value => localStorage.setItem('amjad_language', value), lang);
      const page = await context.newPage(); const errors = [];
      page.on('pageerror', error => { if (!/tailwind/.test(error.message)) errors.push(error.message); });
      await page.goto(`${base}/shop.html${hash}`, { waitUntil: 'domcontentloaded' }); await page.waitForSelector('html[data-cms="ready"]');
      return { page, errors, context };
    };
    const noOverflow = page => page.evaluate(() => { const nav = document.querySelector('.navbar'); if (nav) nav.style.display = 'none'; const footer = document.querySelector('footer'); if (footer) footer.style.display = 'none'; const ok = document.documentElement.scrollWidth <= document.documentElement.clientWidth; if (nav) nav.style.display = ''; if (footer) footer.style.display = ''; return ok; });

    for (const width of [320, 390, 768, 1024, 1440]) {
      const { page, errors, context } = await open(width);
      const at = message => `${message} at ${width}px`;
      assert(await page.locator('.product-card-v2').count() === 2, at('Static products missing'));
      assert(!(await page.locator('.shop-grid').innerText()).includes('0.00'), at('A zero price is shown'));
      assert(await noOverflow(page), at('Page overflows'));

      // a size is required; colour, size and quantity reach the cart
      await page.locator('[data-cms-id="tshirt"] .select-product').click();
      await page.locator('#qv-add').click();
      assert((await page.locator('#qv-size-error').innerText()).length > 0 && await page.locator('#shop-qv').evaluate(d => d.open), at('Missing size was accepted'));
      await page.click('#qv-sizes [data-size="L"]'); await page.click('#qv-colors [data-color="Green"]'); await page.click('#qv-qty [data-step="1"]');
      assert(await page.locator('#qv-size-error').innerText() === '', at('Size error did not clear'));
      await page.click('#qv-add');
      const line = await page.locator('.cart-line').innerText();
      assert(line.includes('أخضر') && line.includes('L') && line.includes('2'), at('Cart line is wrong: ' + line));

      // same product again merges, suggestion adds the other product, remove + undo works
      await page.locator('.cart-suggest button').click();
      assert(await page.locator('.cart-line').count() === 2, at('Suggested product not added'));
      await page.locator('[data-cms-id="cap"] .select-product').click();
      assert(await page.locator('.cart-line').count() === 2 && await page.locator('#cart-count').innerText() === '4', at('Same product did not merge'));
      await page.locator('.cart-line__remove').first().click(); assert(await page.locator('.cart-line').count() === 1, at('Remove failed'));
      await page.locator('#shop-toast button').click(); assert(await page.locator('.cart-line').count() === 2, at('Undo failed'));

      // support amount
      await page.locator('#support-pills button').last().click(); await page.fill('#shop-support', '35');
      assert((await page.locator('#cart-total').innerText()).includes('35'), at('Custom support missing'));

      // cart survives a reload
      await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForSelector('html[data-cms="ready"]');
      assert(await page.locator('.cart-line').count() === 2 && await page.locator('#shop-support').inputValue() === '35', at('Cart was lost on reload'));

      // order
      await page.click('#cart-next'); await page.click('#shop-order-btn');
      assert(await page.locator('#amjad-shop-form').isVisible(), at('Empty details were accepted'));
      await page.fill('#shop-name', 'سارة'); await page.fill('#shop-city', 'الصخيرات'); await page.check('[name=method][value=pickup]');
      assert(!(await page.locator('#address-field').isVisible()), at('Address asked for pickup'));
      await page.click('#shop-order-btn');
      const message = await page.locator('#order-message').innerText(); const ref = await page.locator('#order-ref').innerText();
      ['سارة', 'الصخيرات', 'أخضر', 'المقاس: L', 'الكمية: 2', '35 درهم', 'استلام من الجمعية', ref].forEach(part => assert(message.includes(part), at(`Order text misses "${part}"`)));
      const href = await page.locator('#order-email-link').getAttribute('href');
      assert(href.startsWith('mailto:contact@associationamjad.ma?') && decodeURIComponent(href).includes(ref), at('Email link is wrong'));
      assert(!(await page.locator('#order-whatsapp-link').isVisible()), at('WhatsApp shown without a number'));
      assert(await noOverflow(page), at('Order step overflows'));
      await page.click('#order-done'); assert(await page.locator('#cart-empty').isVisible(), at('Cart was not emptied'));

      // favourites and search
      await page.locator('[data-cms-id="cap"] .product-fav').click(); await page.click('[data-filter="fav"]');
      assert(await page.locator('.product-card-v2:visible').count() === 1, at('Favourites filter failed'));
      await page.click('[data-filter="all"]'); await page.fill('#shop-search', 'zzz'); assert(await page.locator('#shop-empty').isVisible(), at('Empty search has no message'));
      await page.click('#shop-reset'); assert(await page.locator('.product-card-v2:visible').count() === 2, at('Reset failed'));
      assert(errors.length === 0, at('Console errors: ' + errors.join(' | '))); await context.close();
    }

    { // products, price, photo and WhatsApp number from the admin
      const { page, errors, context } = await open(1440, { data: cms, hash: '#product-qa-bag' });
      assert(await page.locator('#shop-qv').evaluate(d => d.open), 'Shared product link did not open');
      assert((await page.locator('#qv-title').innerText()).includes('<img') && !(await page.evaluate(() => window.__xss)), 'CMS title ran as HTML');
      assert(await page.locator('#qv-media .shop-photo').count() === 1, 'Admin photo not used');
      await page.click('#qv-add');
      assert(await page.locator('[data-cms-id="cap"]').isHidden(), 'Unpublished product still visible');
      assert(await page.locator('[data-filter="ceramic"]').count() === 1, 'New category has no filter');
      await page.locator('[data-cms-id="tshirt"] .select-product').click(); await page.click('#qv-sizes [data-size="M"]'); await page.click('#qv-add');
      assert((await page.locator('#cart-total .is-total').innerText()).includes('200'), 'Total is not 80 + 120');
      await page.click('#cart-next'); await page.fill('#shop-name', 'QA'); await page.fill('#shop-city', 'Rabat'); await page.click('#shop-order-btn');
      assert((await page.locator('#order-whatsapp-link').getAttribute('href')).startsWith('https://wa.me/212612345678?text='), 'WhatsApp number was not normalised');
      assert((await page.locator('#order-email-link').getAttribute('href')).startsWith('mailto:cms@example.org'), 'Admin email not used');
      assert(errors.length === 0, 'CMS console errors: ' + errors.join(' | ')); await context.close();
    }
    for (const [lang, word] of [['en', 'Add to cart'], ['fr', 'Ajouter au panier']]) {
      const { page, errors, context } = await open(390, { lang });
      assert((await page.locator('[data-cms-id="cap"] .select-product').innerText()) === word, `${lang} button not translated`);
      const arabic = await page.evaluate(() => [...document.querySelectorAll('.shop-main, .shop-trust')].map(n => n.innerText).join(' ').match(/[\u0600-\u06FF]+/g));
      assert(!arabic, `${lang} page still shows Arabic: ${arabic}`);
      assert(await noOverflow(page) && errors.length === 0, `${lang} layout or script problem ${errors}`); await context.close();
    }
    console.log('Shop QA passed: cards, quick view, cart, order, favourites, search, CMS data, WhatsApp, AR/FR/EN, 320-1440px.');
  } finally { await browser.close(); server.kill(); }
})().catch(error => { console.error(error); process.exit(1); });
