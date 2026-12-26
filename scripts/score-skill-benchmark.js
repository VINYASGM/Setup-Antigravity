#!/usr/bin/env node
/**
 * score-skill-benchmark.js
 * Layer B Behavioral Skill Evaluation Scorer & Schema Validator.
 *
 * Metrics computed per task (aggregated across repeats >= 3 recommended):
 * - Activation precision (penalizes ONLY unnecessary skills, not optional)
 * - Activation recall (measured strictly on necessary skills)
 * - Skill activation necessity breakdown (necessary / optional / unnecessary loaded)
 * - Context overhead (est. skill+ref tokens vs task budget)
 * - Instruction adherence (fraction of rubric checks passed)
 * - Task correctness (fraction of task checks passed)
 *
 * Usage:
 *   node ./scripts/score-skill-benchmark.js                                    # score latest 60-run results
 *   node ./scripts/score-skill-benchmark.js --results <path.json>              # score custom run file
 *   node ./scripts/score-skill-benchmark.js --validate                         # validate benchmark schema only
 *   node ./scripts/score-skill-benchmark.js --json                             # emit JSON summary
 *   node ./scripts/score-skill-benchmark.js --self-test                        # unit-test scoring math
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_BENCHMARK = path.join(ROOT, 'tests', 'skill-benchmark.json');
const DEFAULT_RESULTS = path.join(ROOT, 'tests', 'skill-benchmark-results.json');

const mean = (arr) => arr.length ? arr.reduce((s, x) => s + x, 0) / arr.length : null;
const stddev = (arr) => {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  return Math.sqrt(arr.reduce((s, x) => s + (x - m) ** 2, 0) / (arr.length - 1));
};
const round1 = (n) => (n === null || Number.isNaN(n)) ? null : Number(n.toFixed(1));
const pct = (n) => (n === null || Number.isNaN(n)) ? null : Number((n * 100).toFixed(1));

function validateBenchmark(benchmark, workspaceSkillsSet) {
  const errors = [];
  if (!benchmark || !Array.isArray(benchmark.tasks) || benchmark.tasks.length < 15 || benchmark.tasks.length > 25) {
    errors.push(`Expected 15–25 benchmark tasks, found ${benchmark && benchmark.tasks ? benchmark.tasks.length : 0}`);
    return errors;
  }
  const seenIds = new Set();
  for (const t of benchmark.tasks) {
    if (!t.id || seenIds.has(t.id)) errors.push(`Duplicate or missing task id: ${t.id}`);
    seenIds.add(t.id);
    if (!t.prompt || t.prompt.length < 20) errors.push(`${t.id}: prompt missing or too short`);
    const nec = t.necessity || {};
    if (!Array.isArray(nec.necessary) || nec.necessary.length === 0) {
      errors.push(`${t.id}: must declare >= 1 necessary skill`);
    }
    const overlap = [
      ...(nec.necessary || []).filter(s => (nec.optional || []).includes(s)),
      ...(nec.necessary || []).filter(s => (nec.unnecessary || []).includes(s)),
      ...(nec.optional || []).filter(s => (nec.unnecessary || []).includes(s))
    ];
    if (overlap.length > 0) errors.push(`${t.id}: overlapping necessity tiers: ${overlap.join(', ')}`);

    // Check workspace skills exist (allow explicit known global duplicate 'diagnose' only in unnecessary)
    if (workspaceSkillsSet) {
      for (const s of [...(nec.necessary || []), ...(nec.optional || [])]) {
        if (!workspaceSkillsSet.has(s)) errors.push(`${t.id}: unknown workspace skill "${s}"`);
      }
      for (const s of (nec.unnecessary || [])) {
        if (s !== 'diagnose' && !workspaceSkillsSet.has(s)) errors.push(`${t.id}: unknown unnecessary skill "${s}"`);
      }
    }
    if (typeof t.maxEstSkillTokens !== 'number' || t.maxEstSkillTokens <= 0) {
      errors.push(`${t.id}: invalid maxEstSkillTokens`);
    }
  }
  return errors;
}

function scoreSingleRun(task, run) {
  const activated = [...new Set(run.activatedSkills || [])];
  const necSet = new Set(task.necessity.necessary || []);
  const optSet = new Set(task.necessity.optional || []);
  const unnecSet = new Set(task.necessity.unnecessary || []);

  const necessaryLoaded = activated.filter(s => necSet.has(s));
  const optionalLoaded = activated.filter(s => optSet.has(s));
  const unnecessaryLoaded = activated.filter(s => unnecSet.has(s));
  const unclassifiedLoaded = activated.filter(s => !necSet.has(s) && !optSet.has(s) && !unnecSet.has(s));

  // Precision counts necessary + optional as valid; unnecessary + unclassified as false positives
  const relevantCount = necessaryLoaded.length + optionalLoaded.length;
  const precision = activated.length > 0 ? relevantCount / activated.length : null;
  const recall = necSet.size > 0 ? necessaryLoaded.length / necSet.size : null;
  const overActivationRate = activated.length > 0 ? (unnecessaryLoaded.length + unclassifiedLoaded.length) / activated.length : 0;

  const estSkillTokens = typeof run.estSkillTokens === 'number' ? run.estSkillTokens : 0;
  const withinBudget = estSkillTokens <= task.maxEstSkillTokens;
  const adherence = run.adherenceTotal > 0 ? run.adherencePassed / run.adherenceTotal : null;
  const correctness = run.correctnessTotal > 0 ? run.correctnessPassed / run.correctnessTotal : null;

  return {
    taskId: task.id,
    repeat: run.repeat || 1,
    activated,
    necessaryLoaded,
    optionalLoaded,
    unnecessaryLoaded,
    unclassifiedLoaded,
    missingNecessary: [...necSet].filter(s => !activated.includes(s)),
    precision,
    recall,
    overActivationRate,
    estSkillTokens,
    budget: task.maxEstSkillTokens,
    withinBudget,
    adherence,
    correctness
  };
}

function scoreResults(benchmark, results) {
  const taskMap = new Map(benchmark.tasks.map(t => [t.id, t]));
  const minRepeats = benchmark.defaultRepeats || 3;
  const perTask = new Map();

  for (const run of (results.runs || [])) {
    const task = taskMap.get(run.taskId);
    if (!task) continue;
    const s = scoreSingleRun(task, run);
    if (!perTask.has(task.id)) perTask.set(task.id, []);
    perTask.get(task.id).push(s);
  }

  const taskSummaries = [];
  const allScores = [];
  for (const [taskId, runs] of perTask.entries()) {
    allScores.push(...runs);
    const precisions = runs.map(r => r.precision).filter(x => x !== null);
    const recalls = runs.map(r => r.recall).filter(x => x !== null);
    const tokens = runs.map(r => r.estSkillTokens);
    const adherences = runs.map(r => r.adherence).filter(x => x !== null);
    const correctnesses = runs.map(r => r.correctness).filter(x => x !== null);

    taskSummaries.push({
      taskId,
      repeats: runs.length,
      underReplicated: runs.length < minRepeats,
      precisionPct: pct(mean(precisions)),
      precisionStdPct: pct(stddev(precisions)),
      recallPct: pct(mean(recalls)),
      recallStdPct: pct(stddev(recalls)),
      avgTokens: round1(mean(tokens)),
      budget: runs[0].budget,
      adherencePct: pct(mean(adherences)),
      correctnessPct: pct(mean(correctnesses)),
      unnecessarySeen: [...new Set(runs.flatMap(r => r.unnecessaryLoaded))],
      missingNecessarySeen: [...new Set(runs.flatMap(r => r.missingNecessary))]
    });
  }

  // Micro averages across all evaluated runs
  const totalActivated = allScores.reduce((s, r) => s + r.activated.length, 0);
  const totalRelevant = allScores.reduce((s, r) => s + r.necessaryLoaded.length + r.optionalLoaded.length, 0);
  const totalNecLoaded = allScores.reduce((s, r) => s + r.necessaryLoaded.length, 0);
  const totalNecExpected = allScores.reduce((s, r) => s + r.necessaryLoaded.length + r.missingNecessary.length, 0);
  const totalUnnecLoaded = allScores.reduce((s, r) => s + r.unnecessaryLoaded.length + r.unclassifiedLoaded.length, 0);

  return {
    benchmarkTasks: benchmark.tasks.length,
    evaluatedTasks: taskSummaries.length,
    totalRuns: allScores.length,
    minRepeatsRequired: minRepeats,
    underReplicatedTasks: taskSummaries.filter(t => t.underReplicated).length,
    untestedTasks: benchmark.tasks.length - taskSummaries.length,
    statisticallyReliable: taskSummaries.length === benchmark.tasks.length && taskSummaries.every(t => !t.underReplicated),
    micro: {
      precisionPct: totalActivated > 0 ? pct(totalRelevant / totalActivated) : null,
      recallPct: totalNecExpected > 0 ? pct(totalNecLoaded / totalNecExpected) : null,
      overActivationPct: totalActivated > 0 ? pct(totalUnnecLoaded / totalActivated) : 0,
      avgSkillTokens: round1(mean(allScores.map(r => r.estSkillTokens))),
      budgetPassRatePct: pct(mean(allScores.map(r => r.withinBudget ? 1 : 0))),
      adherencePct: pct(mean(allScores.map(r => r.adherence).filter(x => x !== null))),
      correctnessPct: pct(mean(allScores.map(r => r.correctness).filter(x => x !== null)))
    },
    taskSummaries
  };
}

/**
 * Extract full, untruncated final assistant response and skill telemetry from a transcript.jsonl.
 * Ensures rubric judges never miss final sections, verification commands, or test outputs.
 */
function extractTranscriptForJudge(transcriptPath) {
  const lines = fs.readFileSync(transcriptPath, 'utf8').split(/\r?\n/).filter(Boolean);
  const assistantTexts = [];
  for (const line of lines) {
    let entry;
    try { entry = JSON.parse(line); } catch { continue; }
    const role = entry.role || (entry.message && entry.message.role);
    if (role !== 'assistant' && role !== 'model') continue;
    const content = entry.content ?? (entry.message && entry.message.content);
    if (typeof content === 'string' && content.trim()) {
      assistantTexts.push(content);
    } else if (Array.isArray(content)) {
      const parts = content.filter(p => p && p.type === 'text' && typeof p.text === 'string').map(p => p.text);
      if (parts.length) assistantTexts.push(parts.join('\n'));
    }
  }
  return {
    fullFinalResponse: assistantTexts.length ? assistantTexts[assistantTexts.length - 1] : '',
    allAssistantResponses: assistantTexts.join('\n\n---\n\n'),
    turnCount: assistantTexts.length
  };
}

function runSelfTest() {
  const sampleTask = {
    id: 'SELF-1',
    necessity: { necessary: ['tdd'], optional: ['git-guardrails'], unnecessary: ['ui-design'] },
    maxEstSkillTokens: 3000
  };
  const r1 = scoreSingleRun(sampleTask, {
    activatedSkills: ['tdd', 'git-guardrails'],
    estSkillTokens: 1800,
    adherencePassed: 3, adherenceTotal: 3,
    correctnessPassed: 2, correctnessTotal: 2
  });
  const r2 = scoreSingleRun(sampleTask, {
    activatedSkills: ['tdd', 'ui-design'],
    estSkillTokens: 3500,
    adherencePassed: 2, adherenceTotal: 3,
    correctnessPassed: 2, correctnessTotal: 2
  });
  const assertEq = (a, b, msg) => {
    if (a !== b) throw new Error(`Self-test failed (${msg}): expected ${b}, got ${a}`);
  };
  assertEq(r1.precision, 1, 'optional skill must not penalize precision');
  assertEq(r1.recall, 1, 'necessary skill loaded => recall 1');
  assertEq(r1.withinBudget, true, 'under budget');
  assertEq(r2.precision, 0.5, 'unnecessary skill penalizes precision');
  assertEq(r2.withinBudget, false, 'over budget');
  assertEq(r2.overActivationRate, 0.5, 'over-activation rate');
  const tmpTranscript = path.join(ROOT, 'tests', 'temp-transcript-test.jsonl');
  try {
    const longTail = 'FINAL_VERIFICATION_PASS_' + 'X'.repeat(25000) + '_END';
    fs.writeFileSync(tmpTranscript, JSON.stringify({ role: 'assistant', content: longTail }) + '\n', 'utf8');
    const extracted = extractTranscriptForJudge(tmpTranscript);
    assertEq(extracted.fullFinalResponse.endsWith('_END'), true, 'transcript extractor must not truncate long responses');
  } finally {
    try { fs.unlinkSync(tmpTranscript); } catch {}
  }
  console.log('[PASS] score-skill-benchmark.js self-test passed (7/7 assertions)');
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) {
    runSelfTest();
    return;
  }

  const trIdx = args.indexOf('--extract-transcript');
  if (trIdx >= 0 && args[trIdx + 1]) {
    console.log(JSON.stringify(extractTranscriptForJudge(path.resolve(args[trIdx + 1])), null, 2));
    return;
  }

  const benchmark = JSON.parse(fs.readFileSync(DEFAULT_BENCHMARK, 'utf8'));
  const skillsDir = path.join(ROOT, '.agents', 'skills');
  const workspaceSkillsSet = new Set(
    fs.existsSync(skillsDir)
      ? fs.readdirSync(skillsDir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)
      : []
  );

  const schemaErrors = validateBenchmark(benchmark, workspaceSkillsSet);
  if (schemaErrors.length > 0) {
    console.error('Benchmark schema validation FAILED:');
    for (const e of schemaErrors) console.error('  [ERROR]', e);
    process.exit(1);
  }

  if (args.includes('--validate')) {
    console.log(`[PASS] skill-benchmark.json valid (${benchmark.tasks.length} tasks, defaultRepeats=${benchmark.defaultRepeats})`);
    return;
  }

  const resIdx = args.indexOf('--results');
  const resPath = resIdx >= 0 && args[resIdx + 1] ? path.resolve(args[resIdx + 1]) : DEFAULT_RESULTS;
  const results = JSON.parse(fs.readFileSync(resPath, 'utf8'));
  const summary = scoreResults(benchmark, results);

  if (args.includes('--json')) {
    console.log(JSON.stringify(summary, null, 2));
    return;
  }

  console.log(`Layer B Behavioral Benchmark: ${summary.evaluatedTasks}/${summary.benchmarkTasks} tasks, ${summary.totalRuns} runs`);
  if (!summary.statisticallyReliable) {
    console.log(`  Status: PILOT / UNDER-REPLICATED (${summary.underReplicatedTasks} under-replicated < ${summary.minRepeatsRequired} repeats, ${summary.untestedTasks} untested)`);
  }
  console.log(`  Micro Precision:      ${summary.micro.precisionPct}% (over-activation: ${summary.micro.overActivationPct}%)`);
  console.log(`  Micro Recall (Nec.):  ${summary.micro.recallPct}%`);
  console.log(`  Avg Skill Overhead:   ${summary.micro.avgSkillTokens} est tok (budget pass: ${summary.micro.budgetPassRatePct}%)`);
  console.log(`  Adherence:            ${summary.micro.adherencePct}%`);
  console.log(`  Task Correctness:     ${summary.micro.correctnessPct}%`);
  console.log('');
  for (const t of summary.taskSummaries) {
    console.log(`  - ${t.taskId} (n=${t.repeats}): P=${t.precisionPct ?? 'N/A'}% R=${t.recallPct}% tok=${t.avgTokens}/${t.budget} adh=${t.adherencePct}% ok=${t.correctnessPct}%` +
      (t.unnecessarySeen.length ? ` [unnec: ${t.unnecessarySeen.join(',')}]` : '') +
      (t.missingNecessarySeen.length ? ` [missing: ${t.missingNecessarySeen.join(',')}]` : ''));
  }
}

if (require.main === module) {
  main();
}

module.exports = { validateBenchmark, scoreSingleRun, scoreResults, extractTranscriptForJudge };
