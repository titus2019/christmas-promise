import fs from 'node:fs';
import vm from 'node:vm';
const file = process.argv[2];
if (!file) throw new Error('Usage: node check-inline-js.mjs <html-file>');
const html = fs.readFileSync(file, 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
if (scripts.length !== 1) throw new Error('Expected exactly one inline application script');
new vm.Script(scripts[0][1], { filename: file + '#application' });
const js = scripts[0][1];
const start = js.indexOf('const TERMINAL=');
const end = js.indexOf('function passageReference', start);
if (start < 0 || end < 0) throw new Error('Passage selection functions are missing');
const sandbox = {};
vm.runInNewContext(js.slice(start, end), sandbox, { filename: file + '#passage-tests' });
const rows = [
 {book:'诗篇',book_code:'PSA',chapter:27,verse:12,text:'这是上一段。'},
 {book:'诗篇',book_code:'PSA',chapter:27,verse:13,text:'我在患难中'},
 {book:'诗篇',book_code:'PSA',chapter:27,verse:14,text:'仍然仰望耶和华，'},
 {book:'诗篇',book_code:'PSA',chapter:27,verse:15,text:'因为他是我的帮助。'},
 {book:'诗篇',book_code:'PSA',chapter:27,verse:16,text:'这是下一段。'},
 {book:'诗篇',book_code:'PSA',chapter:28,verse:1,text:'新的一章。'}
];
const selected = sandbox.selectPassage(rows, 2);
if (selected.startIndex !== 1 || selected.endIndex !== 3 || selected.rows.length !== 3) throw new Error('Passage selector split a sentence or crossed a paragraph boundary');
const chapterEdge = sandbox.selectPassage(rows, 5);
if (chapterEdge.startIndex !== 5 || chapterEdge.endIndex !== 5) throw new Error('Passage selector crossed a chapter boundary');
const required = [
 ['full-Bible source remains enabled', html.includes('data/books/') && html.includes('books.json') && html.includes('整本圣经')],
 ['no fabricated life-scene generator', !js.includes('function storyFor') && !html.includes('情境创作')],
 ['no random semantic comfort generator', !js.includes('function storyFor') && !js.includes('specificComfort')],
 ['refresh restores the same daily passage', js.includes('promise-redesign-record') && js.includes('restoreRecord')],
 ['reflection, explanation, and prayer remain distinct', html.includes('读进心里') && html.includes('经文背景与意思') && html.includes('祷告 · 回应神的话')],
 ['machine disclaimer remains visible', html.includes('机器不能代替神')],
 ['share and save actions exist', html.includes("addEventListener('click',saveCard)") && html.includes("addEventListener('click',async()=>")]
];
for (const [label, ok] of required) if (!ok) throw new Error('Regression check failed: ' + label);
console.log('Validated inline JavaScript, complete-sentence passage selection, daily restore, prayer, sharing, and save controls.');
