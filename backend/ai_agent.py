import json
import os
import random
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

sys.path.insert(0, str(Path(__file__).resolve().parent))

try:
    from google import genai
    from google.genai import types
    HAS_GENAI = True
except Exception:
    HAS_GENAI = False


def _round_inr(val: float) -> int:
    return int(round(val / 500.0) * 500)


class AutonomousAIAgent:
    """
    100% Dynamic Multi-Objective Autonomous AI Decision Engine.
    Synthesizes custom resource allocations and strategic trade-offs in real time
    from the live state vector (no pre-fed script, zero paid APIs required).
    Optionally enhances rationale via free-tier Gemini if GEMINI_API_KEY is present.
    """

    def __init__(self) -> None:
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.client = genai.Client(api_key=api_key) if (HAS_GENAI and api_key) else None

    def decide_strategy(
        self,
        day: int,
        budget: int,
        crowd_hype: int,
        team_energy: int,
        active_crisis: Optional[Dict[str, Any]],
    ) -> Dict[str, Any]:
        # 1. Dynamically synthesize candidate strategies sized to the CURRENT state
        candidates = self._synthesize_candidates(day, budget, crowd_hype, team_energy, active_crisis)

        # 2. Score every candidate using multi-objective utility optimization
        best = max(candidates, key=lambda c: c["utility"])

        # 3. Simulate real-world execution variance (Team Energy directly drives efficiency!)
        efficiency = 1.12 if team_energy >= 72 else (0.85 if team_energy < 45 else 1.0)
        noise = random.uniform(0.88, 1.14)

        exp = best["expectedImpact"]
        act_budget = _round_inr(
            exp["budgetDeltaInr"] * (efficiency if exp["budgetDeltaInr"] > 0 else (2.0 - efficiency)) * noise
        )
        act_hype = int(round(exp["crowdHypeDelta"] * efficiency * random.uniform(0.85, 1.15)))
        act_energy = int(round(exp["teamEnergyDelta"] * random.uniform(0.85, 1.15)))

        actual_impact = {
            "budgetDeltaInr": act_budget,
            "crowdHypeDelta": act_hype,
            "teamEnergyDelta": act_energy,
        }

        explanation = best["explanation"]
        # Optional free-tier Gemini text polish if user placed a key in .env
        if self.client is not None:
            gemini_note = self._optional_gemini_rationale(
                day, budget, crowd_hype, team_energy, active_crisis, best["selectedAction"], exp
            )
            if gemini_note:
                explanation = gemini_note

        return {
            "selectedAction": best["selectedAction"],
            "intendedObjective": best["intendedObjective"],
            "explanation": explanation,
            "expectedImpact": exp,
            "actualImpact": actual_impact,
            "resolvesCrisis": best["resolvesCrisis"],
            "outcomeStatus": best["outcomeStatus"],
        }

    def _synthesize_candidates(
        self,
        day: int,
        budget: int,
        crowd_hype: int,
        team_energy: int,
        crisis: Optional[Dict[str, Any]],
    ) -> List[Dict[str, Any]]:
        candidates: List[Dict[str, Any]] = []
        urgency = 1.0 + (15 - day) / 15.0  # 1.0 -> 2.0 as Day 0 nears
        budget_scarcity = 2.6 if budget < 250000 else (1.5 if budget < 500000 else 0.75)
        energy_need = 3.8 if team_energy < 40 else (2.3 if team_energy < 62 else 0.65)
        hype_need = max(0.8, (92 - crowd_hype) / 28.0) * urgency

        # --- Candidate A: Direct Crisis Containment (only when a crisis occurs) ---
        if crisis:
            c_code = crisis["code"]
            sev_mult = {"Low": 0.7, "Moderate": 1.0, "High": 1.25, "Critical": 1.55}.get(crisis["severity"], 1.0)

            if c_code == "SCN-01":  # Sponsor withdrawal -> emergency sponsor recovery
                recovery = _round_inr(min(220000, max(75000, abs(crisis["actualImpact"]["budgetDeltaInr"]) * 0.78)))
                exp = {"budgetDeltaInr": recovery, "crowdHypeDelta": 5, "teamEnergyDelta": -3}
                title = f"Activate Alumni & Co-Title Sponsor Consortium (+₹{recovery:,})"
                obj = "Replace withdrawn sponsorship inflows without halting flagship competitions."
                status = "Mitigated"
            elif c_code == "SCN-05":  # Volunteer burnout -> shift rotation
                cost = _round_inr(min(budget * 0.12, 32000 * sev_mult))
                gain = int(round(16 * sev_mult))
                exp = {"budgetDeltaInr": -cost, "crowdHypeDelta": 1, "teamEnergyDelta": gain}
                title = f"Mandate Staggered Team Shifts & Recovery Stipends (₹{cost:,})"
                obj = "Halt volunteer exhaustion immediately to protect execution capacity."
                status = "Resolved"
            elif c_code == "SCN-08":  # Vendor hike -> renegotiate
                savings = _round_inr(abs(crisis["actualImpact"]["budgetDeltaInr"]) * 0.52)
                exp = {"budgetDeltaInr": savings, "crowdHypeDelta": 0, "teamEnergyDelta": -2}
                title = f"Consolidate Modular Booths & Lock Fixed Vendor Contracts (+₹{savings:,})"
                obj = "Neutralize vendor surcharge inflation and protect contingency buffer."
                status = "Mitigated"
            else:
                # Dynamic emergency allocation scaled to remaining treasury & crisis severity
                alloc = _round_inr(min(budget * 0.25, max(25000, abs(crisis["actualImpact"]["budgetDeltaInr"]) * 0.65)))
                hype_rec = int(round(abs(crisis["actualImpact"]["crowdHypeDelta"]) * 1.15 + 3))
                energy_rec = int(round(abs(crisis["actualImpact"]["teamEnergyDelta"]) * 0.5))
                exp = {"budgetDeltaInr": -alloc, "crowdHypeDelta": hype_rec, "teamEnergyDelta": energy_rec}
                action_map = {
                    "SCN-02": f"Deploy ₹{alloc:,} Waterproof Canopies & Indoor Arena Shift",
                    "SCN-03": f"Allocate ₹{alloc:,} for Emergency AV & Stage Rig Replacement",
                    "SCN-04": f"Launch ₹{alloc:,} Inter-College 48-Hr Group Pass Blitz",
                    "SCN-06": f"Provision ₹{alloc:,} Cloud Auto-Scaling & Payment Failover",
                    "SCN-07": f"Fast-Track ₹{alloc:,} Dual IIT-M / Startup Keynote Panel",
                }
                title = action_map.get(c_code, f"Allocate ₹{alloc:,} Emergency Mitigation Fund")
                obj = f"Neutralize {crisis['title']} before it cascades into Day {max(0, day-1)}."
                status = "Resolved" if alloc >= 25000 else "Mitigated"

            util = (
                150 * sev_mult
                + (exp["budgetDeltaInr"] / 10000.0) * budget_scarcity
                + exp["crowdHypeDelta"] * hype_need * 2.2
                + exp["teamEnergyDelta"] * energy_need
            )
            candidates.append({
                "selectedAction": title,
                "intendedObjective": obj,
                "explanation": (
                    f"{crisis['title']} ({crisis['severity']}) hit Day {day} with ₹{budget:,} left. "
                    f"Autonomous planner prioritized direct containment to protect festival quality and public confidence."
                ),
                "expectedImpact": exp,
                "resolvesCrisis": True,
                "outcomeStatus": status,
                "utility": util,
            })

        # --- Candidate B: Dynamic Hype & Registration Expansion ---
        mkt_spend = _round_inr(min(budget * 0.14, max(18000, 35000 + (85 - crowd_hype) * 450)))
        if budget - mkt_spend > 25000 and team_energy > 15:
            hype_gain = int(round(7 + (mkt_spend / 12000.0)))
            exp = {"budgetDeltaInr": -mkt_spend, "crowdHypeDelta": hype_gain, "teamEnergyDelta": -3}
            util = (
                (exp["budgetDeltaInr"] / 10000.0) * budget_scarcity
                + exp["crowdHypeDelta"] * hype_need * 2.4
                + exp["teamEnergyDelta"] * energy_need
            )
            candidates.append({
                "selectedAction": f"Deploy ₹{mkt_spend:,} Campus Ambassador & Robotics Teaser Sprint",
                "intendedObjective": f"Accelerate Crowd Hype from {crowd_hype}% toward Shaastra-grade turnout.",
                "explanation": (
                    f"With {day} days to launch and Crowd Hype at {crowd_hype}%, investing ₹{mkt_spend:,} "
                    f"in targeted engineering campus outreach offers the highest hype-per-rupee return."
                ),
                "expectedImpact": exp,
                "resolvesCrisis": False,
                "outcomeStatus": "Completed",
                "utility": util,
            })

        # --- Candidate C: Dynamic Team Energy Recovery & Automation ---
        rec_spend = _round_inr(min(budget * 0.08, 16000 + (80 - team_energy) * 300))
        if budget - rec_spend > 15000:
            energy_gain = int(round(10 + max(0, (70 - team_energy) * 0.25)))
            exp = {"budgetDeltaInr": -rec_spend, "crowdHypeDelta": 1, "teamEnergyDelta": energy_gain}
            util = (
                (exp["budgetDeltaInr"] / 10000.0) * budget_scarcity
                + exp["crowdHypeDelta"] * hype_need
                + exp["teamEnergyDelta"] * energy_need * 1.4
            )
            candidates.append({
                "selectedAction": f"Automate Check-In Workflows & Mandate Crew Recovery (₹{rec_spend:,})",
                "intendedObjective": f"Restore Team Energy from {team_energy}% to sustain peak execution.",
                "explanation": (
                    f"Team Energy is at {team_energy}% with {day} days remaining. Automating manual tasks "
                    f"and rotating shifts prevents burnout-driven cost overruns."
                ),
                "expectedImpact": exp,
                "resolvesCrisis": False,
                "outcomeStatus": "Completed",
                "utility": util,
            })

        # --- Candidate D: Dynamic Cash-Runway & Micro-Sponsorship Generation ---
        inflow = _round_inr(max(35000, min(135000, 65000 + (1000000 - budget) * 0.08)))
        if team_energy > 20:
            exp = {"budgetDeltaInr": inflow, "crowdHypeDelta": 3, "teamEnergyDelta": -4}
            util = (
                (exp["budgetDeltaInr"] / 10000.0) * budget_scarcity * 1.25
                + exp["crowdHypeDelta"] * hype_need
                + exp["teamEnergyDelta"] * energy_need
            )
            candidates.append({
                "selectedAction": f"Close Workshop & Expo Booth Micro-Sponsorships (+₹{inflow:,})",
                "intendedObjective": "Strengthen treasury buffer against late-stage operational shocks.",
                "explanation": (
                    f"Treasury stands at ₹{budget:,}. Monetizing expo booths adds ₹{inflow:,} "
                    f"in non-dilutive runway for final-week contingencies."
                ),
                "expectedImpact": exp,
                "resolvesCrisis": False,
                "outcomeStatus": "Exceeded target",
                "utility": util,
            })

        return candidates

    def _optional_gemini_rationale(
        self,
        day: int,
        budget: int,
        crowd_hype: int,
        team_energy: int,
        crisis: Optional[Dict[str, Any]],
        action_title: str,
        exp: Dict[str, int],
    ) -> Optional[str]:
        prompt = (
            f"RMK TECHFEST Day {day}: Budget ₹{budget:,}, Hype {crowd_hype}%, Energy {team_energy}%, "
            f"Crisis: {crisis['title'] if crisis else 'None'}. "
            f"Chosen strategy: {action_title} (Expected: {json.dumps(exp)}). "
            f"Write 1 crisp mission-control sentence explaining why this trade-off makes sense right now."
        )
        try:
            resp = self.client.models.generate_content(
                model="gemini-2.5-flash-lite",
                contents=prompt,
                config=types.GenerateContentConfig(temperature=0.35),
            )
            text = (resp.text or "").strip()
            return text if len(text) > 15 else None
        except Exception:
            return None