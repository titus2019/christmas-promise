import fs from 'node:fs';
import vm from 'node:vm';
const file = process.argv[2];
if (!file) throw new Error('Usage: node check-inline-js.mjs <html-file>');
const html = fs.readFileSync(file, 'utf8');
const qrSvg = fs.readFileSync(new URL('../assets/promise-qr.svg', import.meta.url), 'utf8');
const shareCardSvg = fs.readFileSync(new URL('../assets/share-card.svg', import.meta.url), 'utf8');
const shareIconPng = fs.readFileSync(new URL('../assets/share-icon.png', import.meta.url));
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
if (!scripts.length) throw new Error('No inline JavaScript found in ' + file);
for (let i = 0; i < scripts.length; i++) new vm.Script(scripts[i][1], { filename: file + '#script-' + (i + 1) });
const required = [
  ['single showVerse function', (html.match(/function showVerse\(/g) || []).length === 1],
  ['redraw does not scroll viewport', !html.includes('scrollIntoView')],
  ['redundant redraw and restore success toasts removed', !html.includes('新的经文已为你展开') && !html.includes('已为你完整恢复今天的经文记录')],
  ['single pick function', (html.match(/async function pick\(/g) || []).length === 1],
  ['single full-Bible mode', !html.includes('data-mode') && !html.includes('精选应许') && html.includes('async function pick(){')],
  ['contextual study variation', html.includes('const getStudyBase=getStudy') && html.includes('Math.random()')],
  ['weighted one-book idle preload and verse draw', html.includes('scheduleBiblePreload()') && html.includes('requestIdleCallback') && html.includes('chooseRandomBook(catalog)') && html.includes('await fetchRandomVerse()') && !html.includes('async function loadBible()')],
  ['daily verse cache clears at local midnight', html.includes('next.setHours(24,0,0,0)') && html.includes('clearExpiredDailyVerse()') && html.includes("localStorage.removeItem('promise-daily-record')")],
  ['full Bible is not stored locally', html.includes("cache:'no-store'") && html.includes("indexedDB.deleteDatabase('promise-bible-cache')") && !html.includes('cachePut(')],
  ['centered resource alert', html.includes('top:50vh!important;left:50vw!important') && html.includes('position:fixed!important')],
  ['story disclaimer', html.includes('这是一段情境创作，不是圣经人物或真实见证。')],
  ['life reflection includes warm practical encouragement', html.includes('一步一步走，也是在前进') && html.includes('你现在的处境，不是你全部的故事') && html.includes('愿你领受从神来的安慰和勇气')],
  ['full reflection snapshot persisted', html.includes('result:{verse:last,study:activeStudy,story:activeStory,welcome:activeWelcome}')],
  ['saved reflection restored without regeneration', html.includes('saved.result||null') && html.includes('showVerse(saved.result?.verse||saved.verse,true,saved.result||null)')],
  ['Bible readiness UI stays hidden', html.includes('id="status" aria-live="polite" hidden') && !html.includes('prepareBible') && !html.includes('和合本已准备好')],
  ['mobile save preview and explicit download', html.includes('长按图片保存到相册') && html.includes('downloadCard')],
  ['link sharing metadata uses PNG logo and requested subtitle', html.includes('property="og:title"') && html.includes('content="应许之约"') && html.includes('property="og:description" content="邀请你来领取属于你的祝福！"') && html.includes('/assets/share-icon.png') && html.includes('og:image:type" content="image/png"')],
  ['share icon PNG is valid and square', shareIconPng.subarray(1,4).toString() === 'PNG' && shareIconPng.readUInt32BE(16) === 512 && shareIconPng.readUInt32BE(20) === 512],
  ['sharing button removed and labeled invitation link copied', !html.includes('id="share"') && !html.includes('navigator.share') && html.includes('id="copyLink"') && html.includes('【应许之约｜圣经祝福抽签】') && html.includes("getElementById('copyLink').addEventListener")],
  ['centered large notification', html.includes('left:50%;top:50%;bottom:auto') && html.includes('font-size:17px')],
  ['local centered QR in saved image', html.includes('./assets/promise-qr.svg') && html.includes('drawImage(qr,420,1300,360,360)') && html.includes('ctx.fillRect(0,0,c.width,c.height)') && html.includes('tree(130,315,.65)') && html.includes('bell(1070,350,.68)') && html.includes('deer(150,1110,.65)') && !html.includes('api.qrserver.com')],
  ['share card QR has transparent background and festive link art', !qrSvg.includes('<rect') && qrSvg.includes('fill="#f0d99f"') && shareCardSvg.includes('Friendly reindeer') && shareCardSvg.includes('Little Christmas tree')],
  ['preparation button removed', !html.includes('prepare-btn') && !html.includes('prepareBible')],
  ['draw button precedes verse card', html.indexOf('<button class="draw" id="draw">') < html.indexOf('id="card"')],
  ['draw button uses concise copy', html.includes('✦　再抽一次　✦')],
  ['draw button is wired to pick handler', (html.match(/draw\.addEventListener\(['\"]click['\"],pick\)/g) || []).length === 1],
  ['resource modal forced to viewport center', html.includes('top:50vh!important;left:50vw!important') && html.includes('position:fixed!important')],
  ['single draw button', (html.match(/<button class="draw"/g) || []).length === 1]];
const failures = required.filter(([, ok]) => !ok).map(([name]) => name);
if (failures.length) throw new Error('App regression checks failed: ' + failures.join(', '));
console.log('Inline JavaScript syntax and app regression checks passed (' + scripts.length + ' script block(s), ' + required.length + ' assertions).');
