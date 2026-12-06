/* TAYA V16 Live Lookup.

   The design decision behind this file:

   TAYA deliberately does not keep a copy of waiting times, opening hours or
   whether a service is taking new people. Any copy of that would be wrong
   within days, and a young person acting on a stale number is worse off than
   one who was told to check.

   So instead of pretending to hold a live database, TAYA builds the exact
   search you need on the official Australian finder, fills in what it can from
   your postcode and your answers, and hands you straight to the source. What
   you see is whatever the government site says right now.

   If links are blocked, which happens on a lot of school networks, TAYA gives
   you the search words and the address to type in yourself. */

window.TAYALookup = (function () {
  'use strict';

  const S = window.TAYAServices;
  const M = window.TAYAModel;

  /* Turn a person's answers into search words that make sense on a
     government service finder. */
  function searchTerms(answers, stateCode) {
    const words = ['youth anxiety support'];
    if (answers) {
      if (answers.mode === 'Chat or messaging') words.push('online');
      if (answers.mode === 'Video call') words.push('telehealth');
      if (answers.mode === 'Face to face') words.push('in person');
      if (answers.cost === 'Free') words.push('free');
      if (answers.provider === 'A psychologist or mental health clinician') words.push('psychologist');
      if (answers.provider === 'Something I do myself online') words.push('self help program');
    }
    if (stateCode) words.push(stateCode);
    return words.join(' ');
  }

  /* Build the actual URL. Only query parameters that are known to exist on the
     target site are used. Everything else is a plain link plus an instruction,
     because inventing a parameter that a site does not accept just produces a
     broken page. */
  function buildUrl(lookup, ctx) {
    if (lookup.queryParam) {
      const terms = searchTerms(ctx.answers, ctx.stateCode);
      return lookup.base + '?' + lookup.queryParam + '=' + encodeURIComponent(terms);
    }
    return lookup.base;
  }

  function typedInstruction(lookup, ctx) {
    if (lookup.needsPostcode && ctx.postcode) {
      return 'Type ' + ctx.postcode + ' into the search box on that page.';
    }
    if (lookup.needsPostcode) {
      return 'Add your postcode above and TAYA will tell you what to type.';
    }
    return lookup.searchHint;
  }

  /* All the searches worth offering, in a sensible order for this person. */
  function build(ctx) {
    return S.lookups.map(l => ({
      id: l.id,
      label: l.label,
      owner: l.owner,
      what: l.what,
      url: buildUrl(l, ctx),
      instruction: typedInstruction(l, ctx),
      needsPostcode: l.needsPostcode
    }));
  }

  /* The plain text version, for copying onto a phone or handing to a parent. */
  function asText(ctx) {
    const items = build(ctx);
    const lines = ['Searches to run on official Australian sites', ''];
    if (ctx.postcode) lines.push('Postcode: ' + ctx.postcode + (ctx.stateCode ? ' (' + S.stateNames[ctx.stateCode] + ')' : ''));
    lines.push('Search words: ' + searchTerms(ctx.answers, ctx.stateCode), '');
    items.forEach((it, i) => {
      lines.push((i + 1) + '. ' + it.label + ' - ' + it.owner);
      lines.push('   ' + it.url);
      lines.push('   ' + it.instruction);
      lines.push('');
    });
    lines.push('TAYA does not store waiting times or opening hours. The sites above are the current source.');
    return lines.join('\n');
  }

  return { build: build, asText: asText, searchTerms: searchTerms };
})();
