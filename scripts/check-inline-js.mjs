import fs from 'node:fs';
import vm from 'node:vm';
const file = process.argv[2];
if (!file) throw new Error('Usage: node check-inline-js.mjs <html-file>');
const html = fs.readFileSync(file, 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
if (!scripts.length) throw new Error('No inline JavaScript found in ' + file);
for (let i = 0; i < scripts.length; i++) new vm.Script(scripts[i][1], { filename: file + '#script-' + (i + 1) });
console.log('Inline JavaScript syntax check passed (' + scripts.length + ' script block(s)).');
