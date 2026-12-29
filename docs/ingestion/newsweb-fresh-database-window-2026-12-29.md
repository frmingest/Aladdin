# Newsweb reports missing after the fresh database (2026-12-29)

Status: written, in a PR for issue #603. Not deployed.

## What Faiz saw

The records house said "No report on the table yet" for Vår Energi and other holdings.

## Cause (checked on the live site and against Newsweb, 2026-12-29)

- The automatic report fetch looked back 60 days. The live database was set up on 27 December 2026.
- Vår Energi's third-quarter report came out on 21 October, 69 days before. It was outside the window, so it was never fetched.
- Salmon Evolution's newest report (18 August) was outside it too. Orkla's (6 November) was inside, and is the one report that was stored.
- File storage works: Orkla's PDF opens from the live site. The job itself ran every 6 hours without errors.

A second fault showed up. Orkla posts the same PDF under a Norwegian and an English message. Only the last message id was
remembered, so the two took turns being downloaded again on every pass and counted as "1 new report".

## What changed

| Piece | Where |
|---|---|
| Automatic fetch looks back 400 days, not 60 (`NEWSWEB_REPORT_FETCH_LOOKBACK_DAYS`) | `config/settings.py` |
| A document remembers every message that delivered the same file (`same_file_message_ids`) | `newsweb_annual_report.py` |
| A file already on file is no longer counted as a new report in the job summary | `newsweb_report_fetch.py` |

Reports already on file are still skipped by message id. Older years are still the job of the *Fetch all reports* button.
A report you delete comes back on the next pass if it is less than 400 days old (before: 60 days).

## Trial run against the real Newsweb (throw-away local database, not Railway)

| Holding | 60 days | 400 days | Second pass |
|---|---|---|---|
| VAR.OL | 0 reports | 5 (annual 2025, Q4 2025 to Q3 2026) | 0 new |
| ORK.OL | not run | 5 (annual 2025, Q4 2025 to Q3 2026) | 0 new |
| SALME.OL | not run | 4 (annual 2025, Q4 2025 to Q2 2026) | 0 new |

Annual reports gave tagged figures (52, 46 and 44). Quarterly PDFs are text evidence only (Rule 1). Highest memory use was
about 400 MB, for Orkla's annual report.
