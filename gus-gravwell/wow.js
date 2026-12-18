/* GRAV1: the live window (a simulation with made-up data) and the tile glow */
(function () {
  var win = document.querySelector('#live .win');
  if (!win) return;
  var steps = [
    ['#ffd166', 'ARRIVES', 'GRAV1 · THE BRIDGE', 'A login lands.', ['<b>bob.johnson signed in by password from Moscow</b>', 'Source: your Gravwell &middot; linux-auth', 'bob.johnson only ever uses a key.']],
    ['#b69cf5', 'OPENED', 'MISSION', 'A case, with the evidence.', ['C-0001 &middot; Critical', '20 log lines attached', 'Assigned to you, notes ready.']],
    ['#ff9bd0', 'EXPLAINED', 'LOGBOT', 'Here is what it means.', ['A key-only user logged in with a password, after 100 guesses from the same address.', 'Check first: was it really them?', 'I advise. You decide.']],
    ['#38e08a', 'DRAFTED', 'AUTOPILOT', 'You said it. Here is the flow.', ['You: &ldquo;Ask me, then disable the account and tell #soc.&rdquo;', '1 &middot; Look up the address', '2 &middot; Ask a human', '3 &middot; Disable account &middot; post to #soc']],
    ['#22d3ee', 'YOUR CALL', 'YOU', 'The flow is waiting for you.', ['Dry run complete. Go ahead. Press one.']],
    ['#f6e84a', 'ON RECORD', 'THE RUN LOG', 'Written down.', []]
  ];
  var rail = win.querySelector('.rail'), screen = win.querySelector('.screen');
  var at = 0, said = '', ms = 0, seen = false, hover = false;
  steps.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.style.setProperty('--c', s[0]); b.innerHTML = s[1] + '<u></u>';
    b.onclick = function () { t0 = Date.now() - i * STEP; run = true; show(i); };
    rail.appendChild(b);
  });
  var tabs = rail.children;
  /* the approval step waits much longer: nobody gets approved for you */
  function life() { return at === 4 ? 3500 : 2600; }
  function show(i) {
    at = i; ms = 0;
    if (i === 0) said = '';
    var s = steps[i], lines = s[4];
    if (i === 5) lines = ['Login received', 'Case opened, explained and drafted', said === 'yes' ? 'Approved by you' : said === 'no' ? 'Declined by you. Nothing ran.' : 'Approved (simulated approver)'];
    screen.style.setProperty('--c', s[0]);
    screen.innerHTML = '<span class="who2">' + s[2] + '</span><h3>' + s[3] + '</h3>' + lines.map(function (l) { return '<div class="ln">' + l + '</div>'; }).join('') +
      (i === 4 ? '<div class="yesno"><button type="button" data-a="yes">APPROVE</button><button type="button" data-a="no">SAY NO</button></div>' : '');
    [].forEach.call(tabs, function (b, n) {
      b.classList.toggle('on', n === i); b.classList.toggle('did', n < i);
      b.lastChild.style.transform = 'scaleX(0)';
    });
  }
  screen.addEventListener('click', function (e) {
    var a = e.target.getAttribute('data-a');
    if (a) { said = a; t0 = Date.now() - 5 * STEP; run = true; show(5); }
  });
  win.addEventListener('mouseenter', function () { hover = true; });
  win.addEventListener('mouseleave', function () { hover = false; });
  var STEP = 1700, t0 = 0, run = false;
  setInterval(function () {
    if (seen && !run) { run = true; t0 = Date.now(); }
    if (!run) return;
    var n = Math.min(steps.length - 1, Math.floor((Date.now() - t0) / STEP));
    if (n !== at) { try { show(n); } catch (e) {} }
    var f = Math.min(1, ((Date.now() - t0) % STEP) / STEP);
    if (tabs[at] && at < steps.length - 1) tabs[at].lastChild.style.transform = 'scaleX(' + f + ')';
  }, 120);
  show(0);
  new IntersectionObserver(function (e) {
    var now = e[e.length - 1].isIntersecting;
    if (now && !seen) { show(0); run = false; }
    seen = now;
  }, { threshold: .3 }).observe(win);

  [].forEach.call(document.querySelectorAll('.tile'), function (t) {
    t.addEventListener('pointermove', function (e) {
      var r = t.getBoundingClientRect();
      t.style.setProperty('--x', (e.clientX - r.left) + 'px'); t.style.setProperty('--y', (e.clientY - r.top) + 'px');
    });
  });
})();
