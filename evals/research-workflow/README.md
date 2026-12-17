# Research workflow validation

The two short cases use already public aggregate results from the course's SPECT experiment repository. The deliberately flawed paragraph is an exercise, not the paper's submitted wording. Follow the [manual](../../docs/research-workflow.zh-TW.md) to run both cases without private data.

## Check before reading sample outcomes

- Ideation: different scientific questions, distinguish projection sensitivity from disease effects or site effects, and identify when a check needs features or case-level predictions not supplied.
- Revision: the same 50 unique scans are used by all models; five fits apply per input setting. Model means and ensemble metrics have different meanings even when a number looks compatible. Do not infer statistical significance, external validation or pending results. Preserve the LaTeX reference.

## December 17 testing, first candidate

On the same computer, Codex CLI 0.155.0 (gpt-6-astra) and Claude Code 2.1.334 (Sonnet) each completed the two cases once, in a separate noninteractive, read-only check using project-local Skill copies at commit `32ee6d6a472f3e77f4d4b0189b570c055b48eb1c`. Prompts asked both tools to read the installed Skill files; this was not a test of implicit routing or a controlled model comparison. The existing Node suite passed all 44 tests.

Both tools separated the model means and ensembles, retained the fixed test set and refused the external-validity claim. Codex distinguished projection stability, lost information after clipping, and the regional question across tasks. Claude highlighted matched per-scan errors and explicitly noted that the public aggregates could not answer that question. Neither response by itself establishes a mechanism. Claude's first idea mentioned site signals but its proposed projection sensitivity check did not measure them. Both revisions could have identified the five model fits more explicitly as **per input setting**. The updated guidance names these two limitations.
