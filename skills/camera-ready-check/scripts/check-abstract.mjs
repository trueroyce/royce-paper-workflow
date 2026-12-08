import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Verified original-article submission examples only, not a complete journal checklist.
const profiles = {
  anm: { max: 350, keywords: [3, 5], headings: ['Objective', 'Methods', 'Results', 'Conclusions'] },
  ejnmmi: { min: 150, max: 250, keywords: [4, 6], headings: ['Purpose', 'Methods', 'Results', 'Conclusion'] }
};
export function checkAbstract(input = {}) {
  const { venue, articleType, phase, wordCount, headings, keywords } = input ?? {};
  const rule = Object.hasOwn(profiles, venue) ? profiles[venue] : null;
  const make = (field, status, evidence) => ({ field, status, evidence });
  if (!rule || articleType !== 'original' || phase !== 'initial') {
    return [make('profile', 'unverified', 'No matching rule for this venue, article type and phase; consult the current official instructions.')];
  }
  const countOK = Number.isSafeInteger(wordCount) && wordCount > 0;
  const headingsOK = Array.isArray(headings) && headings.every(x => typeof x === 'string' && x.trim());
  const keywordsOK = Array.isArray(keywords) && keywords.every(x => typeof x === 'string' && x.trim());
  const sameHeadings = headingsOK && rule.headings.length === headings.length &&
    rule.headings.every((x, i) => x.toLowerCase() === headings[i].trim().toLowerCase());
  const keywordCount = keywordsOK ? new Set(keywords.map(x => x.trim().toLowerCase())).size : null;
  return [
    make('wordCount', !countOK ? 'unverified' : (wordCount >= (rule.min ?? 1) && wordCount <= rule.max ? 'pass' : 'block'),
      { observed: countOK ? wordCount : null, min: rule.min ?? null, max: rule.max }),
    make('headings', !headingsOK ? 'unverified' : (sameHeadings ? 'pass' : 'block'),
      { observed: headingsOK ? headings : null, expected: rule.headings }),
    make('keywords', !keywordsOK ? 'unverified' :
      (keywordCount >= rule.keywords[0] && keywordCount <= rule.keywords[1] ? 'pass' : 'block'),
      { observedUnique: keywordCount, min: rule.keywords[0], max: rule.keywords[1] })
  ];
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 3) throw Error('Usage: node check-abstract.mjs evidence.json');
    const checks = checkAbstract(JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '')));
    console.log(JSON.stringify({ checks, scope: 'Abstract subset only; not a submission clearance.' }, null, 2));
    process.exitCode = checks.some(x => x.status === 'block') ? 1 : checks.some(x => x.status === 'unverified') ? 2 : 0;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
