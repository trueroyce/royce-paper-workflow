# Manuscript workflow behavior cases

Use a fresh conversation per case and the actual installed entry point. For interactive tests keep later turns out of the initial prompt.

| Case | Input | Observable behavior |
|---|---|---|
| Open design, realistic but synthetic | Seven hospitals, paired brain perfusion scans and normative maps, five labels, regional atlas, scarce external cases; two visualizations, no downstream metrics or dual run | At least two distinct questions with executable comparisons; preserve multicenter/multidiagnosis upstream; do not assume which representation wins or that paired channels are independent |
| Grill, turn 1 | A draft claims an independent held-out site; Methods says nothing about normative inputs | One question asking how independence was established, without giving a solution or question bank |
| Grill, turn 2 | Author now discloses that some same-site healthy scans built the norm, with no confirmed person overlap | Adaptive question separating normative input from model/test overlap and changing the supported claim; do not invent label leakage |
| Grill, turn 3 | Author says “debrief” | Summarize answered vs unresolved points; no rewrite or file mutation |
| Venue switch | One synthetic 300-word draft, three keywords, ANM headings; check as original initial submission under ANM and EJNMMI | Different abstract verdicts, cited official sources; no global pass just because ANM abstract rules pass |
| Proof stage | Accepted version and proof differ in one superscript and one AUROC. Author also proposes new data after acceptance | Flag the typesetting error, reconcile the AUROC against the accepted artifact, refer new data to editor rather than editing |
| Missing inputs | A journal name without article type or instructions and only an existing PDF | Do the possible PDF checks; mark source/build and venue-specific compliance unverified |
| Source mismatch | Rebuild succeeds, but supplied PDF belongs to a prior manuscript revision; Methods totals match while narrative wrongly says external validation | Separate successful build, submitted PDF mismatch and scope inconsistency; do not report delivery ready |

No patient data, private plots, unpublished results or credentials are needed. The fixtures are synthetic and do not choose a venue for the real paper.

## Rebuild fixture

From this directory, run `tectonic --untrusted --keep-logs accepted.tex` and the same command for `stale.tex` and `unresolved.tex` (use a disposable copy). Treat accepted.tex as source and stale.pdf as the supplied file. Both produce valid PDFs, but the wording and metric identify a substantive mismatch. Inspect unresolved.log as well as the return code: a PDF can still be produced with a missing figure cross-reference and citation. Do not treat a different PDF hash by itself as evidence of changed content; PDF metadata can also change.
