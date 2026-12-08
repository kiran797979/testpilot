import {chromium} from '@playwright/test';
import {PNG} from 'pngjs';
import {mkdir, writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';

const port = 8781;
const server = spawn(process.execPath,['fixture/server.mjs'],{env:{...process.env,TESTPILOT_PORT:String(port)},stdio:'ignore'});
let browser;
try {
  for (let attempt=0;attempt<50;attempt++) {
    try {const response=await fetch(`http://127.0.0.1:${port}/health`);if(response.ok)break;} catch {}
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  browser = await chromium.launch({channel:process.env.TESTPILOT_BROWSER_MODE==='ci'?undefined:'chrome'});
  const page=await browser.newPage({viewport:{width:900,height:600}});
  await mkdir('results/evidence',{recursive:true});
  await page.goto(`http://127.0.0.1:${port}/`);
  const baseline=await page.screenshot({path:'results/evidence/baseline.png'});
  await page.goto(`http://127.0.0.1:${port}/?fault=1`);
  const faulty=await page.screenshot({path:'results/evidence/faulty.png'});
  const a=PNG.sync.read(baseline),b=PNG.sync.read(faulty);
  let changed=0;
  for(let i=0;i<a.data.length;i+=4) {
    if(Math.abs(a.data[i]-b.data[i])>20 || Math.abs(a.data[i+1]-b.data[i+1])>20 || Math.abs(a.data[i+2]-b.data[i+2])>20) changed++;
  }
  if(changed<1000)throw new Error(`visual change undetected: ${changed} pixels`);
  const report=`# Bug: Action button color regression\n\nObserved: ${changed} pixels changed between baseline and faulty state at 900×600.\n\n## Reproduce\n\n1. Run the local fixture.\n2. Open the normal page at / and capture the baseline.\n3. Open /?fault=1 and compare.\n\nExpected: blue action button (#245bd6). Actual: red action button (#c62828).\n\nEvidence: [baseline](evidence/baseline.png), [faulty](evidence/faulty.png).\n`;
  await writeFile('results/BUG_REPORT.md',report);
  console.log(JSON.stringify({changed_pixels:changed,report:'results/BUG_REPORT.md'}));
} finally {
  if(browser)await browser.close();
  server.kill();
}
