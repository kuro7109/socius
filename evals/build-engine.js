// Copies Milo's helper engine out of js/app.js into evals/engine.js, so the evals always test the shipped code.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
const eng = src.slice(src.indexOf('/* ===== Milo message helper engine'), src.indexOf('/* ===== end Milo engine ===== */'));
const fs0 = src.indexOf('const FRIENDS=['), friends = src.slice(fs0, src.indexOf('];', fs0) + 2);
fs.writeFileSync(path.join(__dirname, 'engine.js'), `// Milo's message helper engine, copied word for word from js/app.js by evals/build-engine.js.
// It is what every visitor gets when no AI is connected, and it runs the crisis check before any AI call.
${friends}

function createMilo(user = {}) {
  const S = Object.assign({ name: 'Aarav Sharma', city: 'Bengaluru', safety: 'Kabir Sethi' }, user);
  const first = n => n.split(' ')[0];
${eng}
  return { help: helperLocal, isCrisis: t => CRISIS_RE.test(t), friendFor, MOMENTS };
}

module.exports = { createMilo, FRIENDS };
`);
console.log('engine.js written');
