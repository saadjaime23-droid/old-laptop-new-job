# Contributing

Issues and pull requests are welcome in English or Spanish. The most useful one is short: "I tried this job on this laptop, and this is what happened."

## Fix a requirement

Edit the file in `jobs/`, change the number, the link and the `checked` date. Requirements come from the project's own pages, not from a list of tips.

## Add a job

Copy a file in `jobs/`. The fields:

- `page`: the address (`slug`) and the title of its guide, in English and Spanish. Write the title the way somebody would search for it. An address does not change once it is published.
- `needs`: the published minimum. Memory and disk in GB. Also `arch` (`x64`, `x86`), `cores`, `year`, `sse41`, `uefi`.
- `better`: what makes it pleasant. This one is an opinion, and the page says so.
- `otherwise`: optional. A reduced way it still works, with its own `needs` and `pitch`, and its own `use`, `catch` and `setup` if they change.
- `catch`: what people find out too late. A job without a catch is an advertisement.
- `setup`: how to do it, for somebody who has never done it. `need` is what to have at hand, `official` the project's own guide, and `steps` the steps:
  - A step has `title` and `text`, and may have `cmd` (each one gets its own copy button), `note` and `links`.
  - Steps that many jobs repeat are in `jobs/shared/steps.json`. Use their name instead: `"save"`, `"boot"`, `"debian"`, `"ssh"`, `"lid"`, or `{ "step": "flash", "what": ..., "links": ... }`.
  - `{user}` and `{ip}` in a command become what the person writes in the guide.
  - Say which step erases the drive, and put `"save"` before it. A test checks it.
- `sources`: what each page says, its address and the date you looked.

A job should be something people want done, use software that still gets updates, and be free. You may suggest your own project. Say that it is yours.

Every job needs a sticker in `web/stickers.js`: a 100 x 100 drawing with flat colours, no logos. Give it a place on the lid (`PLACES`) and a colour for its block (`TILES`) that makes it stand out. If drawing is not your thing, send the rest and somebody will help.

## Change the code

```sh
npm test            # everything, including the reader on your own computer
npm run build       # writes site/index.html, the whole page
npm run check:jobs  # opens every link
```

There is nothing to install.

- `web/spec.js` turns text into a laptop. Add the processor it missed, and a line in `test/spec.test.js`.
- `web/models.js` knows the year of each model. Add the one it missed with a page that says when it came out.
- `web/judge.js` compares it with the jobs.
- `web/stickers.js` draws the laptop and its stickers, and `web/bench.js` the spare parts and tools around it.
- `web/strings.js` holds every text. A new language is one more block there.
- `read/` has the scripts for the old laptop. They only read, and a test checks it.
