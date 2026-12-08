import {test, expect} from '@playwright/test';
import {PNG} from 'pngjs';

test('browser workflow', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', {name:'Sample workspace'})).toBeVisible();
  await page.getByRole('button', {name:'Run workflow'}).click();
  await expect(page.getByRole('status')).toHaveText('Workflow complete');
});

test('API validation and response', async ({request}) => {
  const list = await request.get('/api/items');
  expect(list.ok()).toBeTruthy();
  expect(await list.json()).toEqual({items:['alpha','beta']});
  const good = await request.post('/api/echo', {data:{message:'hello'}});
  expect(good.status()).toBe(200);
  expect(await good.json()).toEqual({message:'hello'});
  const bad = await request.post('/api/echo', {data:{message:''}});
  expect(bad.status()).toBe(400);
});

test('known visual regression is detected', async ({page}) => {
  await page.setViewportSize({width:900,height:600});
  await page.goto('/');
  const baseline = PNG.sync.read(await page.screenshot());
  await page.goto('/?fault=1');
  const faulty = PNG.sync.read(await page.screenshot());
  expect([baseline.width, baseline.height]).toEqual([faulty.width, faulty.height]);
  let changed = 0;
  for (let offset=0;offset<baseline.data.length;offset+=4) {
    if (Math.abs(baseline.data[offset]-faulty.data[offset])>20 ||
        Math.abs(baseline.data[offset+1]-faulty.data[offset+1])>20 ||
        Math.abs(baseline.data[offset+2]-faulty.data[offset+2])>20) changed++;
  }
  expect(changed).toBeGreaterThan(1000);
});
