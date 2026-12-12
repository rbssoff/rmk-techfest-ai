from datetime import datetime, timezone
from pathlib import Path
import random
import sys
from typing import Any, Dict, List, Optional

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ai_agent import AutonomousAIAgent
from scenarios import (
    CRISIS_ARCHETYPES,
    INITIAL_BUDGET_INR,
    INITIAL_CROWD_HYPE,
    INITIAL_TEAM_ENERGY,
    TOTAL_DAYS,
)


def _clamp_pct(val: float) -> int:
    return max(0, min(100, int(round(val))))


def _clamp_budget(val: float) -> int:
    return max(0, int(round(val)))


def _round_inr(val: float) -> int:
    return int(round(val / 500.0) * 500)


def _fmt_inr(val: int) -> str:
    sign = "-" if val < 0 else ""
    return f"{sign}₹{abs(val):,}"


def _fmt_delta_inr(val: int) -> str:
    if val == 0:
        return "₹0"
    return f"+₹{val:,}" if val > 0 else f"-₹{abs(val):,}"


def _fmt_pct(val: int) -> str:
    return f"+{val}%" if val > 0 else f"{val}%"


def _describe_impact(impact: Dict[str, int]) -> str:
    parts = []
    if impact.get("budgetDeltaInr"):
        parts.append(f"Budget {_fmt_delta_inr(impact['budgetDeltaInr'])}")
    if impact.get("crowdHypeDelta"):
        parts.append(f"Hype {_fmt_pct(impact['crowdHypeDelta'])}")
    if impact.get("teamEnergyDelta"):
        parts.append(f"Energy {_fmt_pct(impact['teamEnergyDelta'])}")
    return " · ".join(parts) if parts else "no change"


class SimulationEngine:
    def __init__(self) -> None:
        self.agent = AutonomousAIAgent()
        self.reset()

    def reset(self, feedback: Optional[str] = None) -> Dict[str, Any]:
        self.status = "Ready"
        self.run_status = "Not Started"
        self.current_day: Optional[int] = TOTAL_DAYS
        self.pending_day: Optional[int] = None
        self.has_started = False

        self.budget = INITIAL_BUDGET_INR
        self.hype = INITIAL_CROWD_HYPE
        self.energy = INITIAL_TEAM_ENERGY
        self.budget_delta = 0
        self.hype_delta = 0
        self.energy_delta = 0

        self.agent_status = "Standby"
        self.agent_description = (
            "Autonomous AI Event Manager standing by at T-15 days. Click Start Simulation to launch."
        )
        self.current_crisis_label = "None — Systems nominal"
        self.ai_decision = {"selectedAction": None, "explanation": None, "intendedObjective": None}
        self.expected_impact = {"budgetDeltaInr": None, "crowdHypeDelta": None, "teamEnergyDelta": None}

        self.decision_history: List[Dict[str, Any]] = []
        self.crisis_history: List[Dict[str, Any]] = []
        self.used_crisis_codes = set()
        self.timeline_days: List[Dict[str, Any]] = []
        self.analytics_series: List[Dict[str, Any]] = []
        self.decision_comparisons: List[Dict[str, Any]] = []

        self.backend_confirmed_ended = False
        self.final_report: Optional[Dict[str, Any]] = None
        self.last_feedback = feedback
        self.feedback_tone = "neutral"
        return self.get_snapshot()

    def start(self) -> Dict[str, Any]:
        if self.status != "Ready":
            self.last_feedback = "Simulation is already active or needs a reset first."
            self.feedback_tone = "warning"
            return self.get_snapshot()
        self.status = "Running"
        self.run_status = "Running"
        self.has_started = True
        self.begin_thinking(TOTAL_DAYS)
        self.last_feedback = "Autonomous simulation launched from Day 15."
        self.feedback_tone = "success"
        return self.get_snapshot()

    def pause(self) -> Dict[str, Any]:
        if self.status == "Running":
            self.status = "Paused"
            self.run_status = "Paused"
            self.agent_status = "Standby"
            self.agent_description = f"Simulation paused on Day {self.current_day}. Click Resume to continue."
            self.last_feedback = f"Simulation paused on Day {self.current_day}."
            self.feedback_tone = "warning"
        return self.get_snapshot()

    def resume(self) -> Dict[str, Any]:
        if self.status == "Paused":
            self.status = "Running"
            self.run_status = "Running"
            self.last_feedback = f"Simulation resumed from Day {self.current_day}."
            self.feedback_tone = "success"
        return self.get_snapshot()

    def begin_thinking(self, day: int) -> None:
        self.pending_day = day
        self.current_day = day
        self.agent_status = "Thinking"
        self.agent_description = (
            f"Evaluating Day {day} treasury (₹{self.budget:,}), crowd velocity ({self.hype}%), "
            f"and team energy ({self.energy}%) to compute optimal strategy..."
        )

    def execute_pending_day(self) -> None:
        if self.status != "Running" or self.pending_day is None:
            return
        day = self.pending_day
        self.pending_day = None

        start_budget, start_hype, start_energy = self.budget, self.hype, self.energy

        # 1. Dynamic daily operational drift
        passive_budget = _round_inr(-random.randint(6000, 11000))
        passive_hype = random.choice([1, 2]) if self.hype >= 55 else random.choice([-1, 0, 1])
        passive_energy = random.choice([-2, -3, -4])

        after_passive_budget = _clamp_budget(start_budget + passive_budget)
        after_passive_hype = _clamp_pct(start_hype + passive_hype)
        after_passive_energy = _clamp_pct(start_energy + passive_energy)

        # 2. Purely Dynamic Stochastic Crisis Generator (no hardcoded days!)
        available = [c for c in CRISIS_ARCHETYPES if c["code"] not in self.used_crisis_codes]
        crisis_def: Optional[Dict[str, Any]] = None
        crisis_prob = 0.48 if len(self.crisis_history) < 3 else 0.36
        if available and day < TOTAL_DAYS and random.random() < crisis_prob:
            base = random.choice(available)
            self.used_crisis_codes.add(base["code"])

            severity = random.choices(
                ["Low", "Moderate", "High", "Critical"],
                weights=[15, 35, 32, 18],
                k=1,
            )[0]
            sev_scale = {"Low": 0.65, "Moderate": 0.95, "High": 1.2, "Critical": 1.45}[severity]
            var = random.uniform(0.85, 1.18)

            est_impact = {
                "budgetDeltaInr": _round_inr(base["baseBudgetHit"] * sev_scale),
                "crowdHypeDelta": int(round(base["baseHypeHit"] * sev_scale)),
                "teamEnergyDelta": int(round(base["baseEnergyHit"] * sev_scale)),
                "daysRemainingDelta": 0,
            }
            act_impact = {
                "budgetDeltaInr": _round_inr(est_impact["budgetDeltaInr"] * var),
                "crowdHypeDelta": int(round(est_impact["crowdHypeDelta"] * random.uniform(0.85, 1.2))),
                "teamEnergyDelta": int(round(est_impact["teamEnergyDelta"] * random.uniform(0.85, 1.2))),
                "daysRemainingDelta": 0,
            }
            crisis_def = {
                **base,
                "severity": severity,
                "estimatedImpact": est_impact,
                "actualImpact": act_impact,
            }

        zero = {"budgetDeltaInr": 0, "crowdHypeDelta": 0, "teamEnergyDelta": 0, "daysRemainingDelta": 0}
        crisis_est = crisis_def["estimatedImpact"] if crisis_def else zero
        crisis_act = crisis_def["actualImpact"] if crisis_def else zero

        # 3. Autonomous AI Agent computes dynamic optimal strategy
        decision = self.agent.decide_strategy(
            day=day,
            budget=after_passive_budget,
            crowd_hype=after_passive_hype,
            team_energy=after_passive_energy,
            active_crisis=crisis_def,
        )
        ai_resp = decision["actualImpact"]

        # 4. Apply combined changes
        final_budget = _clamp_budget(after_passive_budget + crisis_act["budgetDeltaInr"] + ai_resp["budgetDeltaInr"])
        final_hype = _clamp_pct(after_passive_hype + crisis_act["crowdHypeDelta"] + ai_resp["crowdHypeDelta"])
        final_energy = _clamp_pct(after_passive_energy + crisis_act["teamEnergyDelta"] + ai_resp["teamEnergyDelta"])

        applied_outcome = {
            "budgetDeltaInr": final_budget - after_passive_budget,
            "crowdHypeDelta": final_hype - after_passive_hype,
            "teamEnergyDelta": final_energy - after_passive_energy,
            "daysRemainingDelta": 0,
        }

        self.budget, self.hype, self.energy = final_budget, final_hype, final_energy
        self.budget_delta = final_budget - start_budget
        self.hype_delta = final_hype - start_hype
        self.energy_delta = final_energy - start_energy

        # 5. Terminal condition checks
        failure_reason: Optional[str] = None
        if final_budget <= 0:
            self.status, self.run_status = "Failed", "Halted"
            failure_reason = f"Simulation halted on Day {day}: festival treasury exhausted (₹0)."
        elif final_energy <= 0:
            self.status, self.run_status = "Failed", "Halted"
            failure_reason = f"Simulation halted on Day {day}: organizing team reached 0% energy."
        elif day == 0:
            self.status, self.run_status = "Completed", "Completed"

        is_ended = self.status in ("Completed", "Failed")
        self.backend_confirmed_ended = is_ended

        # 6. Record crisis if triggered
        crisis_record: Optional[Dict[str, Any]] = None
        if crisis_def:
            if self.status == "Failed":
                c_status = "Active"
            elif decision["resolvesCrisis"]:
                c_status = decision["outcomeStatus"]
            else:
                c_status = "Mitigated"

            crisis_record = {
                "id": f"crisis-day-{day}-{crisis_def['code']}",
                "scenarioCode": crisis_def["code"],
                "title": crisis_def["title"],
                "category": crisis_def["category"],
                "severity": crisis_def["severity"],
                "simulationDay": day,
                "description": crisis_def["description"],
                "status": c_status,
                "affectedResources": crisis_def["affectedResources"],
                "estimatedImpact": crisis_est,
                "actualImpact": crisis_act,
                "aiResponseImpact": {**ai_resp, "daysRemainingDelta": 0},
                "finalOutcomeImpact": applied_outcome,
            }
            self.crisis_history.append(crisis_record)

        outcome_status = crisis_record["status"] if crisis_record else decision["outcomeStatus"]
        self.agent_status = "Error" if self.status == "Failed" else "Decision Made"
        self.agent_description = (
            "Day 0 reached! Autonomous 15-day preparation cycle completed."
            if self.status == "Completed"
            else failure_reason
            if self.status == "Failed"
            else f"Executed Day {day} strategy ({outcome_status})."
        )
        self.current_crisis_label = (
            f"{crisis_record['title']} ({crisis_record['severity']} · {crisis_record['status']})"
            if crisis_record
            else "No active crisis — Proactive optimization"
        )
        self.ai_decision = {
            "selectedAction": decision["selectedAction"],
            "explanation": decision["explanation"],
            "intendedObjective": decision["intendedObjective"],
        }
        self.expected_impact = decision["expectedImpact"]

        self.decision_history.insert(
            0,
            {
                "id": f"decision-day-{day}",
                "day": day,
                "crisis": crisis_record["title"] if crisis_record else "Proactive Optimization",
                "selectedAction": decision["selectedAction"],
            },
        )

        # 7. Timeline log
        events = [
            {
                "id": f"evt-d{day}-1",
                "eventType": "Passive Resource Change",
                "simulationDay": day,
                "timestampOrTurnOrder": f"Day {day} · Step 1",
                "description": "Daily operational burn, preparation fatigue, and organic ticket momentum.",
                "resourceChanges": {"budgetDeltaInr": passive_budget, "crowdHypeDelta": passive_hype, "teamEnergyDelta": passive_energy},
            }
        ]
        if crisis_record:
            events.append(
                {
                    "id": f"evt-d{day}-2",
                    "eventType": "Crisis Generation",
                    "simulationDay": day,
                    "timestampOrTurnOrder": f"Day {day} · Step 2",
                    "relatedReference": f"{crisis_record['scenarioCode']} · {crisis_record['severity']}",
                    "description": f"{crisis_record['title']}: {crisis_record['description']}",
                    "resourceChanges": {
                        "budgetDeltaInr": crisis_est["budgetDeltaInr"],
                        "crowdHypeDelta": crisis_est["crowdHypeDelta"],
                        "teamEnergyDelta": crisis_est["teamEnergyDelta"],
                    },
                }
            )
        events.extend(
            [
                {
                    "id": f"evt-d{day}-3",
                    "eventType": "AI Strategic Decision",
                    "simulationDay": day,
                    "timestampOrTurnOrder": f"Day {day} · Step {3 if crisis_record else 2}",
                    "relatedReference": "Dynamic Autonomous AI Agent",
                    "description": f"{decision['selectedAction']} — {decision['explanation']}",
                },
                {
                    "id": f"evt-d{day}-4",
                    "eventType": "Action Outcome",
                    "simulationDay": day,
                    "timestampOrTurnOrder": f"Day {day} · Step {4 if crisis_record else 3}",
                    "relatedReference": outcome_status,
                    "description": (
                        f"Crisis impact: {_describe_impact(crisis_act)}. AI response: {_describe_impact(ai_resp)}. Final outcome: {_describe_impact(applied_outcome)}."
                        if crisis_record
                        else f"Executed dynamically ({_describe_impact(applied_outcome)})."
                    ),
                    "resourceChanges": {
                        "budgetDeltaInr": applied_outcome["budgetDeltaInr"],
                        "crowdHypeDelta": applied_outcome["crowdHypeDelta"],
                        "teamEnergyDelta": applied_outcome["teamEnergyDelta"],
                    },
                },
                {
                    "id": f"evt-d{day}-5",
                    "eventType": "Updated Resource State",
                    "simulationDay": day,
                    "timestampOrTurnOrder": f"Day {day} · End of Day",
                    "description": f"Day {day} closed at {_fmt_inr(final_budget)}, {final_hype}% Crowd Hype, {final_energy}% Team Energy.",
                    "resourceChanges": {"budgetDeltaInr": self.budget_delta, "crowdHypeDelta": self.hype_delta, "teamEnergyDelta": self.energy_delta},
                },
            ]
        )

        for d in self.timeline_days:
            d["status"] = "completed"
        self.timeline_days.append(
            {
                "day": day,
                "status": "completed" if is_ended else "current",
                "events": events,
                "resourceSnapshot": {"budgetInr": final_budget, "crowdHypePercent": final_hype, "teamEnergyPercent": final_energy},
            }
        )

        self.analytics_series = [p for p in self.analytics_series if p["day"] != day]
        self.analytics_series.append(
            {
                "day": day,
                "budgetInr": final_budget,
                "crowdHypePercent": final_hype,
                "teamEnergyPercent": final_energy,
                "budgetDeltaReason": crisis_record["title"] if crisis_record else decision["selectedAction"],
                "isNotableBudgetShift": abs(self.budget_delta) >= 40000,
            }
        )
        self.analytics_series.sort(key=lambda x: x["day"], reverse=True)

        self.decision_comparisons.append(
            {
                "id": f"perf-day-{day}",
                "day": day,
                "actionTitle": decision["selectedAction"],
                "outcomeStatus": outcome_status,
                "expectedImpact": decision["expectedImpact"],
                "actualImpact": ai_resp,
                "crisisImpact": crisis_act if crisis_record else None,
                "finalOutcomeImpact": applied_outcome,
            }
        )

        if self.status == "Completed":
            self.last_feedback, self.feedback_tone = "Reached Day 0! Final Event Report is ready.", "success"
        elif self.status == "Failed":
            self.last_feedback, self.feedback_tone = failure_reason, "error"
        elif crisis_record:
            self.last_feedback, self.feedback_tone = f"Day {day}: {crisis_record['title']} ({crisis_record['status']}).", "neutral"
        else:
            self.last_feedback, self.feedback_tone = f"Day {day} completed ({_fmt_inr(final_budget)} remaining).", "neutral"

        if is_ended:
            self.final_report = self._build_final_report(day, failure_reason)

    def _build_final_report(self, ended_day: int, failure_reason: Optional[str]) -> Dict[str, Any]:
        resolved = sum(1 for c in self.crisis_history if c["status"] == "Resolved")
        mitigated = sum(1 for c in self.crisis_history if c["status"] == "Mitigated")
        active = sum(1 for c in self.crisis_history if c["status"] in ("Active", "Escalated"))
        reached_zero = self.status == "Completed" and ended_day == 0

        summary = (
            f"Completed the 15-day RMK TECHFEST simulation with {_fmt_inr(self.budget)} remaining, "
            f"{self.hype}% Crowd Hype, and {self.energy}% Team Energy across {len(self.crisis_history)} dynamic crises "
            f"({resolved} resolved, {mitigated} mitigated)."
            if reached_zero
            else f"Simulation stopped on Day {ended_day}. {failure_reason or ''}"
        )

        return {
            "finalStatus": self.status,
            "reachedDayZero": reached_zero,
            "endedOnDay": ended_day,
            "finalBudgetInr": self.budget,
            "finalCrowdHypePercent": self.hype,
            "finalTeamEnergyPercent": self.energy,
            "totalCrisesGenerated": len(self.crisis_history),
            "totalCrisesResolved": resolved,
            "totalCrisesMitigated": mitigated,
            "totalCrisesActive": active,
            "totalAiDecisionsMade": len(self.decision_comparisons),
            "initialVsFinal": {
                "initialBudgetInr": INITIAL_BUDGET_INR,
                "finalBudgetInr": self.budget,
                "initialCrowdHypePercent": INITIAL_CROWD_HYPE,
                "finalCrowdHypePercent": self.hype,
                "initialTeamEnergyPercent": INITIAL_TEAM_ENERGY,
                "finalTeamEnergyPercent": self.energy,
            },
            "majorResourceChanges": [
                {
                    "id": f"major-d{p['day']}",
                    "day": p["day"],
                    "resource": "Budget",
                    "changeSummary": p["budgetDeltaReason"],
                    "deltaText": _fmt_inr(p["budgetInr"]),
                }
                for p in self.analytics_series[:6]
            ],
            "significantCrises": [
                {
                    "id": f"rep-{c['id']}",
                    "day": c["simulationDay"],
                    "title": c["title"],
                    "severity": c["severity"],
                    "resolutionStatus": c["status"],
                    "impactSummary": f"Crisis: {_describe_impact(c['actualImpact'])} | Final: {_describe_impact(c['finalOutcomeImpact'])}",
                }
                for c in self.crisis_history
            ],
            "importantDecisions": [
                {
                    "id": f"rep-dec-{d['id']}",
                    "day": d["day"],
                    "actionTitle": d["actionTitle"],
                    "actualOutcome": d["outcomeStatus"],
                    "resourceEffectSummary": f"Applied: {_describe_impact(d['finalOutcomeImpact'])}",
                }
                for d in self.decision_comparisons[-6:]
            ],
            "overallPerformanceSummary": summary,
            "failureOrTerminationReason": failure_reason,
            "generatedAt": datetime.now(timezone.utc).isoformat(),
        }

    def get_snapshot(self) -> Dict[str, Any]:
        resolved = sum(1 for c in self.crisis_history if c["status"] == "Resolved")
        mitigated = sum(1 for c in self.crisis_history if c["status"] == "Mitigated")
        active_list = [c for c in self.crisis_history if c["status"] in ("Active", "Escalated")]
        latest_by_code = {c["scenarioCode"]: c for c in self.crisis_history}

        scenarios = [
            {
                "id": s["id"],
                "code": s["code"],
                "title": s["title"],
                "category": s["category"],
                "severity": latest_by_code[s["code"]]["severity"] if s["code"] in latest_by_code else "Dynamic",
                "affectedResources": s["affectedResources"],
                "status": latest_by_code[s["code"]]["status"] if s["code"] in latest_by_code else "Standby",
            }
            for s in CRISIS_ARCHETYPES
        ]

        is_ended = self.status in ("Completed", "Failed")
        overall_result = (
            "Event Completed Successfully"
            if self.status == "Completed"
            else "Simulation Ended Early (Resource Depleted)"
            if self.status == "Failed"
            else None
        )

        return {
            "isMockMode": False,
            "currentDay": self.current_day,
            "hasStarted": self.has_started,
            "metrics": {
                "budgetInr": self.budget,
                "budgetDeltaInr": self.budget_delta,
                "crowdHypePercent": self.hype,
                "crowdHypeDelta": self.hype_delta,
                "teamEnergyPercent": self.energy,
                "teamEnergyDelta": self.energy_delta,
                "daysRemaining": self.current_day,
                "totalDays": TOTAL_DAYS,
            },
            "commandCentre": {
                "agentStatus": {
                    "status": self.agent_status,
                    "currentDay": self.current_day,
                    "totalDays": TOTAL_DAYS,
                    "description": self.agent_description,
                },
                "currentSituation": {
                    "budgetInr": self.budget,
                    "crowdHypePercent": self.hype,
                    "teamEnergyPercent": self.energy,
                    "currentCrisis": self.current_crisis_label,
                    "daysRemaining": self.current_day,
                },
                "aiDecision": self.ai_decision,
                "expectedImpact": self.expected_impact,
                "decisionHistory": self.decision_history,
            },
            "crisisMonitor": {
                "activeCrises": active_list,
                "statistics": {
                    "totalGenerated": len(self.crisis_history),
                    "resolvedCount": resolved,
                    "mitigatedCount": mitigated,
                    "activeCount": len(active_list),
                    "pendingCount": 0,
                },
                "history": self.crisis_history,
                "registeredScenarios": scenarios,
                "expectedScenarioCapacity": len(CRISIS_ARCHETYPES),
            },
            "timeline": {
                "currentDay": self.current_day,
                "totalDays": TOTAL_DAYS,
                "simulationStatus": self.run_status,
                "days": self.timeline_days,
                "outcome": {
                    "reachedDayZero": (self.status == "Completed") if is_ended else None,
                    "finalBudgetInr": self.budget if is_ended else None,
                    "finalCrowdHypePercent": self.hype if is_ended else None,
                    "finalTeamEnergyPercent": self.energy if is_ended else None,
                    "overallResult": overall_result,
                },
            },
            "analytics": {
                "totalDays": TOTAL_DAYS,
                "series": self.analytics_series,
                "decisionsMadeCount": len(self.decision_comparisons),
                "decisionComparisons": self.decision_comparisons,
                "summary": {
                    "finalBudgetInr": self.budget if is_ended else None,
                    "finalCrowdHypePercent": self.hype if is_ended else None,
                    "finalTeamEnergyPercent": self.energy if is_ended else None,
                    "totalCrisesEncountered": len(self.crisis_history),
                    "totalCrisesResolved": resolved,
                    "totalCrisesMitigated": mitigated,
                    "reachedDayZero": (self.status == "Completed") if is_ended else None,
                    "overallOutcome": overall_result,
                },
            },
            "lifecycle": {
                "status": self.status,
                "currentDay": self.current_day,
                "totalDays": TOTAL_DAYS,
                "backendConfirmedEnded": is_ended,
                "lastFeedback": self.last_feedback,
                "feedbackTone": self.feedback_tone,
                "finalReport": self.final_report,
            },
            "statusInfo": {
                "state": "active" if self.status == "Running" else "paused" if self.status in ("Paused", "Failed") else "standby",
                "label": self.status,
                "detail": f"Dynamic Autonomous AI · Day {self.current_day} of {TOTAL_DAYS}",
            },
        }