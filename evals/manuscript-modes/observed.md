# NARI validation notes (2026-12-08)

- Node test suite: 27 tests passed (22 existing and 5 new). The new tests exercise the ANM and EJNMMI abstract limits, heading and keyword differences, unknown evidence, and refusal to reuse an original-article initial profile for a different phase or venue.
- Claude Code interactive replay: first version gave a compound follow-up and suggested an answer path. After tightening the skill, a fresh session asked one question, adapted to the disclosed Site B calibration, kept overlap unknown rather than labelling it leakage, and then debriefed without pretending the second question had been answered.
- Codex CLI: invoked the isolated project copy of `paper-ideas` on synthetic paired imaging, and returned distinct representation, external-site, and complementary-input options. It retained the six-site total and separated completed pretraining from missing downstream metrics and unrun dual-channel work. These are behavioral observations from one fixture, not reliability guarantees.
- Claude Code proof scenario: differentiated a lost superscript, an AUROC discrepancy against the accepted text, and a proposed new analysis requiring editorial handling. With no actual source or PDF, it reported the remaining checks as unverified instead of giving the submission a pass.

All material is synthetic. No submission portal, live manuscript, data files, or personal identifiers were used.

- Codex CLI venue switch: the same synthetic 300-word, three-keyword abstract passed the three ANM checks; EJNMMI failed the length, headings and keyword checks. Without the manuscript or PDF, neither was cleared for submission.
- NARI Tectonic and Poppler: all three synthetic TeX cases returned exit 0. The rendered current PDF said internal AD/DLB and 0.76; the wrong PDF said external validation and 0.86. The third PDF rendered question marks and its log separately recorded both an undefined reference and an undefined citation. The outputs were inspected visually; no real manuscript was compiled.
