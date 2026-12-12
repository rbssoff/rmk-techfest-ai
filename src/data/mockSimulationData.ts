import type {
  CrisisScenarioDescriptor,
  CrisisSeverity,
} from '../types/dashboard';

export const MOCK_INITIAL_BUDGET_INR = 250000;
export const MOCK_INITIAL_CROWD_HYPE_PERCENT = 60;
export const MOCK_INITIAL_TEAM_ENERGY_PERCENT = 82;
export const MOCK_TOTAL_DAYS = 15;
export const MOCK_TICK_INTERVAL_MS = 1350;

export interface MockCrisisScenarioDefinition {
  id: string;
  code: string;
  title: string;
  category: string;
  severity: CrisisSeverity;
  affectedResources: readonly string[];
  description: string;
}

export interface MockDayImpactVector {
  budgetDeltaInr: number;
  crowdHypeDelta: number;
  teamEnergyDelta: number;
  daysRemainingDelta?: number;
}

export interface MockDayScriptEntry {
  day: number;
  passiveChange: MockDayImpactVector & {
    summary: string;
  };
  crisisCode?: string;
  /**
   * What the crisis itself is expected to cost BEFORE the AI responds.
   * Every component is <= 0 (a crisis never helps a resource).
   */
  crisisEstimatedImpact?: MockDayImpactVector;
  /** What the crisis actually cost before the AI responded (every component <= 0). */
  crisisActualImpact?: MockDayImpactVector;
  /** How the AI's response to the crisis ended. */
  crisisOutcomeStatus?: 'Resolved' | 'Mitigated';
  /**
   * The AI decision's OWN effect on resources (its expected / actual response).
   * On a crisis day the final outcome applied to the simulation is
   * `crisisActualImpact + aiDecision.actualImpact`; on a routine day it is just
   * `aiDecision.actualImpact`.
   */
  aiDecision: {
    selectedAction: string;
    explanation: string;
    intendedObjective: string;
    expectedImpact: MockDayImpactVector;
    actualImpact: MockDayImpactVector;
    outcomeStatus: string;
    outcomeSummary: string;
  };
  notableBudgetReason?: string;
}

/**
 * 8 distinct mock crisis scenarios covering budget, sponsors, equipment,
 * ticket sales, catering, staffing, crowd interest, and transport.
 */
export const MOCK_CRISIS_CATALOG: readonly MockCrisisScenarioDefinition[] = [
  {
    id: 'mock-scn-01',
    code: 'SCN-01',
    title: 'Unexpected Venue Cost Increase',
    category: 'Venue & Logistics',
    severity: 'High',
    affectedResources: ['Budget (₹)', 'Team Energy (%)'],
    description:
      'Main auditorium management adds extra charges for backup power generators and late-evening hall setup.',
  },
  {
    id: 'mock-scn-02',
    code: 'SCN-02',
    title: 'Sponsor Withdraws Support',
    category: 'Funding & Sponsors',
    severity: 'Critical',
    affectedResources: ['Budget (₹)', 'Crowd Hype (%)', 'Team Energy (%)'],
    description:
      'A major gold-tier sponsor pulls out ₹45,000 in planned funding due to an internal company budget freeze.',
  },
  {
    id: 'mock-scn-03',
    code: 'SCN-03',
    title: 'Equipment Stops Working',
    category: 'Technical & AV',
    severity: 'High',
    affectedResources: ['Budget (₹)', 'Crowd Hype (%)', 'Team Energy (%)'],
    description:
      'The main stage sound mixer and auditorium projector fail during pre-event testing.',
  },
  {
    id: 'mock-scn-04',
    code: 'SCN-04',
    title: 'Lower-Than-Expected Ticket Sales',
    category: 'Registrations & Crowd',
    severity: 'Moderate',
    affectedResources: ['Budget (₹)', 'Crowd Hype (%)'],
    description:
      'Mid-week student ticket registrations fall behind target, reducing expected entry revenue and audience energy.',
  },
  {
    id: 'mock-scn-05',
    code: 'SCN-05',
    title: 'Food & Refreshments Cost More',
    category: 'Hospitality & Catering',
    severity: 'Moderate',
    affectedResources: ['Budget (₹)', 'Team Energy (%)'],
    description:
      'The campus catering vendor raises lunch and snack prices because of sudden ingredient price increases.',
  },
  {
    id: 'mock-scn-06',
    code: 'SCN-06',
    title: 'Key Team Member Becomes Unavailable',
    category: 'Team & Staffing',
    severity: 'High',
    affectedResources: ['Team Energy (%)', 'Budget (₹)'],
    description:
      'The lead operations coordinator falls ill and cannot manage registration desk setup for the next few days.',
  },
  {
    id: 'mock-scn-07',
    code: 'SCN-07',
    title: 'Crowd Interest Decreases',
    category: 'Publicity & Buzz',
    severity: 'Moderate',
    affectedResources: ['Crowd Hype (%)', 'Budget (₹)'],
    description:
      'Competing weekend events in the city reduce online sign-ups and student buzz around RMK TECHFEST.',
  },
  {
    id: 'mock-scn-08',
    code: 'SCN-08',
    title: 'Last-Minute Transport Difficulties',
    category: 'Transport & Access',
    severity: 'High',
    affectedResources: ['Budget (₹)', 'Crowd Hype (%)', 'Team Energy (%)'],
    description:
      'Scheduled shuttle buses and guest speaker pickup vans face sudden route cancellations right before the event.',
  },
] as const;

export function buildInitialScenarioDescriptors(): CrisisScenarioDescriptor[] {
  return MOCK_CRISIS_CATALOG.map((item) => ({
    id: item.id,
    code: item.code,
    title: item.title,
    category: item.category,
    severity: item.severity,
    affectedResources: item.affectedResources,
    status: 'Standby',
  }));
}

/**
 * Temporary 15-day demonstration script (Day 15 down to Day 0).
 * Crises happen on 8 varied days (14, 12, 10, 8, 6, 5, 3, 1);
 * the remaining days represent routine planning, recovery, and event day.
 */
export const MOCK_DAILY_SCRIPT: readonly MockDayScriptEntry[] = [
  {
    day: 15,
    passiveChange: {
      budgetDeltaInr: -3000,
      crowdHypeDelta: 2,
      teamEnergyDelta: -1,
      summary: 'Opening-day printing, registration desk setup, and early campus word-of-mouth.',
    },
    aiDecision: {
      selectedAction: 'Launch Early-Bird Campus Teaser Campaign',
      explanation:
        'Spending a small amount on posters and digital reels on Day 15 builds early ticket momentum while the budget is full.',
      intendedObjective: 'Kick off student excitement early without straining team stamina.',
      expectedImpact: { budgetDeltaInr: -8000, crowdHypeDelta: 6, teamEnergyDelta: -2 },
      actualImpact: { budgetDeltaInr: -7500, crowdHypeDelta: 7, teamEnergyDelta: -2 },
      outcomeStatus: 'Exceeded target',
      outcomeSummary: 'Campus reels went viral across department groups for ₹500 less than planned.',
    },
  },
  {
    day: 14,
    passiveChange: {
      budgetDeltaInr: -2500,
      crowdHypeDelta: 0,
      teamEnergyDelta: -1,
      summary: 'Daily hall booking paperwork and volunteer check-in.',
    },
    crisisCode: 'SCN-01',
    crisisEstimatedImpact: {
      budgetDeltaInr: -28000,
      crowdHypeDelta: -2,
      teamEnergyDelta: -3,
      daysRemainingDelta: 0,
    },
    crisisActualImpact: {
      budgetDeltaInr: -28000,
      crowdHypeDelta: -2,
      teamEnergyDelta: -3,
      daysRemainingDelta: 0,
    },
    crisisOutcomeStatus: 'Mitigated',
    aiDecision: {
      selectedAction: 'Split Hall Hours & Negotiate Off-Peak Power Tariff',
      explanation:
        'Consolidating afternoon sessions into one wing cuts generator runtime and avoids paying full extra venue surcharges.',
      intendedObjective: 'Limit the unexpected venue bill while keeping every scheduled event running.',
      expectedImpact: { budgetDeltaInr: 6000, crowdHypeDelta: 2, teamEnergyDelta: 1 },
      actualImpact: { budgetDeltaInr: 8500, crowdHypeDelta: 3, teamEnergyDelta: 0 },
      outcomeStatus: 'Mitigated',
      outcomeSummary: 'Cut the venue surcharge from ₹28,000 to ₹19,500 (₹8,500 recovered); team spent one extra hour rearranging room slots.',
    },
    notableBudgetReason: 'Unexpected venue power surcharge mitigated via split hall schedule',
  },
  {
    day: 13,
    passiveChange: {
      budgetDeltaInr: -2000,
      crowdHypeDelta: -1,
      teamEnergyDelta: -2,
      summary: 'Routine volunteer coordination and sponsor follow-up calls.',
    },
    aiDecision: {
      selectedAction: 'Introduce Focused Team Shifts & Refreshment Breaks',
      explanation:
        'After handling the Day 14 venue issue, rotating volunteers into shorter shifts protects Team Energy before busy week two.',
      intendedObjective: 'Recover team stamina early so volunteers stay sharp for upcoming problems.',
      expectedImpact: { budgetDeltaInr: -4500, crowdHypeDelta: 1, teamEnergyDelta: 7 },
      actualImpact: { budgetDeltaInr: -4500, crowdHypeDelta: 1, teamEnergyDelta: 8 },
      outcomeStatus: 'On target',
      outcomeSummary: 'Team Energy bounced back by +8% with balanced task shifts.',
    },
  },
  {
    day: 12,
    passiveChange: {
      budgetDeltaInr: -2000,
      crowdHypeDelta: 0,
      teamEnergyDelta: -2,
      summary: 'Daily finance review and stage layout checks.',
    },
    crisisCode: 'SCN-02',
    crisisEstimatedImpact: {
      budgetDeltaInr: -45000,
      crowdHypeDelta: -6,
      teamEnergyDelta: -6,
      daysRemainingDelta: 0,
    },
    crisisActualImpact: {
      budgetDeltaInr: -45000,
      crowdHypeDelta: -6,
      teamEnergyDelta: -7,
      daysRemainingDelta: 0,
    },
    crisisOutcomeStatus: 'Mitigated',
    aiDecision: {
      selectedAction: 'Sign Two Local Tech Startups as Co-Sponsors',
      explanation:
        'Quickly offering smaller co-sponsor booths to local startups recovers most of the lost ₹45,000 sponsor money.',
      intendedObjective: 'Cover most of the sponsor funding gap without cancelling main tech events.',
      expectedImpact: { budgetDeltaInr: 25000, crowdHypeDelta: 4, teamEnergyDelta: 2 },
      actualImpact: { budgetDeltaInr: 29000, crowdHypeDelta: 5, teamEnergyDelta: 2 },
      outcomeStatus: 'Mitigated',
      outcomeSummary: 'Two startup partners signed within 24 hours, recovering ₹29,000 of the ₹45,000 loss and shrinking the net funding shortfall to ₹16,000.',
    },
    notableBudgetReason: 'Sponsor withdrawal partially covered by two replacement co-sponsors',
  },
  {
    day: 11,
    passiveChange: {
      budgetDeltaInr: -2500,
      crowdHypeDelta: 1,
      teamEnergyDelta: -2,
      summary: 'Website updates and hackathon problem-statement publishing.',
    },
    aiDecision: {
      selectedAction: 'Publish Hackathon Challenge Tracks & Student Prizes',
      explanation:
        'Sharing concrete coding challenges and cash prizes motivates student teams to register right away.',
      intendedObjective: 'Turn campus curiosity into confirmed participants.',
      expectedImpact: { budgetDeltaInr: -10000, crowdHypeDelta: 7, teamEnergyDelta: -2 },
      actualImpact: { budgetDeltaInr: -10000, crowdHypeDelta: 6, teamEnergyDelta: -2 },
      outcomeStatus: 'On target',
      outcomeSummary: 'Hackathon track announcement boosted student registrations and lifted hype by +6%.',
    },
  },
  {
    day: 10,
    passiveChange: {
      budgetDeltaInr: -2000,
      crowdHypeDelta: -1,
      teamEnergyDelta: -2,
      summary: 'Audio-visual inspection and booth wiring tests.',
    },
    crisisCode: 'SCN-03',
    crisisEstimatedImpact: {
      budgetDeltaInr: -30000,
      crowdHypeDelta: -4,
      teamEnergyDelta: -5,
      daysRemainingDelta: 0,
    },
    crisisActualImpact: {
      budgetDeltaInr: -30000,
      crowdHypeDelta: -4,
      teamEnergyDelta: -6,
      daysRemainingDelta: 0,
    },
    crisisOutcomeStatus: 'Resolved',
    aiDecision: {
      selectedAction: 'Rent Tested Backup Sound & Projector Rig',
      explanation:
        'Hiring a reliable nearby AV vendor right away prevents last-minute stage delays and protects audience confidence.',
      intendedObjective: 'Restore full main-stage audio and visuals before rehearsals begin.',
      expectedImpact: { budgetDeltaInr: 6000, crowdHypeDelta: 3, teamEnergyDelta: 2 },
      actualImpact: { budgetDeltaInr: 8500, crowdHypeDelta: 5, teamEnergyDelta: 2 },
      outcomeStatus: 'Resolved',
      outcomeSummary: 'Backup AV vendor offered a student discount, bringing the net AV cost down to ₹21,500 and fixing stage hardware cleanly.',
    },
    notableBudgetReason: 'Backup sound & projector equipment rented after AV failure',
  },
  {
    day: 9,
    passiveChange: {
      budgetDeltaInr: -1500,
      crowdHypeDelta: -1,
      teamEnergyDelta: 0,
      summary: 'Light administrative wrap-up and schedule confirmation.',
    },
    aiDecision: {
      selectedAction: 'Grant Half-Day Rest Window & Automate Check-In Forms',
      explanation:
        'Team Energy dipped to 64% after back-to-back crises. Giving volunteers time to recharge prevents burnout later.',
      intendedObjective: 'Bring Team Energy back above 70% ahead of ticket-push week.',
      expectedImpact: { budgetDeltaInr: -2500, crowdHypeDelta: 0, teamEnergyDelta: 10 },
      actualImpact: { budgetDeltaInr: -2500, crowdHypeDelta: 0, teamEnergyDelta: 11 },
      outcomeStatus: 'Exceeded target',
      outcomeSummary: 'Automated QR forms cut manual desk work and restored +11% Team Energy.',
    },
  },
  {
    day: 8,
    passiveChange: {
      budgetDeltaInr: -2000,
      crowdHypeDelta: -2,
      teamEnergyDelta: -1,
      summary: 'Mid-campaign ticket tracking and desk staffing.',
    },
    crisisCode: 'SCN-04',
    crisisEstimatedImpact: {
      budgetDeltaInr: -6000,
      crowdHypeDelta: -5,
      teamEnergyDelta: -1,
      daysRemainingDelta: 0,
    },
    crisisActualImpact: {
      budgetDeltaInr: -6500,
      crowdHypeDelta: -4,
      teamEnergyDelta: -1,
      daysRemainingDelta: 0,
    },
    crisisOutcomeStatus: 'Resolved',
    aiDecision: {
      selectedAction: 'Offer 48-Hour 4-Pack Group Pass for Partner Colleges',
      explanation:
        'Group passes make tickets affordable for friend groups, turning slow individual sign-ups into quick bulk ticket sales.',
      intendedObjective: 'Recover ticket income and push Crowd Hype back onto an upward trend.',
      expectedImpact: { budgetDeltaInr: 18000, crowdHypeDelta: 13, teamEnergyDelta: -2 },
      actualImpact: { budgetDeltaInr: 21000, crowdHypeDelta: 11, teamEnergyDelta: -2 },
      outcomeStatus: 'Exceeded target',
      outcomeSummary: 'Group passes sold out quickly across three nearby colleges, adding ₹21,000 in sales and offsetting the ₹6,500 shortfall (net +₹14,500).',
    },
    notableBudgetReason: '48-hour college group ticket pass added ₹21,000 in sales, netting +₹14,500 after the shortfall',
  },
  {
    day: 7,
    passiveChange: {
      budgetDeltaInr: -2500,
      crowdHypeDelta: -1,
      teamEnergyDelta: -2,
      summary: 'Printing event badges and confirming workshop mentors.',
    },
    aiDecision: {
      selectedAction: 'Host Live Quad Demo Booth With Mini Robotics Quiz',
      explanation:
        'Showing a live robot preview in the campus courtyard keeps student excitement growing organically at low cost.',
      intendedObjective: 'Maintain strong campus buzz going into the final seven days.',
      expectedImpact: { budgetDeltaInr: -6000, crowdHypeDelta: 4, teamEnergyDelta: -1 },
      actualImpact: { budgetDeltaInr: -5500, crowdHypeDelta: 5, teamEnergyDelta: -2 },
      outcomeStatus: 'On target',
      outcomeSummary: 'Courtyard demo drew crowds between lectures and added +5% Crowd Hype.',
    },
  },
  {
    day: 6,
    passiveChange: {
      budgetDeltaInr: -2000,
      crowdHypeDelta: 0,
      teamEnergyDelta: -2,
      summary: 'Vendor check-ins and kitchen hygiene inspection.',
    },
    crisisCode: 'SCN-05',
    crisisEstimatedImpact: {
      budgetDeltaInr: -20000,
      crowdHypeDelta: -2,
      teamEnergyDelta: -2,
      daysRemainingDelta: 0,
    },
    crisisActualImpact: {
      budgetDeltaInr: -20000,
      crowdHypeDelta: -2,
      teamEnergyDelta: -2,
      daysRemainingDelta: 0,
    },
    crisisOutcomeStatus: 'Mitigated',
    aiDecision: {
      selectedAction: 'Switch to Fixed Combo Meal Boxes & Bulk Water Dispensers',
      explanation:
        'Standardized combo boxes avoid expensive buffet overruns while still giving every guest and volunteer a warm meal.',
      intendedObjective: 'Control catering price inflation without cutting meal quality.',
      expectedImpact: { budgetDeltaInr: 4000, crowdHypeDelta: 1, teamEnergyDelta: 1 },
      actualImpact: { budgetDeltaInr: 6000, crowdHypeDelta: 1, teamEnergyDelta: 3 },
      outcomeStatus: 'Mitigated',
      outcomeSummary: 'Combo meal contract recovered ₹6,000 of the ₹20,000 price increase, leaving a ₹14,000 net cost and simpler serving.',
    },
  },
  {
    day: 5,
    passiveChange: {
      budgetDeltaInr: -1500,
      crowdHypeDelta: -1,
      teamEnergyDelta: -4,
      summary: 'Workload spike while covering missing coordinator duties.',
    },
    crisisCode: 'SCN-06',
    crisisEstimatedImpact: {
      budgetDeltaInr: -6000,
      crowdHypeDelta: 0,
      teamEnergyDelta: -2,
      daysRemainingDelta: 0,
    },
    crisisActualImpact: {
      budgetDeltaInr: -6500,
      crowdHypeDelta: 0,
      teamEnergyDelta: -2,
      daysRemainingDelta: 0,
    },
    crisisOutcomeStatus: 'Resolved',
    aiDecision: {
      selectedAction: 'Promote Two Senior Deputies & Hire Event-Week Support Staff',
      explanation:
        'Splitting the coordinator role across two trained deputies plus paid help stops the remaining team from burning out.',
      intendedObjective: 'Keep event logistics on track and protect Team Energy.',
      expectedImpact: { budgetDeltaInr: -2500, crowdHypeDelta: 0, teamEnergyDelta: 8 },
      actualImpact: { budgetDeltaInr: -2500, crowdHypeDelta: 0, teamEnergyDelta: 9 },
      outcomeStatus: 'Resolved',
      outcomeSummary: 'Shared handover worked smoothly; Team Energy recovered +9% against a -2% crisis hit, for a net +7%.',
    },
  },
  {
    day: 4,
    passiveChange: {
      budgetDeltaInr: -3000,
      crowdHypeDelta: 0,
      teamEnergyDelta: -2,
      summary: 'Booth stall carpentry, banners, and hall directional signage.',
    },
    aiDecision: {
      selectedAction: 'Open 4 Pop-Up Demo Stalls for Student Maker Clubs',
      explanation:
        'Charging a modest stall fee to campus clubs and local makers brings fresh income and adds hands-on exhibits.',
      intendedObjective: 'Rebuild a safety cash buffer before the final 3 days.',
      expectedImpact: { budgetDeltaInr: 10000, crowdHypeDelta: 2, teamEnergyDelta: -2 },
      actualImpact: { budgetDeltaInr: 11500, crowdHypeDelta: 3, teamEnergyDelta: -2 },
      outcomeStatus: 'Exceeded target',
      outcomeSummary: 'All 4 pop-up stalls booked out, adding ₹11,500 to the festival reserve.',
    },
    notableBudgetReason: 'Pop-up maker stalls added +₹11,500 to the reserve',
  },
  {
    day: 3,
    passiveChange: {
      budgetDeltaInr: -2000,
      crowdHypeDelta: -6,
      teamEnergyDelta: -2,
      summary: 'Competing weekend events caused a dip in student attention.',
    },
    crisisCode: 'SCN-07',
    crisisEstimatedImpact: {
      budgetDeltaInr: -2000,
      crowdHypeDelta: -4,
      teamEnergyDelta: -1,
      daysRemainingDelta: 0,
    },
    crisisActualImpact: {
      budgetDeltaInr: -2000,
      crowdHypeDelta: -5,
      teamEnergyDelta: -1,
      daysRemainingDelta: 0,
    },
    crisisOutcomeStatus: 'Resolved',
    aiDecision: {
      selectedAction: 'Announce Alumni Tech Panel & Live Drone Showcase',
      explanation:
        'Adding a high-interest alumni career Q&A and live drone flight brings back students who were considering other plans.',
      intendedObjective: 'Reverse the hype dip and lock in weekend attendance.',
      expectedImpact: { budgetDeltaInr: -13000, crowdHypeDelta: 13, teamEnergyDelta: -2 },
      actualImpact: { budgetDeltaInr: -12000, crowdHypeDelta: 13, teamEnergyDelta: -2 },
      outcomeStatus: 'Resolved',
      outcomeSummary: 'Social RSVPs jumped immediately after revealing the drone showcase and alumni speakers, recovering +13% hype against a -5% crisis hit (net +8%).',
    },
  },
  {
    day: 2,
    passiveChange: {
      budgetDeltaInr: -4000,
      crowdHypeDelta: 0,
      teamEnergyDelta: -4,
      summary: 'Full hall setup, stage cabling, and registration dry run.',
    },
    aiDecision: {
      selectedAction: 'Run Timed Dress Rehearsal & Provide Team Dinner',
      explanation:
        'Catching cue mistakes early saves stress tomorrow, and a hot team dinner keeps volunteer morale strong.',
      intendedObjective: 'Ensure smooth Day 0 execution while recovering volunteer energy.',
      expectedImpact: { budgetDeltaInr: -9000, crowdHypeDelta: 1, teamEnergyDelta: 8 },
      actualImpact: { budgetDeltaInr: -9500, crowdHypeDelta: 1, teamEnergyDelta: 9 },
      outcomeStatus: 'Exceeded target',
      outcomeSummary: 'Dress rehearsal wrapped ahead of schedule and boosted Team Energy by +9%.',
    },
  },
  {
    day: 1,
    passiveChange: {
      budgetDeltaInr: -2500,
      crowdHypeDelta: -2,
      teamEnergyDelta: -3,
      summary: 'Final kit packing, speaker arrivals, and gate security briefing.',
    },
    crisisCode: 'SCN-08',
    crisisEstimatedImpact: {
      budgetDeltaInr: -22000,
      crowdHypeDelta: -3,
      teamEnergyDelta: -4,
      daysRemainingDelta: 0,
    },
    crisisActualImpact: {
      budgetDeltaInr: -22000,
      crowdHypeDelta: -3,
      teamEnergyDelta: -5,
      daysRemainingDelta: 0,
    },
    crisisOutcomeStatus: 'Resolved',
    aiDecision: {
      selectedAction: 'Book Emergency Local Van Fleet & Publish Live Route Map',
      explanation:
        'Hiring backup local shuttle vans and texting clear pickup points ensures visiting students and speakers arrive on time.',
      intendedObjective: 'Guarantee reliable transport on event morning without exhausting staff.',
      expectedImpact: { budgetDeltaInr: 4000, crowdHypeDelta: 4, teamEnergyDelta: 1 },
      actualImpact: { budgetDeltaInr: 5500, crowdHypeDelta: 5, teamEnergyDelta: 1 },
      outcomeStatus: 'Resolved',
      outcomeSummary: 'Backup fleet confirmed for morning runs and a clear pickup map calmed attendee worries, cutting the transport hit from ₹22,000 to a ₹16,500 net cost.',
    },
    notableBudgetReason: 'Emergency backup shuttle fleet secured for guest and student arrival',
  },
  {
    day: 0,
    passiveChange: {
      budgetDeltaInr: -18000,
      crowdHypeDelta: 2,
      teamEnergyDelta: -8,
      summary: 'Event Day operations, stage power, certificates, and closing cleanup.',
    },
    aiDecision: {
      selectedAction: 'Maintain Live Contingency Desk & Host Volunteer Wrap-Up',
      explanation:
        'Keeping a small reserve for on-the-spot fixes lets RMK TECHFEST finish smoothly with happy attendees and surplus cash.',
      intendedObjective: 'Finish Day 0 smoothly with positive budget, high Crowd Hype, and healthy Team Energy.',
      expectedImpact: { budgetDeltaInr: -6000, crowdHypeDelta: 2, teamEnergyDelta: 5 },
      actualImpact: { budgetDeltaInr: -5500, crowdHypeDelta: 2, teamEnergyDelta: 6 },
      outcomeStatus: 'Completed successfully',
      outcomeSummary: 'RMK TECHFEST wrapped up on schedule with ₹67,500 remaining and strong crowd enthusiasm.',
    },
    notableBudgetReason: 'Final Event Day operations and closing settlement',
  },
] as const;
