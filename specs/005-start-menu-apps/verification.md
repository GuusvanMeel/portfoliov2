# Verification: Apps in the Start Menu

## Local results

Baseline before the first code change (2026-12-24, commit 24c0abc):

- Vitest: 21 files / 151 tests pass.
- Cypress against a fresh `build:test`: 47/47 pass (admin 9, authorization 5, contact 2, desktop 15,
  window dragging 16).

## Sabotage log

## Lighthouse baseline vs result

Baseline: CI run 51472445019 (PR #65), the result of spec 004; same app code.

| URL    | Performance | Accessibility | Best practices | SEO |
| ------ | ----------: | ------------: | -------------: | --: |
| home   |          98 |           100 |            100 | 100 |
| /login |         100 |           100 |            100 |  66 |
| /admin |         100 |            96 |            100 |  69 |

## Manual quickstart scenarios

## Daily call
