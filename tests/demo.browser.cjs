'use strict';
// Optional browser smoke test; the core runtime and npm test remain dependency-free.
const { chromium }=require('playwright'),a=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
 try{
  for(const [width,height] of [[320,568],[390,844],[1024,768]]){
   const context=await browser.newContext({viewport:{width,height}});
   let external=0,errors=[];
   await context.route('**/*',r=>{if(/^(file:|data:)/.test(r.request().url()))return r.continue();external++;return r.abort()});
   const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href);
   a.equal(await p.locator('#answer').textContent(),'0.3');
   await p.locator('#expression').fill('1/3');await p.getByRole('button',{name:'Calculate'}).click();a.match(await p.locator('#answer').textContent(),/^≈ 0\.333/);
   await p.locator('#expression').fill('1/0');await p.getByRole('button',{name:'Calculate'}).click();a.match(await p.locator('#answer').textContent(),/divide by zero/i);
   await p.locator('#start').fill('2026-01-01');await p.locator('#check').fill('2026-01-05');await p.getByRole('button',{name:'Check schedule'}).click();a.match(await p.locator('#due').textContent(),/^Due:/);
   await p.locator('#time').fill('05:00');a.equal(await p.locator('#palette span').count(),5);a.match(await p.locator('#phase').textContent(),/morning · 0%/);
   await p.locator('#time').fill('');a.equal(await p.locator('#palette span').count(),0);a.match(await p.locator('#phase').textContent(),/Choose a time/);
   a.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   a.deepEqual(errors,[]);a.equal(external,0);
   console.log('PASS',width+'x'+height,'calculator, calendar, palette, no overflow or network');
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
