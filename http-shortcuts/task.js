// Lock In · __LABEL__ (HTTP Shortcuts, raccourci de type « Scripting »)
// 1er appui : lance le chrono. 2e appui : l'arrête et envoie les minutes à Habits First.
// Les secondes en trop sont gardées pour la prochaine fois.
const TASK = '__CHANNEL__';
const LABEL = '__LABEL__';

function loadState() {
  try { return JSON.parse(getVariable('lockin_state') || '{}'); } catch (e) { return {}; }
}
function hookBase() {
  const m = String(getVariable('hf_hook')).trim().match(/^https:\/\/habitsfirst\.com\/hook\/hf_[a-z0-9]+/i);
  return m ? m[0] : null;
}
// Renvoie le total du jour dans Habits First, ou null si l'envoi a échoué
function send(minutes) {
  const base = hookBase();
  if (!base) return null;
  const r = sendHttpRequest(base + '/' + TASK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ add: minutes }),
  });
  if (r.status !== 'success') return null;
  try { return JSON.parse(r.response.body).value; } catch (e) { return '?'; }
}

const now = Date.now();
const st = loadState();
const t = st[TASK] || { start: 0, carry: 0, queue: 0 };
let msg;

if (!hookBase()) {
  msg = 'Lien Habits First manquant : remplis la variable hf_hook';
} else if (!t.start) {
  t.start = now;
  msg = LABEL + ' lancé';
  vibrate('click');
} else {
  const secs = (now - t.start) / 1000 + (t.carry || 0);
  const m = Math.floor(secs / 60);
  t.carry = secs - m * 60;
  t.start = 0;
  const toSend = m + (t.queue || 0);
  if (toSend <= 0) {
    msg = LABEL + ' arrêté : moins d’une minute (gardée pour la prochaine fois)';
  } else {
    const total = send(toSend);
    if (total === null) {
      t.queue = toSend;
      msg = 'Envoi raté : ' + toSend + ' min ' + LABEL + ' gardées, renvoyées au prochain arrêt';
    } else {
      t.queue = 0;
      msg = '+' + toSend + ' min ' + LABEL + ' · ' + total + ' min aujourd’hui';
    }
  }
  vibrate('3 pulses');
}

st[TASK] = t;
setVariable('lockin_state', JSON.stringify(st));
showToast(msg);
