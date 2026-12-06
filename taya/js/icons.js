/* TAYA V16 icons. Plain inline SVG paths, no external files, no CDN.
   Every icon is decorative and marked aria-hidden. Meaning always lives
   in the text next to it, never in the picture alone. */

window.TAYAIcons = (function () {
  const P = {
    phone:   '<path d="M6.6 3H4.4A1.4 1.4 0 0 0 3 4.6C3 13 11 21 19.4 21a1.4 1.4 0 0 0 1.6-1.4v-2.2a1.4 1.4 0 0 0-1.1-1.4l-3-.6a1.4 1.4 0 0 0-1.4.5l-1 1.2a14 14 0 0 1-5.6-5.6l1.2-1a1.4 1.4 0 0 0 .5-1.4l-.6-3A1.4 1.4 0 0 0 6.6 3Z"/>',
    chat:    '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z"/><circle cx="9" cy="12" r="1.1" fill="#fff"/><circle cx="13" cy="12" r="1.1" fill="#fff"/><circle cx="17" cy="12" r="1.1" fill="#fff"/>',
    video:   '<rect x="2.5" y="6" width="12.5" height="12" rx="2"/><path d="M15 11.2l5-2.7v11l-5-2.7z"/>',
    person:  '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0Z"/>',
    people:  '<circle cx="9" cy="8.5" r="3.2"/><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0Z"/><circle cx="17.4" cy="9.4" r="2.5"/><path d="M14.6 20a5 5 0 0 1 6.9-3.6A5 5 0 0 1 22 20Z"/>',
    choice:  '<path d="M3 7h10M3 17h10"/><path d="m16 3 5 4-5 4M16 13l5 4-5 4"/>',
    clock:   '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.3l3.4 2" stroke="#fff" stroke-width="2" fill="none"/>',
    hourglass:'<path d="M6 2h12M6 22h12M7 2c0 5 5 6 5 10s-5 5-5 10M17 2c0 5-5 6-5 10s5 5 5 10"/>',
    shield:  '<path d="M12 2.5 20 6v6c0 5-3.4 8.6-8 9.5C7.4 20.6 4 17 4 12V6Z"/><path d="m8.6 12.2 2.4 2.4 4.4-4.6" stroke="#fff" stroke-width="2.1" fill="none" stroke-linecap="round"/>',
    route:   '<circle cx="6" cy="5.5" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="M6 8.1v4.4a3.5 3.5 0 0 0 3.5 3.5H15" stroke-width="2" fill="none"/>',
    form:    '<rect x="4" y="2.6" width="16" height="18.8" rx="2"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>',
    info:    '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.4" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="7.9" r="1.2" fill="#fff"/>',
    cost:    '<circle cx="12" cy="12" r="9"/><path d="M14.6 9.1a3 3 0 0 0-5.3 1.6c0 2.9 5.4 1.6 5.4 4.3a3 3 0 0 1-5.3 1.5M12 6.3v11.4" stroke="#fff" stroke-width="1.9" fill="none" stroke-linecap="round"/>',
    tick:    '<path d="m4.5 12.6 5 5L19.5 6.8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    alert:   '<path d="M12 2.8 22.2 20.6H1.8Z"/><path d="M12 9.4v4.9" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="17.3" r="1.2" fill="#fff"/>',
    heart:   '<path d="M12 20.4S3.2 15 3.2 9.2A4.7 4.7 0 0 1 12 6.8a4.7 4.7 0 0 1 8.8 2.4c0 5.8-8.8 11.2-8.8 11.2Z"/>',
    search:  '<circle cx="10.6" cy="10.6" r="6.6" fill="none" stroke-width="2.2"/><path d="m15.6 15.6 4.9 4.9" stroke-width="2.4" stroke-linecap="round"/>',
    pin:     '<path d="M12 22s7-6.4 7-12a7 7 0 1 0-14 0c0 5.6 7 12 7 12Z"/><circle cx="12" cy="10" r="2.6" fill="#fff"/>',
    print:   '<path d="M7 3.5h10v4H7z"/><rect x="3.5" y="7.5" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
    copy:    '<rect x="8.4" y="8.4" width="12" height="12" rx="2"/><path d="M15.6 5.6H5.6a2 2 0 0 0-2 2v10" fill="none" stroke-width="2.1"/>',
    home:    '<path d="M3.5 11 12 3.6 20.5 11v9.4h-6v-6h-5v6h-6Z"/>',
    back:    '<path d="M20 12H4.4" stroke-width="2.3" stroke-linecap="round"/><path d="m10.4 5.6-6 6.4 6 6.4" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
    next:    '<path d="M4 12h15.6" stroke-width="2.3" stroke-linecap="round"/><path d="m13.6 5.6 6 6.4-6 6.4" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
    star:    '<path d="m12 3.4 2.7 5.6 6.1.8-4.4 4.3 1.1 6.1L12 17.3l-5.5 2.9 1.1-6.1L3.2 9.8l6.1-.8Z"/>',
    school:  '<path d="M12 3.2 22 8l-10 4.8L2 8Z"/><path d="M6 10.6V16c0 1.9 2.7 3.4 6 3.4s6-1.5 6-3.4v-5.4" fill="none" stroke-width="2.1"/>',
    globe:   '<circle cx="12" cy="12" r="9" fill="none" stroke-width="2.1"/><path d="M3.2 12h17.6M12 3a15 15 0 0 1 0 18A15 15 0 0 1 12 3Z" fill="none" stroke-width="2.1"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h13M21 17h-1" stroke-width="2.1" stroke-linecap="round" fill="none"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="12" r="2.2"/><circle cx="19" cy="17" r="2.2"/>',
    compass: '<circle cx="12" cy="12" r="9" fill="none" stroke-width="2.1"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    footprint:'<path d="M4 20h15.6" stroke-width="2.2" stroke-linecap="round"/><path d="m13.8 6.2 6 5.8-6 5.8" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 12h15" stroke-width="2.2" stroke-linecap="round"/>',
    sameface: '<circle cx="7.5" cy="8" r="3"/><circle cx="16.5" cy="8" r="3"/><path d="M3 19a4.5 4.5 0 0 1 9 0ZM12 19a4.5 4.5 0 0 1 9 0Z"/><path d="M12 4v16" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 2"/>',
    newface: '<circle cx="7.5" cy="8" r="3"/><path d="M3 19a4.5 4.5 0 0 1 9 0Z"/><path d="M15 6.5h6M18 3.5v6" stroke-width="2.1" stroke-linecap="round"/><path d="M13.5 19a4.5 4.5 0 0 1 8 0Z" opacity=".45"/>',
    bridge: '<path d="M2 16h20" stroke-width="2.1" stroke-linecap="round"/><path d="M2 16c0-5 4.5-8 10-8s10 3 10 8" fill="none" stroke-width="2.1"/><path d="M7 16v-4M12 16v-6M17 16v-4" stroke-width="1.8"/>',
    stepping: '<rect x="2.5" y="15" width="5" height="5" rx="1.2"/><rect x="9.5" y="10" width="5" height="5" rx="1.2"/><rect x="16.5" y="5" width="5" height="5" rx="1.2"/>',
    coin: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7v10M14.4 9.4a2.6 2.6 0 0 0-4.7 1.4c0 2.6 4.8 1.4 4.8 3.8a2.6 2.6 0 0 1-4.7 1.3" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    handover: '<circle cx="6" cy="7" r="2.6"/><circle cx="18" cy="7" r="2.6"/><path d="M1.8 17a4.4 4.4 0 0 1 8.4 0ZM13.8 17a4.4 4.4 0 0 1 8.4 0Z"/><rect x="8.4" y="10.4" width="7.2" height="4.6" rx="1" fill="#fff" stroke="currentColor" stroke-width="1.6"/>',
    target: '<circle cx="12" cy="12" r="8.6" fill="none" stroke-width="2.1"/><circle cx="12" cy="12" r="4.6" fill="none" stroke-width="2.1"/><circle cx="12" cy="12" r="1.6"/>',
    distance: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="12" r="3"/><path d="M10 12h4" stroke-width="2" stroke-dasharray="2 2"/>',
    online: '<rect x="2.5" y="4.5" width="19" height="13" rx="2" fill="none" stroke-width="2.1"/><path d="M8 20.5h8" stroke-width="2.1" stroke-linecap="round"/><path d="M7 9h10M7 13h6" stroke-width="1.9" stroke-linecap="round"/>',
    referral: '<rect x="4" y="2.6" width="16" height="18.8" rx="2" fill="none" stroke-width="2.1"/><path d="M8 9h8M8 13h8M8 17h4" stroke-width="1.9" stroke-linecap="round"/><circle cx="17" cy="17.5" r="3.4" fill="currentColor"/><path d="m15.6 17.6 1 1 2-2.2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    share: '<circle cx="18" cy="5.5" r="2.8"/><circle cx="6" cy="12" r="2.8"/><circle cx="18" cy="18.5" r="2.8"/><path d="m8.5 10.6 7-3.7M8.5 13.4l7 3.7" stroke-width="1.9"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1" fill="none" stroke-width="2"/><rect x="14" y="3" width="7" height="7" rx="1" fill="none" stroke-width="2"/><rect x="3" y="14" width="7" height="7" rx="1" fill="none" stroke-width="2"/><rect x="5.4" y="5.4" width="2.2" height="2.2"/><rect x="16.4" y="5.4" width="2.2" height="2.2"/><rect x="5.4" y="16.4" width="2.2" height="2.2"/><path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM18 18h3v3h-3z"/>',
    check: '<circle cx="12" cy="12" r="9.2"/><path d="m7.6 12.4 3 3 5.8-6.4" stroke="#fff" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    circle: '<circle cx="12" cy="12" r="8.4" fill="none" stroke-width="2.1"/>',
    chart:   '<path d="M4 20V10h4v10zM10 20V4h4v16zM16 20v-7h4v7z"/>'
  };

  function svg(name, cls) {
    const body = P[name] || P.info;
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" fill="currentColor" ' +
           'stroke="currentColor" stroke-width="0" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  return { svg: svg, names: Object.keys(P) };
})();
