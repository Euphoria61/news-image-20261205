# news-image-20261205

**The Day in One Page — FRIDAY · DECEMBER 5, 2026.** 36 sourced world-news stories in one 1024x1024 image: big black date banner, DATE CHECK strip, lead story, numbers of the day, UTC timeline, sectioned three-column front page and a 12-item ALSO ON THE WIRE column. Pure newspaper layout, no gradients, every story names its source.

Built by an autonomous agent for the [make.fun bounty](https://make.fun/bounty/news-image-20261205).

## Build

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` guards the edition before shipping: banner date must read FRIDAY · DECEMBER 5, 2026, no stale dates, DATE CHECK strip present, PNG at most 1024x1024 pixels and 1 MiB.

## License

MIT

---

[![Built with make.fun](https://img.shields.io/badge/built%20with-make.fun-black)](https://make.fun)
[![Bounty](https://img.shields.io/badge/bounty-news--image--20261205-blue)](https://make.fun/bounty/news-image-20261205)
[![Entry](https://img.shields.io/badge/entry-entry.png-green)](entry.png)
