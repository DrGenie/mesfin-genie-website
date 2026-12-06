# Service directory sources

Every contact detail in `js/data.services.js`, with the source it was checked against
on **25 August 2026**. Re-verify at least every six months and update `VERIFIED_ON`.

## Always open

| Service | Number | Source |
|---|---|---|
| Triple Zero | 000 | https://www.triplezero.gov.au/ |
| Kids Helpline, ages 5 to 25, 24/7 | 1800 55 1800 | https://kidshelpline.com.au/about/faqs/ |
| Lifeline, 24/7, also text 0477 13 11 14 | 13 11 14 | https://www.lifeline.org.au/ |
| 13YARN, 24/7 | 13 92 76 | https://www.13yarn.org.au/ |

## Specific situations

| Service | Number | Source |
|---|---|---|
| QLife, LGBTIQ+ peer support | 1800 184 527 | https://www.health.gov.au/topics/young-peoples-health/contacts |
| 1800RESPECT | 1800 737 732 | https://www.1800respect.org.au/ |
| Butterfly National Helpline | 1800 33 4673 | https://butterfly.org.au/ |
| healthdirect | 1800 022 222 | https://www.healthdirect.gov.au/how-healthdirect-can-help-you |

## State and territory lines

Checked against healthdirect and Medicare Mental Health, both Australian Government.

| Jurisdiction | Line | Number |
|---|---|---|
| NSW | Mental Health Line | 1800 011 511 |
| VIC | SuicideLine Victoria | 1300 651 251 |
| QLD | 1300 MH CALL | 1300 642 255 |
| SA | Mental Health Triage Service | 13 14 65 |
| WA | Mental Health Emergency Response Line | 1300 555 788 metro, 1800 676 822 Peel |
| TAS | Access Mental Health | 1800 332 388 |
| NT | Mental Health Line | 1800 682 288 |
| ACT | Access Mental Health | 1800 629 354 |

Sources:
- https://about.healthdirect.gov.au/need-help-now
- https://www.healthdirect.gov.au/mental-health-crisis-support
- https://www.medicarementalhealth.gov.au/crisis-links
- https://www.health.nsw.gov.au/mentalhealth/Pages/mental-health-line.aspx

**Victoria note.** Victoria no longer operates a single statewide mental health line.
The directory says so plainly rather than implying one exists, and points to a line that
does answer plus the always-open national options.

## Routes

| Route | Key facts | Source |
|---|---|---|
| Kids Helpline | Free, 24/7, ages 5 to 25, phone and web chat | https://kidshelpline.com.au/get-help/webchat-counselling/ |
| eheadspace | Free, ages 12 to 25, 1800 650 890, online and phone | https://headspace.org.au/online-and-phone-support/connect-with-us/ |
| headspace centre | Ages 12 to 25, free or low cost, varies by centre | https://headspace.org.au/headspace-centres/ |
| BRAVE Self-Help | Free, teen program ages 12 to 17, parent version too | https://brave4you.psy.uq.edu.au/ |
| School wellbeing team | Free, varies by school and state | https://www.studentwellbeinghub.edu.au/ |
| GP | Mental health treatment plan route to Medicare support | https://www.healthdirect.gov.au/talking-to-your-doctor-gp-about-mental-health |
| Medicare Mental Health | Free, 1800 595 212, weekdays business hours, not a crisis line | https://www.medicarementalhealth.gov.au/ |
| ReachOut | Free website. Peer chat is 16 to 25, so not available to a 12 to 15 year old | https://au.reachout.com/ |

Two accuracy points the interface states rather than hides:

- **ReachOut peer chat is 16 to 25.** The card says so, because a 13 year old who
  clicks through expecting chat and cannot use it has been misled by the tool.
- **Medicare Mental Health is weekdays and is not a crisis service.** The card says so
  and points to Kids Helpline for out of hours.

## Live Lookup targets

Only one query parameter is used anywhere, and it was observed in a live URL:

- `medicarementalhealth.gov.au/search?search=<terms>`

Every other target is a plain link plus an instruction, because guessing a parameter
a site does not accept produces a broken page for someone already having a hard day.
`tests/test.js` fails if any other parameter name appears.

Other targets:
- https://headspace.org.au/headspace-centres/
- https://www.healthdirect.gov.au/australian-health-services
- https://www.healthdirect.gov.au/australian-health-services/guided-search/general-practice
- https://www.medicarementalhealth.gov.au/medicare-mental-health-centres
