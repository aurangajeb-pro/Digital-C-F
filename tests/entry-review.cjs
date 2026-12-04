const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require(process.env.CLEARDESK_PLAYWRIGHT || 'playwright');

const url = process.env.CLEARDESK_URL || 'http://127.0.0.1:4178/';
const output = path.resolve(__dirname, '../../output/digital-c-f-batch-2');

async function review() {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(8000);
    page.setDefaultNavigationTimeout(12000);
    await page.route(/^https:\/\/fonts\.googleapis\.com\//, (route) => route.abort());
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const heading = (name) => page.getByRole('heading', { name, exact: true });
    const button = (name) => page.getByRole('button', { name, exact: true });
    const screenshot = async (name, fullPage = true) => {
      await page.evaluate(() => document.fonts.ready);
      await page.locator('main').evaluate(async () => {
        await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {})));
      });
      await page.screenshot({ path: path.join(output, name + '.png'), fullPage, animations: 'disabled' });
    };

    await page.goto(url);
    await heading('স্বাগতম').waitFor();
    assert.equal(await page.getByRole('button', { name: /Go back|পেছনে যান/ }).count(), 0);
    assert.equal(await page.locator('html').getAttribute('lang'), 'bn');
    await screenshot('01-language');
    await page.getByRole('button', { name: /English/ }).click();
    await heading('Choose your workspace').waitFor();
    assert.equal(await page.title(), 'Digital-C-F');
    assert.equal(await button('Digital-C-F').count(), 1);
    assert.equal(await button('Reset demo').count(), 0);
    assert.equal(await page.getByText('Demo activity stays in this browser.').count(), 0);
    await button('Go back').click();
    await heading('স্বাগতম').waitFor();
    assert.equal(await page.getByRole('button', { name: /Go back|পেছনে যান/ }).count(), 0);
    await page.getByRole('button', { name: /English/ }).click();
    await heading('Choose your workspace').waitFor();
    await screenshot('02-workspaces');
    await page.getByRole('button', { name: /Import and Export/ }).click();
    await heading('Importer sign in').waitFor();
    assert.equal(await page.getByText('Simulated workspace access only', { exact: false }).count(), 0);
    await button('Go back').click();
    await heading('Choose your workspace').waitFor();
    await page.getByRole('button', { name: /Import and Export/ }).click();
    await screenshot('03-importer-sign-in');
    await page.getByLabel(/Email address/).fill('cnf@demo.test');
    await page.getByLabel(/Password/).fill('Agent123');
    await button('Sign in').click();
    await page.getByText('Incorrect credentials for this workspace.', { exact: false }).waitFor();
    console.log('Cross-role credentials rejected.');
    await button('Fill demo credentials').click();
    await heading('Importer sign in').waitFor();
    await button('Sign in').click();
    await heading('Import shipments').waitFor();
    console.log('Importer signed in.');
    await screenshot('01-importer-dashboard');
    await button('New shipment').click();
    await heading('Shipment details').waitFor();
    await button('Continue to documents').click();
    await page.getByText('Choose the importing company.').waitFor();
    async function choose(field, option, disabledOption) {
      await page.getByRole('button', { name: new RegExp('^' + field) }).click();
      assert.equal(await page.getByRole('listbox').locator('input').count(), 0);
      if (disabledOption) {
        const blocked = page.getByRole('option', { name: disabledOption });
        assert.equal(await blocked.getAttribute('aria-disabled'), 'true');
        await blocked.dispatchEvent('click');
        assert.equal(await blocked.getAttribute('aria-selected'), 'false');
      }
      const enabled = page.getByRole('option', { name: option });
      await enabled.click();
    }
    await button('Importing company e.g. Meghna Trading Ltd.').waitFor();
    await choose('Importing company', 'Meghna Trading Ltd.');
    await button('Language').click();
    await page.getByRole('button', { name: /বাংলা/ }).click();
    const banglaPort = page.getByRole('button', { name: /^প্রবেশ বন্দর যেমন: চট্টগ্রাম বন্দর/ });
    await banglaPort.click();
    assert.equal(await page.getByRole('listbox').locator('input').count(), 0);
    await page.mouse.move(1, 850);
    await screenshot('08-bangla-port-dropdown');
    await page.getByRole('listbox').press('Escape');
    await button('ভাষা').click();
    await page.getByRole('button', { name: /English/ }).click();
    await choose('Port of entry', /Chattogram Port Demo/, /Benapole/);
    await choose('Product group', 'Packaged food', 'Industrial machinery');
    await page.getByRole('button', { name: /^Product e\.g\./ }).click();
    assert.equal(await page.getByRole('option', { name: 'Fresh apples' }).getAttribute('aria-disabled'), 'true');
    await page.getByRole('listbox').press('ArrowDown');
    await page.getByRole('listbox').press('Enter');
    await choose('Country of origin', 'Malaysia', 'China');
    await choose('Payment method', 'Letter of credit (LC)', 'Sales or purchase contract');
    assert.equal(await page.getByRole('checkbox', { name: /wooden packaging/ }).isDisabled(), true);
    await page.mouse.move(1, 850);
    await screenshot('02-shipment-details');
    await button('Continue to documents').click();
    await heading('Collect documents').waitFor();
    await page.getByText('0 of 10 required documents collected').waitFor();
    await button('Submit dossier').click();
    await page.getByText('Attach at least one document before submitting.').waitFor();
    await page.getByRole('button', { name: /Upload · Packing List/ }).first().click();
    const upload = page.getByRole('dialog');
    await upload.waitFor();
    await upload.getByText('Agent document · fictional details', { exact: false }).waitFor();
    assert.equal(await upload.getByRole('button', { name: 'I do not have it' }).isDisabled(), true);
    assert.equal(await upload.getByRole('button', { name: 'Choose my own file' }).isDisabled(), true);
    assert.equal(await upload.locator('input[type=file]').count(), 0);
    assert.equal(await upload.getByRole('img').evaluate((image) => image.decode().then(() => image.naturalWidth > 0)), true);
    await screenshot('04-upload-preview', false);
    await upload.getByRole('button', { name: 'Close preview' }).click();
    await page.getByText('0 of 10 required documents collected').waitFor();
    await page.getByRole('button', { name: /Upload · Packing List/ }).first().click();
    await upload.getByRole('button', { name: 'Use sample document' }).click();
    await page.getByText('1 of 10 required documents collected').waitFor();
    await heading('Supporting documents').waitFor();
    for (const name of ['Proforma Invoice', 'Insurance Cover Note or Policy']) {
      await button('Upload · ' + name).click();
      await upload.getByText('Agent document · fictional details', { exact: false }).waitFor();
      assert.equal(await upload.getByRole('img').evaluate((image) => image.decode().then(() => image.naturalWidth > 0)), true);
      await upload.getByRole('button', { name: 'Use sample document' }).click();
      await button('Replace · ' + name).waitFor();
    }
    await page.getByText('1 of 10 required documents collected').waitFor();
    await page.getByRole('button', { name: /Upload · Letter of Credit/ }).click();
    await upload.getByRole('button', { name: 'Next page' }).click();
    await upload.getByText('2 / 4').waitFor();
    assert.equal(await upload.getByRole('img').evaluate((image) => image.decode().then(() => image.naturalWidth > 0)), true);
    await upload.getByRole('button', { name: 'Close preview' }).click();
    await page.getByRole('button', { name: /Replace · Packing List/ }).click();
    assert.equal(await upload.getByRole('button', { name: 'I do not have it' }).isDisabled(), true);
    assert.equal(await upload.getByRole('button', { name: 'Choose my own file' }).isDisabled(), true);
    await upload.getByRole('button', { name: 'Close preview' }).click();
    await page.getByRole('button', { name: /Upload · Commercial Invoice/ }).click();
    await upload.getByRole('button', { name: 'Use sample document' }).click();
    await page.getByText('2 of 10 required documents collected').waitFor();
    await page.getByRole('button', { name: /Remove · Commercial Invoice/ }).click();
    await page.getByText('1 of 10 required documents collected').waitFor();
    await page.getByRole('button', { name: 'Record manifest reference', exact: true }).click();
    await upload.getByRole('button', { name: 'Use sample reference' }).click();
    await page.getByText('DEMO-IGM-001', { exact: true }).waitFor();
    await page.getByText('1 of 10 required documents collected').waitFor();
    await page.getByRole('button', { name: /Preview · Packing List/ }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await screenshot('03-document-collection');
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.getByRole('button', { name: /Preview · Packing List/ }).click();
    assert.equal(await page.locator('aside').evaluate((panel) => panel === document.activeElement), true);
    await page.getByRole('button', { name: /Replace · Packing List/ }).click();
    await upload.getByRole('img').waitFor();
    await screenshot('07-mobile-upload-preview', false);
    await upload.getByRole('button', { name: 'Close preview' }).click();
    await page.setViewportSize({ width: 1280, height: 900 });
    await button('Submit dossier').click();
    await heading('Submit this dossier?').waitFor();
    await button('Confirm submission').click();
    await heading('Dossier submitted').waitFor();
    await screenshot('05-submission');
    await page.reload();
    await heading('Dossier submitted').waitFor();
    await button('Back to shipments').click();
    await page.getByRole('button', { name: /View submission/ }).waitFor();
    await page.goto(url + '#/agency');
    await page.waitForURL((current) => current.hash === '#/importer');
    await button('Language').click();
    await page.getByRole('button', { name: /বাংলা/ }).click();
    await heading('আমদানি চালান').waitFor();
    await screenshot('06-bangla-shipments');
    await button('লগআউট').click();
    await heading('আপনার কর্মক্ষেত্র নির্বাচন করুন').waitFor();
    await screenshot('05-bangla-workspaces');
    await page.goto(url);
    await heading('স্বাগতম').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), 'bn');
    await page.getByRole('button', { name: /English/ }).click();
    await page.getByRole('button', { name: /C&F Agency/ }).click();
    await heading('C&F agency sign in').waitFor();
    await screenshot('04-agency-sign-in');
    await button('Fill demo credentials').click();
    await button('Sign in').click();
    await page.getByText('Demo sign-in complete', { exact: true }).waitFor();
    await page.reload();
    await page.getByText('Demo sign-in complete', { exact: true }).waitFor();
    await button('Log out').click();
    await page.goto(url + '#/agency');
    await page.waitForURL((current) => current.hash === '#/sign-in/cnf');
    await page.setViewportSize({ width: 390, height: 844 });
    await screenshot('06-mobile-agency');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await button('Go back').click();
    await heading('Choose your workspace').waitFor();
    assert.deepEqual(errors, []);
    console.log('Entry, catalogue, attachment, partial submission, history, role guards and localization checks passed.');
  } finally {
    await browser.close();
  }
}

async function run() {
  if (process.env.CLEARDESK_URL) return review();
  const cwd = path.resolve(__dirname, '..');
  const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4178', '--strictPort'], { cwd, windowsHide: true, stdio: 'ignore' });
  try {
    for (let attempt = 0; attempt < 40; attempt++) {
      if (server.exitCode !== null) throw new Error('Vite preview exited before the test.');
      const response = await fetch(url).catch(() => null);
      if (response?.ok) return await review();
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw new Error('Vite preview did not start.');
  } finally {
    server.kill();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
