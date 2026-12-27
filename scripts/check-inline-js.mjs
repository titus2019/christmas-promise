import fs from 'node:fs';
import vm from 'node:vm';
const file = process.argv[2];
if (!file) throw new Error('Usage: node check-inline-js.mjs <html-file>');
const html = fs.readFileSync(file, 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
if (scripts.length < 1) throw new Error('Expected inline application script');
scripts.forEach((s,i)=>new vm.Script(s[1], { filename: file + '#script' + i }));
const required = [
  ['brand 今日吗哪', html.includes('今日吗哪')],
  ['scratch card exists', html.includes('id="scratch"')],
  ['machine disclaimer remains visible', html.includes('机器不能代替神')],
  ['share guide exists', html.includes('shareGuide')],
  ['save card exists', html.includes('makeCard')],
  ['lazy passage loading', html.includes('passages-index.json')],
  ['no old brand', !html.includes('应许之约')],
];
for (const [label, ok] of required) if (!ok) throw new Error('Regression check failed: ' + label);
console.log('Validated inline JavaScript and 今日吗哪 page structure.');
