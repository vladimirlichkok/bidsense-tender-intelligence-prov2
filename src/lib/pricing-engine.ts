import { Service } from './services-catalog';

export interface BundleCalculation {
  normalTotal: number;
  subcontractorFloorTotal: number;
  aiCostTotal: number;
  marginPool: number;
  discountRate: number;
  discountedMargin: number;
  finalPrice: number;
  clientSavings: number;
  clientSavingsPercent: number;
  subcontractorFloorIntact: boolean;
}

export interface ServiceBreakdown {
  serviceId: string;
  serviceName: string;
  price: number;
  floor: number;
  aiCost: number;
  ownerPayout: number;
  ownerMarginPercent: number;
  isHumanInLoop: boolean;
}

// Formula 1: T&M Displacement Pricing
// Price = (Manual Hours * Hourly Rate) * (1 - Displacement) + AI Cost
// This is already baked into the service prices, but we expose the calculation
export function calculateTMDisplacement(
  manualCost: number,
  displacement: number,
  aiCost: number
): number {
  const humanCostRemaining = manualCost * (1 - displacement);
  return humanCostRemaining + aiCost;
}

// Formula 2: Value-Anchored Pricing
// Price = CompetitorPrice * (1 - ClientSideDiscount + WinThemePremium)
// Already baked into prices, exposed for transparency
export function calculateValueAnchored(
  competitorPrice: number,
  clientSideDiscount: number,
  winThemePremium: number
): number {
  return competitorPrice * (1 - clientSideDiscount + winThemePremium);
}

// Formula 3: Subcontractor-Floor-Protected Bundle Pricing
// Final Price = Floor + AICost + (MarginPool * (1 - DiscountRate))
export function calculateBundlePrice(services: Service[]): BundleCalculation {
  const normalTotal = services.reduce((sum, s) => sum + s.price, 0);
  const subcontractorFloorTotal = services.reduce((sum, s) => sum + s.floor, 0);
  const aiCostTotal = services.reduce((sum, s) => sum + s.ai_cost, 0);
  const marginPool = normalTotal - subcontractorFloorTotal - aiCostTotal;

  // Bundle discount tiers
  const count = services.length;
  let discountRate = 0;
  if (count >= 8) discountRate = 0.25;
  else if (count >= 6) discountRate = 0.20;
  else if (count >= 4) discountRate = 0.15;
  else if (count >= 2) discountRate = 0.10;

  const discountedMargin = marginPool * (1 - discountRate);
  const finalPrice = subcontractorFloorTotal + aiCostTotal + discountedMargin;
  const clientSavings = normalTotal - finalPrice;
  const clientSavingsPercent = normalTotal > 0 ? (clientSavings / normalTotal) * 100 : 0;

  // Invariant check: subcontractor floor must remain intact
  const subcontractorFloorIntact = Math.abs(subcontractorFloorTotal - services.reduce((sum, s) => sum + s.floor, 0)) < 0.01;

  return {
    normalTotal,
    subcontractorFloorTotal,
    aiCostTotal,
    marginPool,
    discountRate,
    discountedMargin,
    finalPrice,
    clientSavings,
    clientSavingsPercent,
    subcontractorFloorIntact,
  };
}

// PSL Tier Discounts (applied to BidSense margin only)
export const PSL_MULTIPLIERS = {
  A: 1.00,  // Pilot
  B: 0.92,  // C1 Starter
  C1: 0.85, // C1 Pro
  C2: 0.78, // Enterprise Partner
  C3: 0.70, // White-Label Reseller
} as const;

export type PSLTier = keyof typeof PSL_MULTIPLIERS;

export function applyPSLDiscount(price: number, tier: PSLTier, service: Service): number {
  const marginComponent = price - service.floor - service.ai_cost;
  const discountedMargin = marginComponent * PSL_MULTIPLIERS[tier];
  return service.floor + service.ai_cost + discountedMargin;
}

// Service breakdown for transparency
export function getServiceBreakdown(service: Service): ServiceBreakdown {
  const ownerPayout = service.price - service.floor - service.ai_cost;
  const ownerMarginPercent = service.price > 0 ? (ownerPayout / service.price) * 100 : 0;

  return {
    serviceId: service.id,
    serviceName: service.name,
    price: service.price,
    floor: service.floor,
    aiCost: service.ai_cost,
    ownerPayout,
    ownerMarginPercent,
    isHumanInLoop: service.hil,
  };
}

// Invariant check - runs on every calculation
export function invariantCheck(calculation: BundleCalculation): boolean {
  if (!calculation.subcontractorFloorIntact) {
    throw new Error('SUB-CONTRACTOR FLOOR VIOLATED: Professionals must receive full market rate for actual hours worked');
  }
  if (calculation.discountRate < 0 || calculation.discountRate > 0.30) {
    throw new Error('BUNDLE DISCOUNT OUT OF BOUNDS: Must be 0-30%');
  }
  if (calculation.finalPrice < calculation.subcontractorFloorTotal + calculation.aiCostTotal) {
    throw new Error('FINAL PRICE BELOW FLOOR: Cannot discount below subcontractor floor + AI costs');
  }
  return true;
}

// EBITDA Simulation Types
export interface SimulatorInputs {
  payingSMEs: number;           // 5-200
  activeC2Partners: number;     // 0-10
  enterpriseTransformations: number; // 0-15
  smeAccelerators: number;      // 0-50
}

export interface SimulatorOutputs {
  grossRevenue: number;
  subcontractorPayouts: number;
  aiComputeCosts: number;
  operatingExpenses: number;
  ebitdaNetCashProfit: number;
  retainedNetMarginPercent: number;
  harareBaselineMultiplier: number;
}

export function calculateSimulator(inputs: SimulatorInputs): SimulatorOutputs {
  // SME Revenue: Each SME yields £800/yr average
  // Direct sub-floor cost £75/yr, AI cost £12/yr
  const smeRevenue = inputs.payingSMEs * 800;
  const smeSubFloor = inputs.payingSMEs * 75;
  const smeAiCost = inputs.payingSMEs * 12;

  // C2 Partners: Each pays £4,999/mo = £59,988/yr
  // Shared manager floor £1,500/mo = £18,000/yr, AI cost £200/mo = £2,400/yr
  const c2Revenue = inputs.activeC2Partners * 59988;
  const c2SubFloor = inputs.activeC2Partners * 18000;
  const c2AiCost = inputs.activeC2Partners * 2400;

  // Enterprise Transformations: £12,999 once-off
  // Subcontractor floor £8,000, AI cost £500
  const etRevenue = inputs.enterpriseTransformations * 12999;
  const etSubFloor = inputs.enterpriseTransformations * 8000;
  const etAiCost = inputs.enterpriseTransformations * 500;

  // SME Accelerators: £2,499 once-off
  // Subcontractor floor £1,000, AI cost £100
  const accRevenue = inputs.smeAccelerators * 2499;
  const accSubFloor = inputs.smeAccelerators * 1000;
  const accAiCost = inputs.smeAccelerators * 100;

  const grossRevenue = smeRevenue + c2Revenue + etRevenue + accRevenue;
  const subcontractorPayouts = smeSubFloor + c2SubFloor + etSubFloor + accSubFloor;
  const aiComputeCosts = smeAiCost + c2AiCost + etAiCost + accAiCost;

  // Operating Expenses tiers
  let operatingExpenses = 1500;
  if (grossRevenue >= 300000) operatingExpenses = 4000;
  else if (grossRevenue >= 50000) operatingExpenses = 2400;

  const ebitdaNetCashProfit = grossRevenue - subcontractorPayouts - aiComputeCosts - operatingExpenses;
  const retainedNetMarginPercent = grossRevenue > 0 ? (ebitdaNetCashProfit / grossRevenue) * 100 : 0;

  // Harare baseline: £1,500/year (≈ $180/month)
  const harareBaselineMultiplier = ebitdaNetCashProfit / 1500;

  return {
    grossRevenue,
    subcontractorPayouts,
    aiComputeCosts,
    operatingExpenses,
    ebitdaNetCashProfit,
    retainedNetMarginPercent,
    harareBaselineMultiplier,
  };
}

// Preset scenarios
export const SIMULATOR_PRESETS = {
  conservative: {
    payingSMEs: 15,
    activeC2Partners: 0,
    enterpriseTransformations: 0,
    smeAccelerators: 1,
  },
  base: {
    payingSMEs: 40,
    activeC2Partners: 1,
    enterpriseTransformations: 1,
    smeAccelerators: 3,
  },
  upside: {
    payingSMEs: 100,
    activeC2Partners: 2,
    enterpriseTransformations: 3,
    smeAccelerators: 6,
  },
} as const;