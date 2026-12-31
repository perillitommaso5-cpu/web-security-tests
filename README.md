# Web security tests

Security tests with Playwright and TypeScript for OWASP Juice Shop 20.5.0, a shop
with flaws made on purpose for learning.

Use them only on your own local copy. The tests stop if the address is not on this computer.

## What is inside

- `kit/`: parts you can reuse with another app (a `User`, the local-only guard)
- `juice-shop/`: the adapter that talks to Juice Shop
- `tests/`: the tests

16 security tests in four groups, plus 4 controls:

| Group | Tests |
|------|------|
| Access to data | A1 basket of another, A2 order without login, A3 review of another, A4 change a product |
| Login and session | B1 password without the current one, B2 old session, B3 no rate limit, B4 broken token |
| Data in fields | C1 SQL in the email, C2 code in search, C3 self-made admin, C4 negative quantity |
| Too much data | D1 password in the token, D2 user list, D3 internal folder, D4 error details |
| Controls | K1-K4 the shop really works |

## Known issues as expected failures

Juice Shop has these flaws on purpose, so each security test describes the **safe**
behaviour and is marked with `test.fail()`. While the flaw is there the test is green;
the day the app is fixed the test turns red, so the change is noticed. B4 is a real
protection in Juice Shop, so it passes normally.

## Run

Start Juice Shop on `http://localhost:3000`, then:

```
npm install
npm test
```

Use another local address with `SHOP_URL`, for example `SHOP_URL=http://localhost:3001 npm test`.

## In GitHub Actions

On every push the workflow `.github/workflows/security.yml`:

1. starts Juice Shop 20.5.0 from its Docker image,
2. runs these Playwright tests against it,
3. runs a **ZAP baseline scan**, which looks at the pages without attacking, and saves a report.

The two then make a pair: the tests check precise rules of this shop, ZAP looks for generic
problems. The baseline scan does not fail the build; it leaves a report to read.

This project was developed with the help of AI.
