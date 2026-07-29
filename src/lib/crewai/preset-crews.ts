import { CrewExecutionConfig } from './types';
import { BIDSENSE_MANAGED_AGENTS } from './agents';

export const PRESET_CREWS: Record<string, CrewExecutionConfig> = {
  full_audit: {
    crewId: 'full_audit_crew',
    name: 'Full Tender Pricing & Compliance Audit Crew',
    description: 'Comprehensive 4-agent audit verifying UK market day rates, subcontractor floor protection, PSL volume discounts, and PA23/PPN statutory compliance.',
    process: 'hierarchical',
    managerAgentId: 'crew_manager',
    agents: [
      BIDSENSE_MANAGED_AGENTS[1], // Market Rate Watcher
      BIDSENSE_MANAGED_AGENTS[2], // Pricing Audit Agent
      BIDSENSE_MANAGED_AGENTS[3], // Bundle Optimizer
      BIDSENSE_MANAGED_AGENTS[4], // Regulatory Change Radar
    ],
    tasks: [
      {
        id: 'task_market_check',
        description: 'Verify current UK market day rates (HMCTS Grade A, Bid Solutions, APMP) and cross-reference against BidSense catalog floors.',
        expectedOutput: 'UK Market day-rate benchmark comparison table and floor validation statement.',
        agentId: 'market_rate_watcher',
      },
      {
        id: 'task_floor_audit',
        description: 'Audit service catalog and selected bundle to verify 100% subcontractor floor protection invariant (discounted price >= floor).',
        expectedOutput: 'Subcontractor Floor Invariant Audit report detailing overall status (PASS/FAIL) and margin breakdown.',
        agentId: 'pricing_audit_agent',
      },
      {
        id: 'task_bundle_opt',
        description: 'Calculate optimal PSL tier discount strategy and net owner margins for the selected services.',
        expectedOutput: 'Optimized bundle pricing breakdown including gross price, PSL tier discount, client savings, and annual net profit.',
        agentId: 'bundle_optimizer',
      },
      {
        id: 'task_reg_check',
        description: 'Check UK Procurement Act 2023 (PA23), PPN 06/21 (Carbon Reduction), and PPN 06/20 (Social Value) compliance requirements.',
        expectedOutput: 'Statutory compliance readiness assessment with recommended mandatory service inclusions.',
        agentId: 'regulatory_change_radar',
      },
    ],
  },

  competitor_intelligence: {
    crewId: 'competitor_intel_crew',
    name: 'Competitor Threat & Pricing Intelligence Crew',
    description: '3-agent competitive intelligence crew evaluating Glaxton, AutogenAI, and Loopio pricing strategies to formulate winning counter-bids.',
    process: 'sequential',
    agents: [
      BIDSENSE_MANAGED_AGENTS[0], // Competitor Price Monitor
      BIDSENSE_MANAGED_AGENTS[1], // Market Rate Watcher
      BIDSENSE_MANAGED_AGENTS[3], // Bundle Optimizer
    ],
    tasks: [
      {
        id: 'task_comp_scan',
        description: 'Analyze rival consultancy price points (Glaxton Enterprise, AutogenAI seats, Loopio RFP software).',
        expectedOutput: 'Detailed competitor comparison matrix with price differentials and SME cost-saving opportunities.',
        agentId: 'competitor_price_monitor',
      },
      {
        id: 'task_rate_benchmark',
        description: 'Compare competitor rate cards against Bid Solutions 2025/2026 UK market standards.',
        expectedOutput: 'Market day-rate baseline report proving zero-capital pricing advantages.',
        agentId: 'market_rate_watcher',
      },
      {
        id: 'task_counter_pricing',
        description: 'Formulate an unbeatable SME counter-pricing package that preserves 100% subcontractor floor protection while undercutting incumbents by 70%+',
        expectedOutput: 'Counter-pricing bundle proposal with ROI statement and PSL partner referral structure.',
        agentId: 'bundle_optimizer',
      },
    ],
  },

  pa23_standstill_challenge: {
    crewId: 'pa23_challenge_crew',
    name: 'PA23 Standstill Challenge & Defence Crew',
    description: '3-agent high-stakes legal crew analyzing tender rejection scores under PA23 section 51 to file automatic standstill procurement suspensions.',
    process: 'hierarchical',
    managerAgentId: 'crew_manager',
    agents: [
      BIDSENSE_MANAGED_AGENTS[4], // Regulatory Change Radar
      BIDSENSE_MANAGED_AGENTS[2], // Pricing Audit Agent
      BIDSENSE_MANAGED_AGENTS[5], // Enterprise Programme Monitor
    ],
    tasks: [
      {
        id: 'task_pa23_scan',
        description: 'Analyze tender rejection feedback for evaluator scoring inconsistencies under PA23 s.51 and PPN 06/20 Social Value rules.',
        expectedOutput: 'PA23 procedural breach analysis report highlighting legal challenge grounds.',
        agentId: 'regulatory_change_radar',
      },
      {
        id: 'task_standstill_window',
        description: 'Audit 10-day statutory standstill window, fee credit eligibility (£499 Standstill Brief credited toward £2,499 Defence Pack), and legal risk.',
        expectedOutput: 'Standstill window action plan and fee credit calculation.',
        agentId: 'pricing_audit_agent',
      },
      {
        id: 'task_defence_pack',
        description: 'Assemble Disqualification Defence Pack and prepare formal solicitor challenge notice under s.51(3) PA23 to suspend award.',
        expectedOutput: 'Formal legal challenge dossier and procurement suspension notice summary.',
        agentId: 'enterprise_programme_monitor',
      },
    ],
  },
};
