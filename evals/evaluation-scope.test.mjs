import test from 'node:test';
import assert from 'node:assert/strict';
import { checkChanges } from '../skills/paper-evidence/scripts/check-result-change.mjs';

const result = (protocol, id = 'internal_bacc') => ({
  id, protocol, metric: 'bACC', cohort: 'synthetic-fixed-test',
  comparison: 'method A', unit: 'fraction', value: 0.75,
});
const avg = 'three-development-splits/fixed-test/mean-of-individual-metrics';
const ensemble = 'three-development-splits/fixed-test/metric-of-merged-predictions';
const snapshot = (run, ...results) => ({ run, results });
const use = (id = 'internal_bacc') => ({ id, location: 'Results p2', observed: 0.75, displayDecimals: 2 });

test('same-looking value must be reviewed when the estimator changes', () => {
  const audit = checkChanges(snapshot('old', result(avg)), snapshot('new', result(ensemble)), [use()]);
  assert.equal(audit.checks[0].status, 'scope-changed');
  assert.deepEqual(audit.checks[0].differences, ['protocol']);
  assert.deepEqual(audit.needsReview, ['Results p2']);
});

test('separately registered model means and ensembles can coexist', () => {
  const rows = [result(avg, 'bacc_mean'), result(ensemble, 'bacc_ensemble')];
  const audit = checkChanges(snapshot('old', ...rows), snapshot('new', ...rows), [
    use('bacc_mean'), { ...use('bacc_ensemble'), location: 'Results p3' },
  ]);
  assert.deepEqual(audit.checks.map(x => x.status), ['unchanged', 'unchanged']);
  assert.deepEqual(audit.needsReview, []);
});

test('a fixed holdout cannot silently become rotating test folds', () => {
  const audit = checkChanges(snapshot('old', result(avg)),
    snapshot('new', result(avg.replace('fixed-test', 'rotating-test'))), [use()]);
  assert.equal(audit.checks[0].status, 'scope-changed');
});
