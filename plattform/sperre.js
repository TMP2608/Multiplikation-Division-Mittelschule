/* =========================================================================
   Zahlorama – Lizenzsperre auf Kinder-Geräten (Paket 5)
   Ist die Lizenz der Schule abgelaufen und die Sperre erreicht, zeigt das Spiel
   statt der Aufgaben einen freundlichen Hinweis. Der Spielstand bleibt erhalten.
   Woher kommt die Schule? Aus der Nachricht der Lehrkraft: cmds/<Code>.pf.sid.
   Die Sperre steht öffentlich im Schulverzeichnis: schoolIndex/<sid>/sperrAb.
   Ohne Verbindung oder ohne Schule wird nichts gesperrt.
   ========================================================================= */
(function () {
  'use strict';
  // get: Funktion (Pfad) → Promise<JSON|null>, die das Spiel ohnehin zum Lesen nutzt
  async function pruefen(cmd, get) {
    if (window.ZTest && window.ZTest.jetzt()) return false;   // Testkind: nie gesperrt
    const sid = cmd && cmd.pf && cmd.pf.sid; if (!sid || typeof get !== 'function') return false;
    try { const ab = await get('schoolIndex/' + sid + '/sperrAb'); return typeof ab === 'number' && Date.now() >= ab; } catch (e) { return false; }
  }
  function zeigen(name) {
    if (document.getElementById('zr-sperre')) return;
    const d = document.createElement('div'); d.id = 'zr-sperre'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(20,22,35,.92);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    const hallo = name ? 'Hallo ' + String(name).replace(/[<>&"]/g, '') + '!' : 'Hallo!';
    d.innerHTML = '<div style="max-width:460px;background:#fff;color:#151927;border-radius:20px;padding:28px 26px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35)">'
      + '<div style="font-size:52px;line-height:1" aria-hidden="true">🔒</div><h2 style="margin:12px 0 8px;font-size:26px">' + hallo + '</h2>'
      + '<p style="font-size:19px;line-height:1.45;margin:0 0 10px">Die Spiele sind für deine Schule gerade nicht freigeschaltet.</p>'
      + '<p style="font-size:17px;line-height:1.45;margin:0;color:#555c6f">Frag deine Lehrerin oder deinen Lehrer. Dein Spielstand bleibt gespeichert.</p></div>';
    document.body.appendChild(d);
  }
  window.ZSperre = { pruefen, zeigen };
})();
