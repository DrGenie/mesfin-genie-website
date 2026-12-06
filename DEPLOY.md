# Deploy

Unzip and drag the folder's contents onto
github.com/DrGenie/DrGenie.github.io/upload/main. Nothing to delete; every
existing file is replaced and three tool folders are added (taya,
connected-futures, lonelyless).

## Adding a paper from now on

Edit assets/publications.json on GitHub (copy an existing entry, change the
fields, commit). The papers page and the homepage count rebuild themselves on
the next deploy.

## Where the tools live

Served from this repository: eMANDEVAL Future, STEPS, TAYA, Connected Futures
Choices, LonelyLess Australia.

Served from their own repositories, so updating those repos updates the site:
Dementia Support Choices (/dementia-support-choices/) and the SOIL CRC
Benefit-Cost Analysis Tool (/farming-bca-tool-v19/). When you release a new
BCA version, change the v19 in tools/index.qmd and index.qmd.

Not listed: the TAYA-STEPS service planning tool. Its repository needs a build
step and I could not confirm a live address.
