import type { DashboardSectionMeta, SimulationStatusInfo } from '../types/dashboard';

export const DASHBOARD_SECTIONS: readonly DashboardSectionMeta[] = [
  {
    id: 'overview',
    index: '01',
    navLabel: 'Overview',
    title: 'Budget Overview',
    subtitle:
      'See how much money is available, how excited the crowd is, how the team is doing, and how many days are left.',
    accentTone: 'champagne',
  },
  {
    id: 'ai-monitor',
    index: '02',
    navLabel: 'AI Monitor',
    title: 'AI Event Manager',
    subtitle:
      'See what the AI Event Manager is doing, the event numbers it checks, what it decided to do and why, and what we expect to happen.',
    accentTone: 'mauve',
  },
  {
    id: 'crises',
    index: '03',
    navLabel: 'Crises',
    title: 'Crisis Generator & Crisis Management',
    subtitle:
      'Watch unexpected problems created during the 15-day simulation, see how they affect resources, and check past crises.',
    accentTone: 'amber',
  },
  {
    id: 'timeline',
    index: '04',
    navLabel: 'Timeline',
    title: 'Simulation Timeline',
    subtitle:
      'Follow the 15-day simulation day by day from Day 15 down to Day 0, including events, money and energy changes, and the final result.',
    accentTone: 'blush',
  },
  {
    id: 'analytics',
    index: '05',
    navLabel: 'Analytics',
    title: 'Simulation Results',
    subtitle:
      'Clear charts showing how money, Crowd Hype, and Team Energy changed over time, plus Expected Impact vs. Actual Impact and Performance Metrics.',
    accentTone: 'plum',
  },
  {
    id: 'controls',
    index: '06',
    navLabel: 'Controls',
    title: 'Simulation Controls & Final Event Report',
    subtitle:
      'Start, pause, resume, or reset the 15-day simulation, and view the Final Event Report after the simulation ends.',
    accentTone: 'champagne',
  },
] as const;

export const INITIAL_SIMULATION_STATUS: SimulationStatusInfo = {
  state: 'standby',
  label: 'Ready',
  detail: 'Waiting to start',
};
