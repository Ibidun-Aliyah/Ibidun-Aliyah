"""Builds l-wrapped.html (artifact body) and index.html (standalone page) from src/template.html.

The email parsing engine, sample data and .eml decoder are reused from v1/app.html.
Run: python3 l-wrapped/src/build.py
"""
import pathlib

here = pathlib.Path(__file__).resolve().parent
root = here.parent
v1 = (root / 'v1' / 'app.html').read_text()


def between(s, a, b):
    i = s.index(a)
    j = s.index(b, i)
    return s[i:j].rstrip()


engine = between(v1, '/* ================= parsing', 'function analyze(text, totalApplied)')
# NEW_CLASSIFY: acceptances often say "unfortunately" in passing (travel, funding); only a real rejection phrase makes an L.
engine = engine.replace("""  /welcome (?:aboard|to the team|to the (?:cohort|program|programme|fellowship))/i, /(?:excited|thrilled) to offer/i,
];""", """  /welcome (?:aboard|to the team|to the (?:cohort|program|programme|fellowship))/i, /(?:excited|thrilled) to offer/i,
  /(?:selected|chosen|accepted|admitted) (?:to join|to participate in|to be part of|into|for|as) (?:the |our |a )?(?:[\\\\w'’-]+ ){0,4}(?:fellows?(?:hip)?|program(?:me)?|cohort|class|scholars?(?:hip)?|team|residency|accelerator)/i,
  /pleased to (?:inform|let) you (?:know )?that you(?:'ve| have)? (?:been|are|were) (?!not)/i,
  /welcome to the (?:class of|\\\\d{4} cohort|fellowship|program|programme)/i,
  /(?:happy|delighted|thrilled|excited) to (?:welcome you|inform you that you|let you know that you)/i,
];""", 1)
i = engine.index("function classify(e){"); j = engine.find("\n}\n", i); j = len(engine) if j < 0 else j + 3
engine = engine[:i] + """function classify(e){
  const t = e.all;
  const strongRej = REJ.slice(1).filter(r => r.test(t)).length + (/\\\\b(?:won['’]t|wouldn['’]t|can['’]t|cannot|will not|aren['’]t able to|are not able to)\\\\b[^.\\\\n]{0,30}\\\\b(?:moving|move|proceed\\\\w*|progress\\\\w*|offer\\\\w*|advanc\\\\w*)\\\\b/i.test(t) ? 1 : 0);
  const soft = REJ[0].test(t);
  const offerStrong = OFFER.filter(r => r.test(t)).length;
  const interview = INTERVIEW.filter(r => r.test(t)).length;
  const ack = ACK.filter(r => r.test(t)).length;
  if (offerStrong && (strongRej === 0 || (offerStrong >= 2 && strongRej <= 1))) return 'offer';
  if (CONGRATS.test(t) && !interview && !strongRej && !soft) return 'offer';
  if (strongRej || soft) return 'L';
  if (interview) return 'interview';
  if (ack) return 'pending';
  return 'unknown';
}
""" + engine[j:]
assert 'offerStrong >= 2 && strongRej' in engine
sample = between(v1, '/* ================= sample data', '/* ================= intake UI')
eml = between(v1, '// .eml / .txt import', 'async function addFiles')
# Faster HTML-to-text with no DOM parsing, so big mailbox scans never stall the page.
import re as _re
eml = _re.sub(r"function stripHtml\(h\)\{[^\n]*\n", lambda m: r"""function stripHtml(h){ return h.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d|table)>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#39;|&rsquo;|&#8217;/gi, "'").replace(/&quot;|&ldquo;|&rdquo;/gi, '"').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n+/g, '\n\n'); }
""", eml, count=1)
assert 'DOMParser' not in eml

t = (here / 'template.html').read_text()
t = t.replace('/*@@ENGINE@@*/', engine).replace('/*@@SAMPLE@@*/', sample).replace('/*@@EML@@*/', eml)
(root / 'l-wrapped.html').write_text(t)

head, body = t.split('<!-- /head -->', 1)
(root / 'index.html').write_text(
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
    + head.strip() + '\n</head>\n<body>\n' + body.strip() + '\n</body>\n</html>\n'
)
print('built l-wrapped.html and index.html')

# Ready-to-upload folder for GitHub Pages: just these two files go in the repo.
import shutil
up = root / 'upload-to-github'
up.mkdir(exist_ok=True)
shutil.copy(root / 'index.html', up / 'index.html')
shutil.copy(root / 'og.png', up / 'og.png')
print('wrote upload-to-github/index.html and og.png')
