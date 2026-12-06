/* TAYA V20 - follow through and distribution.

   The plan told a young person to do something and then left them alone with
   it. This file closes that gap three ways: a calendar reminder built from the
   time they picked, a wallet card with the numbers that matter, and a poster
   with a QR code for the adults who hand this out.

   Everything here works offline and produces no network requests. */

window.TAYAShare = (function () {
  'use strict';

  const T = window.TAYA;
  const S = window.TAYAServices;
  const QR = window.TAYAQR;
  const $ = T.$, esc = T.esc;

  /* ================================================================
     1. Calendar reminder.

     Picking a time makes people more likely to follow through, but only if
     something reminds them. This turns the day and time chips into a real
     calendar event with an alarm, in a file every calendar app opens.
     ================================================================ */

  const TIME_OF_DAY = { 'Morning': 9, 'After school': 16, 'Evening': 19 };

  function commitmentDate(commitment) {
    if (!commitment || !commitment.day) return null;
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (commitment.day === 'Tomorrow') d.setDate(d.getDate() + 1);
    else if (commitment.day === 'This weekend') {
      // The next Saturday. If today is Saturday, keep today.
      const delta = (6 - d.getDay() + 7) % 7;
      d.setDate(d.getDate() + delta);
    } else if (commitment.day === 'Next week') {
      // The next Monday.
      const delta = (8 - d.getDay()) % 7 || 7;
      d.setDate(d.getDate() + delta);
    }

    const hour = TIME_OF_DAY[commitment.time] !== undefined ? TIME_OF_DAY[commitment.time] : 16;
    d.setHours(hour, 0, 0, 0);

    // Never schedule a reminder in the past.
    if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
    return d;
  }

  function icsStamp(date) {
    const p = n => String(n).padStart(2, '0');
    return date.getUTCFullYear() + p(date.getUTCMonth() + 1) + p(date.getUTCDate()) +
      'T' + p(date.getUTCHours()) + p(date.getUTCMinutes()) + p(date.getUTCSeconds()) + 'Z';
  }

  /* iCalendar escaping: backslash, semicolon, comma and newline. */
  function icsEscape(text) {
    return String(text)
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  /* Content lines are folded at 75 octets, continued with a leading space. */
  function fold(line) {
    if (line.length <= 75) return line;
    const parts = [line.slice(0, 75)];
    let rest = line.slice(75);
    while (rest.length > 74) {
      parts.push(' ' + rest.slice(0, 74));
      rest = rest.slice(74);
    }
    if (rest.length) parts.push(' ' + rest);
    return parts.join('\r\n');
  }

  function buildIcs(opts) {
    const start = opts.date;
    const end = new Date(start.getTime() + 30 * 60000);
    const uid = 'taya-' + start.getTime() + '-' + Math.random().toString(36).slice(2, 8) + '@taya.local';

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TAYA//Anxiety support prototype//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + uid,
      'DTSTAMP:' + icsStamp(new Date()),
      'DTSTART:' + icsStamp(start),
      'DTEND:' + icsStamp(end),
      'SUMMARY:' + icsEscape(opts.summary),
      'DESCRIPTION:' + icsEscape(opts.description),
      'BEGIN:VALARM',
      'TRIGGER:-PT30M',
      'ACTION:DISPLAY',
      'DESCRIPTION:' + icsEscape(opts.summary),
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ];

    // iCalendar requires CRLF line endings.
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  function reminderFor(route, commitment) {
    const date = commitmentDate(commitment);
    if (!date) return null;
    const name = route ? route.name : 'Kids Helpline';
    const phone = route && route.phone ? route.phone : '1800 55 1800';

    const desc = [
      'This is the thing you decided to do.',
      '',
      'Contact: ' + name,
      phone ? 'Phone: ' + phone : '',
      route && route.url ? 'Website: ' + route.url : '',
      '',
      'If you do not know what to say, you can start with:',
      '"I have been feeling anxious a lot and I want to talk to someone about it."',
      '',
      'If it does not happen today, that is not a failure. Pick another time.',
      '',
      'Kids Helpline, free and open any hour: 1800 55 1800',
      'If you are not safe right now: 000'
    ].filter(Boolean).join('\n');

    return {
      date: date,
      ics: buildIcs({
        date: date,
        summary: 'Contact ' + name + ' about how I have been going',
        description: desc
      })
    };
  }

  /* ================================================================
     2. Wallet card. Prints at about the size of a bank card.
     ================================================================ */
  function walletCardHtml(route, commitment) {
    const line = T.state.stateCode ? S.stateLines[T.state.stateCode] : null;
    const when = commitment && commitment.day
      ? [commitment.day, commitment.time].filter(Boolean).join(', ')
      : null;

    return '<div class="wallet-card">' +
      '<div class="wallet-head"><strong>If things get hard</strong><span>Keep this</span></div>' +
      '<ul class="wallet-numbers">' +
      '<li><span>Not safe right now</span><b>000</b></li>' +
      '<li><span>Kids Helpline, any time</span><b>1800 55 1800</b></li>' +
      '<li><span>Lifeline</span><b>13 11 14</b></li>' +
      (line ? '<li><span>' + esc(line.name) + '</span><b>' + esc(line.phone) + '</b></li>' : '') +
      '</ul>' +
      (route ? '<div class="wallet-plan"><span>My plan</span><b>' + esc(route.name) + '</b>' +
        (route.phone ? '<b>' + esc(route.phone) + '</b>' : '') +
        (when ? '<span>' + esc(when) + '</span>' : '') + '</div>' : '') +
      '<p class="wallet-foot">You do not need a good enough reason to ring.</p>' +
      '</div>';
  }

  /* ================================================================
     3. Poster with a QR code, for the adults who hand this out.
     ================================================================ */
  function posterHtml(url) {
    let qrSvg;
    try {
      qrSvg = QR.svg(url, { scale: 6, quiet: 4, label: 'QR code linking to this tool' });
    } catch (e) {
      qrSvg = '<p class="small muted">The link is too long for a QR code. Use a shorter address.</p>';
    }

    return '<div class="poster">' +
      '<p class="poster-eyebrow">For young people aged 12 to 15</p>' +
      '<h2 class="poster-head">Feeling anxious and not sure where to start?</h2>' +
      '<p class="poster-sub">Six taps. It asks what you want from a service, not what is wrong with you. ' +
      'You get real options and a plan you can keep.</p>' +
      '<div class="poster-body">' +
      '<div class="poster-qr">' + qrSvg + '<p class="poster-url">' + esc(url) + '</p></div>' +
      '<div class="poster-numbers">' +
      '<p class="poster-now"><strong>Need someone right now?</strong></p>' +
      '<ul>' +
      '<li><b>000</b> if someone is in danger</li>' +
      '<li><b>1800 55 1800</b> Kids Helpline, free, any hour, ages 5 to 25</li>' +
      '<li><b>13 11 14</b> Lifeline</li>' +
      '<li><b>13 92 76</b> 13YARN</li>' +
      '</ul></div></div>' +
      '<p class="poster-foot">A research prototype. Services and phone numbers are real and were checked on ' +
      esc(S.VERIFIED_ON) + '. Not medical advice.</p>' +
      '</div>';
  }

  /* ================================================================
     4. Rendering and wiring
     ================================================================ */
  function currentRoute() {
    return S.routes.find(r => r.id === T.state.youth.chosenRouteId) || null;
  }

  function render() {
    const box = $('#shareBlock');
    if (!box) return;
    const route = currentRoute();
    const commitment = T.state.commitment;
    const reminder = reminderFor(route, commitment);

    box.innerHTML =
      '<h3>Take it with you</h3>' +
      '<p>A plan you cannot find again is not much use. These all work offline once you have them.</p>' +

      '<div class="btn-row">' +
      (reminder
        ? '<button type="button" class="btn" id="shareIcs">Add a reminder to my calendar</button>'
        : '<button type="button" class="btn secondary" id="shareIcsHelp">Add a reminder to my calendar</button>') +
      '<button type="button" class="btn secondary" id="sharePrintCard">Print a wallet card</button>' +
      '</div>' +
      (reminder
        ? '<p class="small muted" style="margin-top:10px">The reminder will be set for ' +
          esc(reminder.date.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' })) +
          ' at ' + esc(reminder.date.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' })) +
          ', with an alert half an hour before.</p>'
        : '<p class="small muted" style="margin-top:10px">Pick a day and a time above and you can add a reminder here.</p>') +

      '<div class="wallet-preview"><p class="eyebrow">What gets printed</p>' +
      walletCardHtml(route, commitment) + '</div>';

    // The printable copy lives outside the views so the print stylesheet can
    // show it after hiding everything else.
    const surface = document.getElementById('printSurface');
    if (surface) surface.innerHTML = walletCardHtml(route, commitment);

    const ics = $('#shareIcs');
    if (ics) ics.addEventListener('click', () => {
      T.track('calendar_reminder_added');
      T.download('taya-reminder.ics', reminder.ics, 'text/calendar');
      T.toast('Reminder downloaded. Open it to add it to your calendar.', 'good');
    });

    // A disabled button with a tooltip is a dead end on a phone. This one stays
    // live and takes the person to the thing they need to do first.
    const icsHelp = $('#shareIcsHelp');
    if (icsHelp) icsHelp.addEventListener('click', () => {
      const commit = $('#youthCommit');
      if (commit) {
        commit.scrollIntoView({ behavior: 'smooth', block: 'center' });
        commit.classList.add('needs-attention');
        setTimeout(() => commit.classList.remove('needs-attention'), 2000);
      }
      T.toast('Pick a day and a time first, then the reminder is ready.', 'warn');
    });

    const card = $('#sharePrintCard');
    if (card) card.addEventListener('click', () => {
      T.track('wallet_card_printed');
      document.body.classList.add('printing-card');
      window.print();
      setTimeout(() => document.body.classList.remove('printing-card'), 800);
    });
  }

  function renderPoster() {
    const box = $('#posterBlock');
    if (!box) return;
    const url = location.href.split('?')[0].split('#')[0];
    box.innerHTML = posterHtml(url);
    const btn = $('#posterPrint');
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        document.body.classList.add('printing-poster');
        window.print();
        setTimeout(() => document.body.classList.remove('printing-poster'), 800);
      });
    }
  }

  function init() {
    render();
    renderPoster();
  }

  return {
    init: init,
    render: render,
    renderPoster: renderPoster,
    commitmentDate: commitmentDate,
    buildIcs: buildIcs,
    reminderFor: reminderFor,
    icsEscape: icsEscape,
    fold: fold,
    walletCardHtml: walletCardHtml
  };
})();
