// Makes the test build public: copies src/ to live/ and next/index.html to index.html. node tools/publish.mjs
// The public page has its own code, so work in src/ and next/ never changes it. Assets are shared: add new files, never change one that is live.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..'); process.chdir(ROOT);
let h = fs.readFileSync('next/index.html', 'utf8'); /* the way back to the Showcase stands in the public page; it has to be in the test page as well, or this release would take it away */ if (!h.includes('JSS-SHELL')) throw new Error('next/index.html has no Showcase button (JSS_CFG and the JSS-SHELL block)'); const swap = (a, b) => { if (!h.includes(a)) throw new Error('not found: ' + a); h = h.replace(a, b) };
swap('<base href="../">', ''); swap('<meta name="robots" content="noindex">', ''); swap('src="src/main.js"', 'src="live/main.js"'); h = h.replace(/, test build/i, '');
/* only now, when everything that can stop it has been looked at */ fs.rmSync('live', { recursive: true, force: true }); fs.cpSync('src', 'live', { recursive: true }); fs.writeFileSync('index.html', h); console.log('live:', h.match(/Version [\d.]+[^<]*/)[0]);
