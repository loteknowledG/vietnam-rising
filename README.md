# Vietnam Rising

Design-first interactive job board for Ho Chi Minh City, Hanoi and Da Nang. Each city uses a CSS-built skyscraper, tactile job cards and a distinct visual identity.

Live application: https://loteknowledg.github.io/vietnam-rising/#/hcmc

## Development

```sh
pnpm install --frozen-lockfile
pnpm update-jobs
pnpm dev
```

`pnpm update-jobs` retrieves published technology and game-development listings from selected employer career sites via the public SmartRecruiters Posting API. The script filters by actual Vietnam city, verifies active public posting details, preserves the employer's release timestamp and links to the original listing. The board is a curated selection, not a comprehensive search of every employer.

The generated `public/data/job-board.json` contains the data and its retrieval timestamp. The application loads this static snapshot using the configured Vite base path, including on GitHub Pages. It marks snapshots older than 48 hours as archived. A failed refresh does not overwrite the last good snapshot. It never inserts sample jobs or invents posting dates.

## Verification and publishing

```sh
node --test scripts/update-jobs.test.js
pnpm build
```

The GitHub Pages workflow refreshes the data and builds the static application on pushes to main, once daily at 06:00 UTC, and on manual dispatch. If retrieval fails, the committed dated snapshot is used. GitHub Pages must use GitHub Actions as the publishing source.

Earlier RSS and scraper assets remain in the repository as historical development references. The active workflow does not require LinkedIn credentials, browser automation or a paid RSS service.

Data source: https://developers.smartrecruiters.com/docs/posting-api
