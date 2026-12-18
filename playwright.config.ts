import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
 testDir:'./tests',testMatch:'*.spec.ts',fullyParallel:false,workers:1,timeout:180000,
 use:{baseURL:'http://localhost:3100',trace:'retain-on-failure',launchOptions:{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}},
 projects:[{name:'desktop',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:1000}}},{name:'mobile',use:{...devices['iPhone 13'],deviceScaleFactor:1,defaultBrowserType:'chromium'}}],
 webServer:{command:'npm run start -- --port 3100',url:'http://localhost:3100',reuseExistingServer:false,timeout:120000},
});
