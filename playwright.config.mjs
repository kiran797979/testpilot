import {defineConfig} from '@playwright/test';

const ci = process.env.TESTPILOT_BROWSER_MODE === 'ci';
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,
  reporter: [['list']],
  use: {baseURL:'http://127.0.0.1:8780', screenshot:'only-on-failure', trace:'retain-on-failure'},
  projects: ci
    ? [{name:'Chromium',use:{browserName:'chromium'}}]
    : [{name:'Chrome',use:{browserName:'chromium',channel:'chrome'}},
       {name:'Edge',use:{browserName:'chromium',channel:'msedge'}}],
  webServer: {command:'node fixture/server.mjs',url:'http://127.0.0.1:8780/health',reuseExistingServer:false,timeout:15000}
});
