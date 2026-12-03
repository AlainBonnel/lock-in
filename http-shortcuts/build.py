"""Génère raccourcis.html (guide + scripts à copier) depuis task.js et status.js."""
import html, pathlib
here = pathlib.Path(__file__).parent
task = (here / 'task.js').read_text()
status = (here / 'status.js').read_text()
TASKS = [('PN', 'pn-2'), ('Dometrain', 'dometrain-2'), ('Méditer', 'meditation-2')]
blocks = [(f'Lock In · {l}', task.replace('__LABEL__', l).replace('__CHANNEL__', c)) for l, c in TASKS]
blocks.append(('Lock In · État', status))
code = ''.join(
    f'<section class="code"><div class="bar"><b>{html.escape(n)}</b><button data-i="{i}">Copier</button></div>'
    f'<pre id="c{i}">{html.escape(s)}</pre></section>' for i, (n, s) in enumerate(blocks))
page = (here / 'guide.tpl.html').read_text().replace('{{CODE}}', code)
(here.parent / 'raccourcis.html').write_text(page)
print('raccourcis.html écrit,', len(blocks), 'scripts')
