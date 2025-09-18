# AppRabbit QA Tests (TypeScript + Playwright)

Two focused test suites for AppRabbit:

- API auth: prelogin → login → refresh → me + strict negatives
- UI auth: email → password → log in → logout (network-verified)

## Run locally

```bash
npm i
npx playwright install
cp .env.example .env   # fill your creds
npm test               # or: npm run test:api / npm run test:ui
```
