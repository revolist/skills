import { chromium } from 'playwright';
import { setTimeout as delay } from 'node:timers/promises';
import assert from 'node:assert/strict';
export async function check(key, prefix, url, server) {
  let html;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error('Server stopped');
    try {
      let r = await fetch(url);
      if (r.ok) {
        html = await r.text();
        break;
      }
    } catch {}
    await delay(200);
  }
  assert.ok(html, 'Server failed to start');
  if (key === 'next') assert.match(html, /<h[1-6][^>]*>Order queue<\/h[1-6]>/);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  const errors = [];
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error' && /hydration|react error/i.test(m.text()))
        errors.push(m.text());
    });
    await page.goto(url);
    const grid = page.locator('revo-grid');
    await grid.waitFor();
    assert.equal(await grid.count(), 1);
    assert.equal(
      await grid.evaluate((el) => getComputedStyle(el).height),
      '360px',
    );
    const cell = (text) =>
      page.getByRole('gridcell', { name: String(text), exact: true });
    if (prefix) {
      const verify = async (offset, size) => {
        await cell(prefix + (offset + 1)).waitFor();
        await cell(prefix + (offset + size)).waitFor();
        assert.deepEqual(
          await grid.evaluate(async (el) =>
            (await el.getSource()).map((r) => [r.id, r.balance]),
          ),
          Array.from({ length: size }, (_, i) => [
            prefix + (offset + i + 1),
            (offset + i + 1) * 11,
          ]),
        );
        assert.deepEqual(await page.evaluate(() => window.requests.at(-1)), [
          prefix,
          offset,
          10,
          true,
        ]);
      };
      await verify(0, 10);
      assert.equal(await page.evaluate(() => window.requests.length), 1);
      await page
        .getByRole('button', { name: 'Next page', exact: true })
        .click();
      await verify(10, 10);
      await page
        .getByRole('button', { name: 'Last page', exact: true })
        .click();
      await verify(40, 7);
      assert.ok(
        await grid.evaluate(async (el) =>
          (await el.getColumns()).every((c) => c.readonly === true),
        ),
      );
    } else {
      await cell('TX-1').waitFor();
      assert.equal(
        await grid.evaluate(async (el) => (await el.getSource()).length),
        120,
      );
      assert.ok(
        await grid.evaluate(
          async (el) =>
            (await el.getColumns()).find((c) => c.prop === 'id')?.readonly,
        ),
      );
      const valid = key === 'react' ? '0' : '-8';
      async function edit(v) {
        await cell('1').dblclick();
        const input = grid.locator('revogr-edit input');
        await input.fill(v);
        await input.press('Enter');
        await input.waitFor({ state: 'hidden' });
      }
      async function value(v) {
        await cell(v).waitFor();
        assert.equal(
          await grid.evaluate(async (el) =>
            String((await el.getSource())[0].amount),
          ),
          v,
        );
      }
      for (const v of key === 'react'
        ? ['-3', '', 'Infinity']
        : ['0', '', '1.5']) {
        await edit(v);
        await value('1');
      }
      await edit(valid);
      await value(valid);
      await page.keyboard.press('Control+z');
      await value('1');
      await page.keyboard.press('Control+y');
      await value(valid);
    }
    assert.deepEqual(errors, []);
  } catch (e) {
    console.error(errors.slice(0, 3));
    throw e;
  } finally {
    await browser.close();
  }
}
