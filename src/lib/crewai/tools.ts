import { services, Service } from '@/lib/services-catalog';
import { calculateBundlePrice, calculateSimulator, applyPSLDiscount, PSLTier } from '@/lib/pricing-engine';

export interface ExecutableTool {
  name: string;
  description: string;
  execute: (args: Record<string, unknown>) => Promise<Record<string, unknown>> | Record<string, unknown>;
}

export const CREW_TOOLS: Record<string, ExecutableTool> = {
  query_service_catalog: {
    name: 'query_service_catalog',
    description: 'Query BidSense service catalog by category, service ID, or search query.',
    execute: (args) => {
      const category = args.category as string | undefined;
      const search = args.search as string | undefined;
      const id = args.id as string | undefined;

      let filtered: Service[] = [...services];
      if (id) {
        filtered = filtered.filter(s => s.id === id);
      }
      if (category) {
        filtered = filtered.filter(s => s.category.toLowerCase().includes(category.toLowerCase()));
      }
      if (search) {
        filtered = filtered.filter(s => 
          s.name.toLowerCase().includes(search.toLowerCase()) || 
          s.desc.toLowerCase().includes(search.toLowerCase())
        );
      }

      return {
        totalFound: filtered.length,
        services: filtered.map(s => ({
          id: s.id,
          name: s.name,
          category: s.category,
          price: s.price,
          floor: s.floor,
          ai_cost: s.ai_cost,
          manual_cost: s.manual_cost,
          displacementRatio: `${(s.displacement * 100).toFixed(1)}%`,
          hil: s.hil ? 'Human-in-Loop' : 'AI-Only',
        })),
      };
    },
  },

  check_subcontractor_floor_invariant: {
    name: 'check_subcontractor_floor_invariant',
    description: 'Audit service selections to verify subcontractor floor invariant is 100% protected.',
    execute: (args) => {
      const serviceIds = (args.serviceIds as string[]) || [];
      const pslTier = (args.pslTier as PSLTier) || 'A';
      
      const targetServices = serviceIds.length > 0 
        ? services.filter(s => serviceIds.includes(s.id))
        : services;

      const auditResults = targetServices.map(s => {
        const discountedPrice = applyPSLDiscount(s.price, pslTier, s);
        const floorIntact = discountedPrice >= s.floor;
        const margin = discountedPrice - s.floor;
        const marginPercent = discountedPrice > 0 ? (margin / discountedPrice) * 100 : 0;

        return {
          id: s.id,
          name: s.name,
          listPrice: s.price,
          pslTier,
          discountedPrice,
          protectedFloor: s.floor,
          floorIntact,
          ownerMargin: Math.max(0, margin),
          marginPercent: marginPercent.toFixed(1) + '%',
        };
      });

      const failed = auditResults.filter(r => !r.floorIntact);

      return {
        overallStatus: failed.length === 0 ? 'PASS' : 'FAIL',
        totalChecked: auditResults.length,
        passedCount: auditResults.length - failed.length,
        failedCount: failed.length,
        violations: failed,
        auditSummary: failed.length === 0 
          ? 'Subcontractor floor invariant fully protected across all checked services.' 
          : `WARNING: ${failed.length} services breach protected subcontractor floor!`,
      };
    },
  },

  calculate_bundle_pricing: {
    name: 'calculate_bundle_pricing',
    description: 'Calculates total bundle price, PSL discounts, floor costs, AI displacement, and profit margins.',
    execute: (args) => {
      const serviceIds = (args.serviceIds as string[]) || ['compliance-baseline', 'ai-win-theme', 'ai-bid-draft'];
      const targetServices = services.filter(s => serviceIds.includes(s.id));

      const pricing = calculateBundlePrice(targetServices.length > 0 ? targetServices : services.slice(0, 3));
      const simulator = calculateSimulator({
        payingSMEs: 40,
        activeC2Partners: 1,
        enterpriseTransformations: 1,
        smeAccelerators: 3,
      });

      return {
        selectedServicesCount: targetServices.length || 3,
        grossPrice: pricing.normalTotal,
        bundleDiscountPercent: (pricing.discountRate * 100).toFixed(1) + '%',
        finalClientPrice: pricing.finalPrice,
        protectedSubcontractorFloor: pricing.subcontractorFloorTotal,
        netOwnerMargin: pricing.discountedMargin,
        floorIntact: pricing.subcontractorFloorIntact,
        simulatedEbitdaNetProfit: simulator.ebitdaNetCashProfit,
        retainedMarginPercent: simulator.retainedNetMarginPercent.toFixed(1) + '%',
      };
    },
  },

  get_uk_market_day_rates: {
    name: 'get_uk_market_day_rates',
    description: 'Retrieve current UK market day rates, HMCTS Grade A solicitor rates, and APMP benchmarks.',
    execute: () => {
      return {
        effectiveDate: '2026-07-29',
        source: 'HMCTS GHR, Bid Solutions 2025/2026, CIPD & APMP Benchmarks',
        rates: {
          'Bid Writer': { dayRate: 602, hourlyRate: 75.25, benchmarkSource: 'Bid Solutions 2025' },
          'Bid Manager': { dayRate: 659, hourlyRate: 82.38, benchmarkSource: 'Bid Solutions 2025' },
          'Proposal Manager': { dayRate: 784, hourlyRate: 98.00, benchmarkSource: 'Bid Solutions 2025' },
          'APMP Practitioner Consultant': { dayRate: 1000, hourlyRate: 125.00, benchmarkSource: 'Market Rate 2026' },
          'Procurement Solicitor (Grade A)': { dayRate: 2360, hourlyRate: 295.00, benchmarkSource: 'HMCTS GHR 2026' },
          'Carbon Consultant (PPN 06/21)': { dayRate: 1200, hourlyRate: 150.00, benchmarkSource: 'Green Business 2026' },
          'Employment Lawyer (TUPE)': { dayRate: 1200, hourlyRate: 150.00, benchmarkSource: 'CIPD 2026' },
        },
      };
    },
  },

  audit_pa23_procurement_breach: {
    name: 'audit_pa23_procurement_breach',
    description: 'Analyze tender rejection feedback under UK Procurement Act 2023 (PA23) s.51/s.57-64 for legal challenge grounds.',
    execute: (args) => {
      const feedbackText = (args.feedbackText as string) || 'Evaluator stated methodology score was reduced due to lack of local social value details, despite TOMs submission.';
      
      const containsSocialValueIssue = feedbackText.toLowerCase().includes('social value') || feedbackText.toLowerCase().includes('toms');
      const containsScoringDiscrepancy = feedbackText.toLowerCase().includes('score') || feedbackText.toLowerCase().includes('reduced') || feedbackText.toLowerCase().includes('methodology');

      return {
        analyzedClause: 'UK Procurement Act 2023 s.51 & s.57-64',
        proceduralBreachIdentified: containsScoringDiscrepancy || containsSocialValueIssue,
        breachType: containsSocialValueIssue ? 'PPN 06/20 Scoring Evaluation Deviation' : 's.51 PA23 Evaluator Scoring Inconsistency',
        legalChallengeStandstillWindowDays: 10,
        statutoryAction: 'File Disqualification Defence Pack under s.51(3) PA23 to trigger automatic procurement suspension',
        recommendedServices: ['standstill-interception-brief', 'disqualification-defence'],
        briefFeeCreditAvailable: '£499 fee credited in full against £2,499 defence pack',
      };
    },
  },

  analyze_competitor_pricing: {
    name: 'analyze_competitor_pricing',
    description: 'Benchmark BidSense service pricing vs Glaxton, AutogenAI, Loopio, and TenderVera.',
    execute: () => {
      return {
        timestamp: '2026-07-29',
        competitorComparison: [
          {
            competitor: 'Glaxton',
            service: 'Enterprise Readiness & Framework Applications',
            competitorPrice: 28000,
            bidSensePrice: 2499,
            bidSenseProduct: 'SME Enterprise Readiness Accelerator (SVC-036)',
            savingsForSME: 25501,
            savingsPercent: '91.1%',
          },
          {
            competitor: 'Glaxton',
            service: 'Enterprise Programme Advisory',
            competitorPrice: 85000,
            bidSensePrice: 12999,
            bidSenseProduct: 'Enterprise Strategic Transformation (SVC-028)',
            savingsForSME: 72001,
            savingsPercent: '84.7%',
          },
          {
            competitor: 'AutogenAI',
            service: 'Enterprise Annual Seat License',
            competitorPrice: 12000,
            bidSensePrice: 499,
            bidSenseProduct: 'PSL Partner Seat (SVC-033) [Monthly]',
            savingsForSME: 6012,
            savingsPercent: '50.1%',
          },
          {
            competitor: 'Loopio',
            service: 'Enterprise RFP Platform Subscription',
            competitorPrice: 45000,
            bidSensePrice: 1188,
            bidSenseProduct: 'Bid Library Subscription (£99/mo)',
            savingsForSME: 43812,
            savingsPercent: '97.4%',
          },
        ],
      };
    },
  },

  evaluate_enterprise_readiness: {
    name: 'evaluate_enterprise_readiness',
    description: 'Evaluate SME readiness for major NHS, CCS, and G-Cloud multi-lot frameworks.',
    execute: (args) => {
      const pslTier = (args.pslTier as string) || 'A';
      return {
        frameworkTargets: ['CCS RM6187', 'NHS Digital Outcomes', 'G-Cloud 14'],
        pslTier,
        readinessScore: '88/100',
        keyRequirements: {
          'PPN 06/21 Carbon Reduction Plan': 'Required (£129 via SVC-013)',
          'PPN 06/20 Social Value TOMs': 'Required (£99 via SVC-014)',
          'ISO 27001 Pre-Audit Mapping': 'Recommended (£1,999 via SVC-005)',
          'Subcontractor Floor Guarantee': 'Verified (£0 risk)',
        },
        recommendedPath: 'Enterprise Readiness Accelerator (SVC-036) -> PSL Partner Seat',
      };
    },
  },
};
