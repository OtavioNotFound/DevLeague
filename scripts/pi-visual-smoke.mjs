import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
const requireWeb = createRequire(
  new URL('../apps/web/package.json', import.meta.url)
);
const requireVite = createRequire(
  new URL('../apps/web-vite/package.json', import.meta.url)
);
const { createServer } = await import(requireVite.resolve('vite'));
const vite = await createServer({
  root: new URL('../apps/web-vite', import.meta.url).pathname,
  server: { host: '127.0.0.1', port: 0 }
});
const legacy = spawn(
  process.execPath,
  [
    requireWeb.resolve('next/dist/bin/next'),
    'start',
    '-p',
    '3317',
    '--hostname',
    '127.0.0.1'
  ],
  {
    cwd: new URL('../apps/web', import.meta.url),
    stdio: ['ignore', 'pipe', 'pipe']
  }
);
let legacyError = '',
  browser;
legacy.stderr.on('data', (d) => {
  legacyError += d;
});
legacy.stdout.resume();
const directory = new URL(
  '../output/playwright/visual-identity/',
  import.meta.url
).pathname;
const errors = [],
  checks = [];
try {
  await mkdir(directory, { recursive: true });
  await vite.listen();
  const origin = `http://127.0.0.1:${vite.httpServer.address().port}`;
  let ready = false;
  for (let attempt = 0; attempt < 80; attempt++) {
    if (legacy.exitCode !== null) throw Error(`Legacy stopped: ${legacyError}`);
    try {
      ready = (await fetch('http://127.0.0.1:3317')).ok;
    } catch {
      /* Startup bounded below. */
    }
    if (ready) break;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  assert.ok(ready, 'Legacy startup within 20s');
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 }
  });
  const original = await browser.newPage({
    viewport: { width: 1440, height: 1000 }
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await original.goto('http://127.0.0.1:3317');
  await original.waitForLoadState('networkidle');
  await original.evaluate(() => document.fonts.ready);
  await original.screenshot({
    path: `${directory}/legacy-landing-1440.png`,
    fullPage: true,
    animations: 'disabled'
  });
  const legacyTokens = await original.evaluate(() =>
    Object.fromEntries(
      ['--canvas', '--surface', '--text', '--muted', '--accent', '--focus'].map(
        (k) => [
          k,
          getComputedStyle(document.documentElement).getPropertyValue(k).trim()
        ]
      )
    )
  );
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of [
      '/',
      '/education',
      '/talent',
      '/developers',
      '/arena'
    ]) {
      await page.goto(origin + route);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1
        ),
        `${route} overflow at ${width}`
      );
      const tokens = await page.evaluate(() =>
        Object.fromEntries(
          [
            '--canvas',
            '--surface',
            '--text',
            '--muted',
            '--accent',
            '--focus'
          ].map((k) => [
            k,
            getComputedStyle(document.documentElement)
              .getPropertyValue(k)
              .trim()
          ])
        )
      );
      assert.deepEqual(tokens, legacyTokens, 'Exact implemented legacy tokens');
      assert.equal(
        await page.evaluate(() => document.fonts.check('500 16px Switzer')),
        true
      );
      assert.equal(
        await page.locator('.site-header .brand path').getAttribute('d'),
        'm11 6-9 10 9 10M21 6l9 10-9 10M19 3l-6 26'
      );
      await page.screenshot({
        path: `${directory}/${route === '/' ? 'landing' : route.slice(1)}-${width}.png`,
        fullPage: true,
        animations: 'disabled'
      });
      if (route === '/education' || route === '/talent') {
        await page
          .getByRole('button', { name: 'Prévia em memória', exact: true })
          .click();
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1
          ),
          `Preview ${route} overflow at ${width}`
        );
        await page.screenshot({
          path: `${directory}/${route.slice(1)}-preview-${width}.png`,
          fullPage: true,
          animations: 'disabled'
        });
      }
      checks.push({
        route,
        width,
        tokens: 'equal to legacy',
        font: 'Switzer loaded',
        overflow: false
      });
    }
  }
  await page.goto(origin);
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Seu código.'
  );
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Pular para o conteúdo' })
  ).toBeFocused();
  assert.equal(
    await page
      .locator(':focus')
      .evaluate((el) => getComputedStyle(el).outlineStyle),
    'solid'
  );
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page
    .getByRole('link', { name: 'Explorar Education', exact: true })
    .click();
  await expect(page.locator('main')).toBeFocused();
  await page
    .getByRole('button', { name: 'Prévia em memória', exact: true })
    .click();
  await page.getByRole('button', { name: 'Criar turma', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.screenshot({
    path: `${directory}/education-dialog-320.png`,
    fullPage: true,
    animations: 'disabled'
  });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Criar turma', exact: true })
  ).toBeFocused();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(
    await page
      .getByRole('button', { name: 'Criar turma', exact: true })
      .evaluate((el) => getComputedStyle(el).transitionDuration),
    '0s'
  );
  const contrast = (foreground, background) => {
    const luminance = (hex) => {
      const rgb = hex
        .replace('#', '')
        .match(/../g)
        .map((c) => parseInt(c, 16) / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
    };
    const values = [luminance(foreground), luminance(background)].sort(
      (a, b) => b - a
    );
    return (values[0] + 0.05) / (values[1] + 0.05);
  };
  for (const [fg, bg] of [
    ['#f1f1ef', '#0a0a0a'],
    ['#b4b4b4', '#151515'],
    ['#949494', '#202020'],
    ['#ffffff', '#b11226']
  ])
    assert.ok(contrast(fg, bg) >= 4.5, `${fg} on ${bg}`);
  checks.push({
    textContrast: 'Primary, secondary, caption and red CTA pairs >= 4.5:1'
  });
  assert.deepEqual(errors, []);
  const report = {
    status: 'PASS',
    checks,
    keyboard: [
      'skip link',
      'route focus',
      'dialog Escape and focus restoration'
    ],
    reducedMotion: 'PASS',
    pageErrors: errors,
    legacyComparison: 'actual Next production render, not recreated',
    limitations: [
      'This visual smoke does not authenticate; connected workflows are covered by pi-browser-smoke.mjs.',
      'No hosted Supabase validation.'
    ]
  };
  await writeFile(`${directory}/report.json`, JSON.stringify(report, null, 2));
  console.log(
    JSON.stringify({
      status: report.status,
      renderedPages: checks.filter((check) => check.route).length,
      directory,
      keyboard: report.keyboard,
      pageErrors: errors.length
    })
  );
} finally {
  await browser?.close();
  await vite.close();
  if (legacy.exitCode === null) {
    legacy.kill('SIGTERM');
    await new Promise((resolve) => legacy.once('exit', resolve));
  }
}
