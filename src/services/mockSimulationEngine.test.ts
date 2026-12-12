/**
 * Simulation tests for the mock engine. Run with:  npm run test:simulation
 * (plain node:assert, no extra test runner needed).
 */
import assert from 'node:assert/strict';
import {
  MOCK_DAILY_SCRIPT,
  MOCK_INITIAL_BUDGET_INR,
  MOCK_INITIAL_CROWD_HYPE_PERCENT,
  MOCK_INITIAL_TEAM_ENERGY_PERCENT,
  MOCK_TOTAL_DAYS,
} from '../data/mockSimulationData';
import {
  createInitialMockSnapshot,
  processMockDayTurn,
  selectImportantDecisions,
  selectMajorResourceChanges,
  type MockSimulationSnapshot,
} from './mockSimulationEngine';
import { countCrisisStatuses } from '../utils/crisisStatus';

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (error) {
    console.error(`  FAIL  ${name}`);
    throw error;
  }
}

function runFullSimulation(): MockSimulationSnapshot[] {
  const snapshots: MockSimulationSnapshot[] = [];
  let snap = createInitialMockSnapshot();
  for (let day = MOCK_TOTAL_DAYS; day >= 0; day -= 1) {
    snap = processMockDayTurn(snap, day);
    snapshots.push(snap);
  }
  return snapshots;
}

const run = runFullSimulation();
const last = run[run.length - 1];

console.log('Mock simulation engine tests');

test('trajectory is unchanged by the crisis/AI split (budget, hype, energy per day)', () => {
  // Baseline captured from the engine before the change.
  const expected: Array<[number, number, number, number]> = [
    [15, 239500, 69, 79], [14, 217500, 70, 75], [13, 211000, 70, 81], [12, 193000, 69, 74],
    [11, 180500, 76, 70], [10, 157000, 76, 64], [9, 153000, 75, 75], [8, 165500, 80, 71],
    [7, 157500, 84, 67], [6, 141500, 83, 66], [5, 131000, 82, 69], [4, 139500, 85, 65],
    [3, 123500, 87, 60], [2, 110000, 88, 65], [1, 91000, 88, 58], [0, 67500, 92, 56],
  ];
  assert.equal(run.length, expected.length);
  run.forEach((snap, i) => {
    const [day, budget, hype, energy] = expected[i];
    assert.equal(snap.currentDay, day);
    assert.equal(snap.metrics.budgetInr, budget, `budget day ${day}`);
    assert.equal(snap.metrics.crowdHypePercent, hype, `hype day ${day}`);
    assert.equal(snap.metrics.teamEnergyPercent, energy, `energy day ${day}`);
  });
  assert.equal(last.lifecycle.status, 'Completed');
});

test('crisis impact is only negative and never copied from the AI decision', () => {
  for (const script of MOCK_DAILY_SCRIPT.filter((d) => d.crisisCode)) {
    for (const impact of [script.crisisEstimatedImpact, script.crisisActualImpact]) {
      assert.ok(impact, `day ${script.day} has crisis impact`);
      assert.ok(impact.budgetDeltaInr <= 0 && impact.crowdHypeDelta <= 0 && impact.teamEnergyDelta <= 0);
    }
    assert.notDeepEqual(
      script.crisisEstimatedImpact,
      script.aiDecision.expectedImpact,
      `day ${script.day}: crisis estimate must differ from AI expected impact`
    );
  }
  for (const crisis of last.crisisMonitor.history) {
    assert.notDeepEqual(crisis.actualImpact, crisis.aiResponseImpact);
  }
});

test('final outcome = crisis impact + AI response, and passive + outcome = day delta', () => {
  const crisisByDay = new Map(last.crisisMonitor.history.map((c) => [c.simulationDay, c]));
  for (const record of last.timeline.days) {
    const passive = record.events.find((e) => e.eventType === 'Passive Resource Change')!;
    const outcome = record.events.find((e) => e.eventType === 'Action Outcome')!;
    const state = record.events.find((e) => e.eventType === 'Updated Resource State')!;
    assert.equal(
      (passive.resourceChanges!.budgetDeltaInr ?? 0) + (outcome.resourceChanges!.budgetDeltaInr ?? 0),
      state.resourceChanges!.budgetDeltaInr, `budget day ${record.day}`);
    assert.equal(
      (passive.resourceChanges!.crowdHypeDelta ?? 0) + (outcome.resourceChanges!.crowdHypeDelta ?? 0),
      state.resourceChanges!.crowdHypeDelta, `hype day ${record.day}`);
    assert.equal(
      (passive.resourceChanges!.teamEnergyDelta ?? 0) + (outcome.resourceChanges!.teamEnergyDelta ?? 0),
      state.resourceChanges!.teamEnergyDelta, `energy day ${record.day}`);

    const crisis = crisisByDay.get(record.day);
    if (crisis) {
      const hit = crisis.actualImpact!;
      const resp = crisis.aiResponseImpact!;
      const fin = crisis.finalOutcomeImpact!;
      assert.equal((hit.budgetDeltaInr ?? 0) + (resp.budgetDeltaInr ?? 0), fin.budgetDeltaInr);
      assert.equal((hit.crowdHypeDelta ?? 0) + (resp.crowdHypeDelta ?? 0), fin.crowdHypeDelta);
      assert.equal((hit.teamEnergyDelta ?? 0) + (resp.teamEnergyDelta ?? 0), fin.teamEnergyDelta);
      // timeline shows the crisis ESTIMATE on the generation event, the net outcome on the outcome event
      const gen = record.events.find((e) => e.eventType === 'Crisis Generation')!;
      assert.equal(gen.resourceChanges!.budgetDeltaInr, crisis.estimatedImpact.budgetDeltaInr);
      assert.equal(outcome.resourceChanges!.budgetDeltaInr, crisis.finalOutcomeImpact!.budgetDeltaInr);
      assert.ok(outcome.description.includes('Crisis impact:') && outcome.description.includes('Final outcome:'));
    }
  }
});

test('AI performance records keep response, crisis impact and final outcome separate', () => {
  for (const rec of last.analytics.decisionComparisons) {
    const crisis = last.crisisMonitor.history.find((c) => c.simulationDay === rec.day);
    if (crisis) {
      assert.deepEqual(rec.crisisImpact, {
        budgetDeltaInr: crisis.actualImpact!.budgetDeltaInr,
        crowdHypeDelta: crisis.actualImpact!.crowdHypeDelta,
        teamEnergyDelta: crisis.actualImpact!.teamEnergyDelta,
      });
      assert.equal(rec.outcomeStatus === crisis.status || rec.outcomeStatus === 'Exceeded target', true);
    } else {
      assert.equal(rec.crisisImpact, null);
    }
  }
});

test('crisis statuses: 5 Resolved, 3 Mitigated, 0 Active, all panels agree', () => {
  const history = last.crisisMonitor.history;
  const counts = countCrisisStatuses(history);
  assert.deepEqual(
    { resolved: counts.resolved, mitigated: counts.mitigated, active: counts.active, total: counts.total },
    { resolved: 5, mitigated: 3, active: 0, total: 8 }
  );
  const stats = last.crisisMonitor.statistics;
  assert.equal(stats.totalGenerated, 8);
  assert.equal(stats.resolvedCount, 5);
  assert.equal(stats.mitigatedCount, 3);
  assert.equal(stats.activeCount, 0);
  assert.equal(stats.pendingCount, 0);
  assert.equal(last.crisisMonitor.activeCrises.length, 0);

  // Crisis Generator descriptors mirror the crisis records
  for (const record of history) {
    const scenario = last.crisisMonitor.registeredScenarios.find((s) => s.code === record.scenarioCode)!;
    assert.equal(scenario.status, record.status, `${record.scenarioCode} generator status`);
  }
  assert.equal(last.crisisMonitor.registeredScenarios.filter((s) => s.status === 'Standby').length, 0);

  // Final report + analytics
  const report = last.lifecycle.finalReport!;
  assert.equal(report.totalCrisesGenerated, 8);
  assert.equal(report.totalCrisesResolved, 5);
  assert.equal(report.totalCrisesMitigated, 3);
  assert.equal(report.totalCrisesActive, 0);
  report.significantCrises.forEach((item) => {
    const rec = history.find((c) => c.simulationDay === item.day)!;
    assert.equal(item.resolutionStatus, rec.status);
  });
  assert.equal(last.analytics.summary.totalCrisesResolved, 5);
  assert.equal(last.analytics.summary.totalCrisesMitigated, 3);
});

test('activeCount always equals the number of Active crisis records, every day', () => {
  for (const snap of run) {
    const active = snap.crisisMonitor.history.filter((c) => c.status === 'Active');
    assert.equal(snap.crisisMonitor.statistics.activeCount, active.length);
    assert.equal(snap.crisisMonitor.activeCrises.length, active.length);
    assert.equal(
      snap.crisisMonitor.statistics.totalGenerated,
      (snap.crisisMonitor.statistics.resolvedCount ?? 0) +
        (snap.crisisMonitor.statistics.mitigatedCount ?? 0) +
        (snap.crisisMonitor.statistics.activeCount ?? 0) +
        (snap.crisisMonitor.statistics.pendingCount ?? 0)
    );
  }
});

test('failure on a crisis day leaves that crisis Active everywhere', () => {
  let snap = processMockDayTurn(createInitialMockSnapshot(), 15);
  snap = { ...snap, metrics: { ...snap.metrics, budgetInr: 20000 } };
  const failed = processMockDayTurn(snap, 14); // SCN-01: -₹28,000 crisis, +₹8,500 response
  assert.equal(failed.lifecycle.status, 'Failed');
  const crisis = failed.crisisMonitor.history[0];
  assert.equal(crisis.status, 'Active');
  assert.equal(failed.crisisMonitor.statistics.activeCount, 1);
  assert.equal(failed.crisisMonitor.statistics.resolvedCount, 0);
  assert.equal(failed.crisisMonitor.statistics.mitigatedCount, 0);
  assert.equal(failed.crisisMonitor.activeCrises.length, 1);
  assert.equal(failed.crisisMonitor.registeredScenarios.find((s) => s.code === 'SCN-01')!.status, 'Active');
  assert.equal(failed.lifecycle.finalReport!.totalCrisesActive, 1);
  assert.equal(failed.lifecycle.finalReport!.significantCrises[0].resolutionStatus, 'Active');
  assert.equal(failed.analytics.decisionComparisons[1].outcomeStatus, 'Active');
  // applied outcome reflects the budget floor, not the raw sum
  assert.equal(crisis.finalOutcomeImpact!.budgetDeltaInr, -(20000 - 2500)); // 17,500 left after passive, floored to 0
  assert.equal(failed.metrics.budgetInr, 0);
});

test('final report picks relevant items from the whole run, including Day 0', () => {
  const report = last.lifecycle.finalReport!;
  const major = report.majorResourceChanges;
  assert.ok(major.length > 0 && major.length <= 6);
  assert.ok(major.some((m) => m.day === 0), 'major changes include Day 0');
  assert.ok(major.some((m) => m.day <= 7), 'major changes include later days');
  assert.ok(new Set(major.map((m) => m.id)).size === major.length, 'no duplicates');
  assert.deepEqual([...major].map((m) => m.day), [...major].map((m) => m.day).sort((a, b) => b - a), 'chronological');
  // not simply the first six qualifying entries (Days 15..8)
  assert.ok(Math.min(...major.map((m) => m.day)) < 8);

  const decisions = report.importantDecisions;
  assert.equal(decisions.length, 6);
  assert.ok(decisions.some((d) => d.day === 0), 'decisions include Day 0');
  assert.ok(decisions.some((d) => d.day <= 7), 'decisions include later days');
  assert.ok(decisions.some((d) => d.day >= 12), 'decisions include early days');
  const firstSix = last.analytics.decisionComparisons.slice(0, 6).map((c) => `report-decision-${c.id}`);
  assert.notDeepEqual(decisions.map((d) => d.id), firstSix);
  // crisis decisions explain crisis impact, AI response and final outcome separately
  const crisisDecision = decisions.find((d) => d.resourceEffectSummary?.includes('Crisis impact'));
  assert.ok(crisisDecision, 'at least one crisis decision is reported');
  assert.ok(crisisDecision!.resourceEffectSummary!.includes('AI response'));
  assert.ok(crisisDecision!.resourceEffectSummary!.includes('Final outcome'));
});

test('selectors are deterministic and handle small / empty inputs', () => {
  assert.deepEqual(selectMajorResourceChanges([]), []);
  assert.deepEqual(selectImportantDecisions([]), []);
  const a = selectMajorResourceChanges(last.analytics.series);
  const b = selectMajorResourceChanges([...last.analytics.series].reverse());
  assert.deepEqual(a, b);
  assert.equal(MOCK_INITIAL_BUDGET_INR, 250000);
  assert.equal(MOCK_INITIAL_CROWD_HYPE_PERCENT, 60);
  assert.equal(MOCK_INITIAL_TEAM_ENERGY_PERCENT, 82);
});

console.log(`\n${passed} tests passed`);
