// Lock In · État (HTTP Shortcuts, raccourci de type « Scripting »)
// Montre les chronos en cours, sans rien changer.
const NAMES = { 'pn-2': 'PN', 'dometrain-2': 'Dometrain', 'meditation-2': 'Méditer' };
let st = {};
try { st = JSON.parse(getVariable('lockin_state') || '{}'); } catch (e) { st = {}; }

const now = Date.now();
const lines = Object.keys(NAMES).map(function (k) {
  const t = st[k] || {};
  if (t.start) {
    const min = Math.floor(((now - t.start) / 1000 + (t.carry || 0)) / 60);
    return '<b>' + NAMES[k] + '</b> : en cours, ' + min + ' min';
  }
  return NAMES[k] + ' : arrêté' + (t.queue ? ' (' + t.queue + ' min à renvoyer)' : '');
});
showDialog(lines.join('<br>'), 'Lock In');
