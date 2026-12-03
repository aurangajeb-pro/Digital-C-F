const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require(process.env.CLEARDESK_PLAYWRIGHT || 'playwright');

const url = process.env.CLEARDESK_URL || 'http://127.0.0.1:4178/';
const output = path.resolve(__dirname, '../../output/cleardesk-batch-1');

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
    const screenshot = async (name) => {
      await page.evaluate(() => document.fonts.ready);
      await page.locator('main').evaluate(async () => {
        await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {})));
      });
      await page.screenshot({ path: path.join(output, name + '.png'), fullPage: true, animations: 'disabled' });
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
    await page.getByText('Demo sign-in complete', { exact: true }).waitFor();
    console.log('Importer signed in.');
    await page.goto(url + '#/agency');
    await page.waitForURL((current) => current.hash === '#/importer');
    await button('Language').click();
    await page.getByRole('button', { name: /বাংলা/ }).click();
    await page.getByText('নমুনা লগইন সম্পন্ন হয়েছে', { exact: true }).waitFor();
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
    console.log('Entry flow, back navigation, branding, role guards, localization and mobile layout passed.');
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
