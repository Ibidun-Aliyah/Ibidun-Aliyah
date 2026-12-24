// node calculator/test.js : checks the maths engine inside index.html against known answers
const fs = require('fs'), path = require('path');

const src = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const mod = { exports: {} }; new Function('module', src)(mod); const E = mod.exports;
let bad = 0, n = 0;
const strip = h => h.replace(/<span class="rt"><i>√<\/i><span>(\d+)<\/span><\/span>/g, '√$1').replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '($1)/($2)').replace(/<sup>/g, '^').replace(/<[^>]+>/g, '');
const mats = { MatA: [[1, 2], [3, 4]], MatB: [[2, 0, 0], [0, 3, 4], [0, 4, 9]], VctA: [[1], [2], [3]], VctB: [[4], [5], [6]] };
const env = a => ({ angle: a, vars: { A: E.C(E.I(5)) }, ans: E.C(E.I(7)), mat: k => mats[k] && E.M(mats[k].map(r => r.map(v => E.C(E.I(v)))), k[0] === 'V') });
const run = (s, a = 'D') => { try { return E.ev(E.parse(E.txt(s)), env(a)); } catch (e) { if (!e.kind) return { kind: 'CRASH ' + e.message.slice(0, 80), message: e.message }; return e; } };
const eq = (what, got, want) => { n++; if (got !== want) { bad++; console.log('FAIL', what, '| got', got, '| want', want); } };
const ex = (s, want, a) => { const v = run(s, a); eq(s, v.kind ? v.kind : strip(E.forms(v, { angle: a || 'D' })[0].h), want); };
const num = (s, want, a, tol = 1e-11) => { const v = run(s, a); n++; const f = v.kind ? NaN : v.re.f; if (!(Math.abs(f - want) <= tol * Math.max(1e-300, Math.abs(want)))) { bad++; console.log('FAIL', s, '| got', v.kind ? v.message : f, '| want', want); } };
// arithmetic, order of operations
ex('1+2*3', '7'); ex('-2^2', '−4'); ex('0.1+0.2', '(3)/(10)'); ex('6/2(1+2)', '1'); ex('1/2π', '(1)/(2π)'); ex('frac{1}{2}+frac{1}{3}', '(5)/(6)');
ex('mixed{2}{1}{3}', '(7)/(3)'); ex('150*20%', '30'); ex('5!', '120'); ex('10nCr3', '120'); ex('10nPr3', '720'); ex('1/0', 'Math error'); ex('2+', 'Syntax error'); ex('2+3)', 'Syntax error'); ex('5EE3^2', '25000000'); ex('2(3', '6');
num('170!', 7.257415615307994e306); ex('2--3', '5'); ex('Ans*2', '14'); ex('A^2', '25');
// surds and π
ex('sqrt{8}', '2√2'); ex('sqrt{2}*sqrt{6}', '2√3'); ex('frac{1}{1+sqrt{2}}', '√2−1'); ex('sqrt{3+2sqrt{2}}', '1+√2'); ex('root{3}{-27}', '−3'); ex('(-8)^{frac{1}{3}}', '−2'); ex('8^{frac{2}{3}}', '4'); ex('sqrt{frac{1}{2}}', '(√2)/(2)');
// trig
ex('sin(30)', '(1)/(2)'); ex('cos(45)', '(√2)/(2)'); ex('tan(60)', '√3'); ex('tan(15)', '2−√3'); ex('tan(90)', 'Math error'); ex('sin(180)', '0'); ex('sin(frac{π}{3})', '(√3)/(2)', 'R'); ex('cos(π)', '−1', 'R'); ex('sin(100)', '1', 'G');
ex('sin⁻¹(0.5)', '30'); ex('sin⁻¹(0.5)', '(π)/(6)', 'R'); ex('cos⁻¹(-1)', 'π', 'R'); ex('tan⁻¹(1)', '45'); ex('sin⁻¹(2)', 'Math error'); num('sin(1)', Math.sin(1), 'R'); num('cos(20)', 0.9396926207859084); num('sinh(1)', Math.sinh(1)); num('tanh⁻¹(0.5)', 0.5493061443340549);
// logs and powers
ex('log(1000)', '3'); ex('logb{2}{8}', '3'); ex('ln(e)', '1'); num('ln(2)', Math.LN2); num('e^2', Math.E ** 2); num('2^{0.5}', Math.SQRT2); ex('ln(0)', 'Math error'); ex('2^{-3}', '(1)/(8)'); ex('log(2,8)', '3');
// complex
ex('sqrt{-4}', '2i'); ex('(1+i)^2', '2i'); ex('(3+4i)/(1-2i)', '−1+2i'); ex('abs{3+4i}', '5'); ex('2∠60', '1+√3i'); ex('Arg(1+i)', '45'); ex('Conjg(2+3i)', '2−3i'); ex('e^{iπ}', '−1', 'R'); ex('i^i', '0.2078795764');
// calculus
ex('int{x^2}{0}{1}', '(1)/(3)'); num('int{e^{-x^2}}{-∞}{∞}', Math.sqrt(Math.PI)); ex('int{sin(x)}{0}{π}', '2', 'R'); num('int{frac{1}{sqrt{x}}}{0}{1}', 2, 'R', 1e-7); ex('int{frac{1}{x}}{0}{1}', 'Math error'); ex('int{x^3}{-1}{1}', '0'); ex('int{x}{2}{0}', '−2'); num('int{ln(x)}{1}{e}', 1); num('int{frac{1}{1+x^2}}{0}{∞}', Math.PI / 2);
ex('diff{x^3}{2}', '12'); num('diff{sin(x)}{1}', Math.cos(1), 'R'); num('diff{x^x}{2}', 4 * (1 + Math.LN2)); num('diff{tan⁻¹(x)}{1}', .5, 'R'); ex('diff{abs{x}}{0}', 'Math error'); ex('diff{abs{x}}{-2}', '−1'); num('diff{sqrt{x}ln(x)}{3}', Math.log(3) / 2 / Math.sqrt(3) + 1 / Math.sqrt(3)); num('diff{sin(x)}{60}', Math.PI / 360);
ex('sum{x^2}{1}{10}', '385'); ex('sum{frac{1}{x}}{1}{4}', '(25)/(12)'); ex('prod{x}{1}{5}', '120');
// matrices, vectors
ex('det(MatA)', '−2'); ex('det(MatB)', '22'); ex('VctA•VctB', '32'); ex('abs{VctA}', '√14'); eq('cross', strip(E.forms(run('VctA*VctB'))[0].h), '−36−3'); eq('inv', run('MatA^{-1}').rows.flat().map(c => c.re.f).join(), '-2,1,1.5,-0.5'); eq('eig', run('Eig(MatB)').items.map(i => i.v.re.f).join(), '1,2,11'); ex('Rank(MatA)', '2'); eq('sq', run('MatA^2').rows.flat().map(c => c.re.f).join(), '7,10,15,22');
// other
ex('GCD(48,36)', '12'); ex('LCM(4,6)', '12'); ex('mod(-7,3)', '2'); ex('2°30°', '(5)/(2)'); eq('dms', E.dms(2.5), '2°30′0″'); ex('Int(-3.7)', '−3'); ex('Intg(-3.7)', '−4'); ex('100[cv:°C▸°F]', '212'); ex('72[cv:km/h▸m/s]', '20'); ex('10[cv:in▸cm]', '(127)/(5)'); num('[k:c]', 299792458); ex('180[dg]', 'π', 'R');
eq('pol', strip(E.forms(run('Pol(1,1)'), { angle: 'D' })[0].h), 'r = √2θ = 45');
eq('1/7', strip(E.forms(run('1/7')).find(f => f.n === 'recurring').h), '0.142857'); eq('fact', JSON.stringify(E.factorise(360)), '[[2,3],[3,2],[5,1]]'); eq('eng', strip(E.eng(12345, 0)), '12.345×10^3'); eq('eng-', strip(E.eng(0.00047, 0)), '470×10^−6');
eq('dec1', strip(E.dec(1e10)), '1×10^10'); eq('dec2', E.dec(9999999999), '9999999999'); eq('dec3', E.dec(2 / 3), '0.6666666667'); eq('dec4', E.dec(3.14159, { t: 'fix', n: 2 }), '3.14');
// polynomials
const P = s => E.polyRoots(s.split(',').map(t => E.ev(E.parse(E.txt(t)), env('D')))).map(v => strip(E.forms(v)[0].h)).join(' ; ');
eq('quad', P('1,-5,6'), '2 ; 3'); eq('quad irr', P('1,-2,-1'), '1−√2 ; 1+√2'); eq('quad cx', P('1,2,5'), '−1+2i ; −1−2i'); eq('cubic', P('1,-6,11,-6'), '1 ; 2 ; 3'); eq('cubic2', P('1,0,0,-8'), '2 ; −1+√3i ; −1−√3i'); eq('triple', P('1,-3,3,-1'), '1 ; 1 ; 1'); eq('quart', P('1,0,-4,0,4'), '−√2 ; −√2 ; √2 ; √2'); eq('cubic num', P('1,0,-3,1').replace(/ /g, ''), '−1.879385242;0.3472963553;1.532088886'); eq('frac', P('6,-5,1'), '(1)/(3) ; (1)/(2)');
// equation solving
const S = (s, a = 'D', w = false) => { const r = E.findRoots(E.compile(E.parse(E.txt(s), { eq: true }), env(a)), E.solveGrid(0, w)); return r.all ? 'all' : r.roots.slice(0, 6).join(','); };
eq('solve1', S('x^2=4'), '-2,2'); eq('solve2', S('(x-1)^2=0'), '1'); eq('solve3', S('e^x=5').slice(0, 10), String(Math.log(5)).slice(0, 10)); eq('solve4', S('frac{1}{x}=0'), ''); eq('solve5', S('x^2+1=0'), ''); eq('solve6', S('2x+A=11'), '3'); eq('solve7', S('x=x'), 'all'); eq('solve8', S('sqrt{x+3}=x+1'), '1'); eq('solve9', S('tan(x)=x', 'R').includes('0'), true);
// linear systems
const L = (A, b) => { const q = v => E.C(E.I(v)), r = E.linSolve(A.map(r => r.map(q)), b.map(q)); return r.kind === 'one' ? r.x.map(v => strip(E.forms(v)[0].h)).join() : r.kind; };
eq('lin', L([[2, 1], [1, -1]], [5, 1]), '2,1'); eq('lin none', L([[1, 1], [1, 1]], [1, 2]), 'none'); eq('lin many', L([[1, 1], [2, 2]], [1, 2]), 'many'); eq('lin3', L([[1, 1, 1], [2, -1, 1], [1, 2, -1]], [6, 3, 2]), '1,2,3');
// Base-N, distributions
const B = (s, b, bits = 32) => { try { return E.evBase(E.parse(E.txt(s), { base: b }), b, bits); } catch (e) { return e.kind; } };
eq('hex', B('FF+1', 16), 256n); eq('bin', B('1010and 110', 2), 2n); eq('neg', E.toBase(-1n, 16, 32), 'FFFFFFFF'); eq('hexneg', B('FFFFFFFF', 16), -1n); eq('not', B('not(0)', 10), -1n); eq('bad digit', B('12', 2), 'Syntax error'); eq('over', B('2147483647+1', 10), 'Math error'); eq('min', B('-2147483648', 10), -2147483648n);
const near = (w, a, b, t = 1e-10) => { n++; if (Math.abs(a - b) > t) { bad++; console.log('FAIL', w, a, b); } };
near('P(1.96)', E.normP(1.96), 0.9750021048517795); near('P(-1)', E.normP(-1), 0.15865525393145707); near('inv', E.normInv(.975), 1.959963984540054); near('bin', E.binPdf(3, 10, .5), .1171875); near('poi', E.poiPdf(2, 3), 0.22404180765538775);
console.log(`${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
