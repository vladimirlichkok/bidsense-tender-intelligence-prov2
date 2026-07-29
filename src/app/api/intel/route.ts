import { NextResponse } from 'next/server';

// Mock Multi-Agent Pipeline Data
// Simulates the 6-agent decentralized intelligence pipeline
// that writes signed knowledge packages to /data/bidsense/

export async function GET() {
  // In production, these would be read from Cloudflare R2 / KV
  // Signed knowledge packages v1.0 with SHA-256 verification
  const mockIntel = {
    version: '1.0',
    timestamp: new Date().toISOString(),
    signedBy: 'BidSense-MultiAgent-Pipeline',
    packages: {
      'competitor-intel/prices.table': {
        description: 'Glaxton/AutogenAI/Loopio pricing shifts',
        lastUpdated: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        hash: 'sha256:a1b2c3d4e5f67890...',
        data: [
          { competitor: 'Glaxton', service: 'Framework Application', price: 28000, url: 'https://glaxtons.co.uk/pricing', timestamp: '2026-07-15' },
          { competitor: 'Glaxton', service: 'Enterprise Programme', price: 85000, url: 'https://glaxtons.co.uk/enterprise', timestamp: '2026-07-15' },
          { competitor: 'AutogenAI', service: 'Enterprise Seat', price: 12000, url: 'https://autogen.ai/pricing', timestamp: '2026-07-14' },
          { competitor: 'Loopio', service: 'Enterprise Platform', price: 45000, url: 'https://loopio.com/pricing', timestamp: '2026-07-14' },
          { competitor: 'TenderVera', service: 'Premium', price: 3499, url: 'https://tendervera.co.uk/pricing', timestamp: '2026-07-13' },
          { competitor: 'SwiftBid', service: 'Premium', price: 749, url: 'https://swiftbid.co.uk/pricing', timestamp: '2026-07-13' },
        ],
        status: 'ACTIVE',
      },
      'market-rates/rates.table': {
        description: 'HMCTS GHR, Bid Solutions, CIPD, APMP rate cards',
        lastUpdated: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        hash: 'sha256:f6e5d4c3b2a19087...',
        data: {
          'Bid Writer': { dayRate: 602, hourly: 75.25, source: 'Bid Solutions 2025' },
          'Bid Manager': { dayRate: 659, hourly: 82.38, source: 'Bid Solutions 2025' },
          'Proposal Manager': { dayRate: 784, hourly: 98.00, source: 'Bid Solutions 2025' },
          'Bid Coordinator': { dayRate: 475, hourly: 59.38, source: 'Bid Solutions 2025' },
          'APMP Practitioner': { dayRate: 1000, hourly: 125.00, source: 'Market rate 2026' },
          'Procurement Solicitor (Grade A)': { dayRate: 2360, hourly: 295.00, source: 'HMCTS GHR 2026' },
          'Carbon Consultant': { dayRate: 1200, hourly: 150.00, source: 'Green Business 2026' },
          'HR/Employment Consultant': { dayRate: 1200, hourly: 150.00, source: 'CIPD 2026' },
        },
        status: 'ACTIVE',
      },
      'pricing-audit/status': {
        description: 'All catalog prices pass subcontractorFloorIntact === true',
        lastRun: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        hash: 'sha256:9081726354a1b2c3...',
        data: {
          totalServicesChecked: 28,
          passed: 28,
          failed: 0,
          driftPercent: 0,
          invariantChecks: {
            subcontractorFloorIntact: true,
            bundleDiscountBounds: true,
            finalPriceAboveFloor: true,
          },
        },
        status: 'PASS',
      },
      'bundle-optim/recommendations': {
        description: 'New bundle recommendations from purchase patterns',
        lastUpdated: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        hash: 'sha256:d4c3b2a190817263...',
        data: {
          recommendations: [
            { bundle: 'Enterprise Ready', components: ['enterprise-readiness-accelerator', 'evidence-mapping', 'crp-generator', 'social-value-narrative', 'compliance-diary'], confidence: 0.92 },
            { bundle: 'PSL Enterprise Transformation', components: ['psl-enterprise-partner-c2', 'enterprise-strategic-transformation'], confidence: 0.88 },
          ],
          deprecated: [],
        },
        status: 'STABLE',
      },
      'regulatory/changes': {
        description: 'PPN tracker, PA23 commencement, legislation.gov.uk',
        lastUpdated: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        hash: 'sha256:c3b2a19081726354...',
        data: [
          { regulation: 'PPN 06/21', change: 'Carbon Reduction Plan mandatory for £5M+ central gov contracts', impact: 'HIGH', affectedServices: ['crp-generator'], date: '2026-04-01' },
          { regulation: 'PPN 06/20', change: 'Social Value minimum 10% weighting on all central gov', impact: 'HIGH', affectedServices: ['social-value-narrative'], date: '2026-04-01' },
          { regulation: 'PA23', change: 's.51 automatic standstill on challenge', impact: 'HIGH', affectedServices: ['standstill-interception-brief', 'disqualification-defence'], date: '2026-02-26' },
        ],
        status: 'ACTIVE',
      },
      'enterprise-programme/intel': {
        description: 'Glaxton enterprise programme pricing, public sector framework awards',
        lastUpdated: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        hash: 'sha256:b2a19081726354c3...',
        data: {
          competitors: [
            { name: 'Glaxton', tier: 'Enterprise Programme', priceRange: '35000-150000', winRate: 0.68, avgDuration: '4.5 months' },
            { name: 'AutogenAI', tier: 'Enterprise', priceRange: '42000-144000/yr', winRate: 0.45, avgDuration: '12 months' },
            { name: 'Loopio', tier: 'Enterprise', priceRange: '16000-200000/yr', winRate: 0.38, avgDuration: '12 months' },
          ],
          pslPipeline: [
            { psl: 'Partner A', opportunity: 'NHS Digital Framework', value: 85000, stage: 'negotiation' },
            { psl: 'Partner B', opportunity: 'CCS RM6187', value: 120000, stage: 'proposal' },
          ],
        },
        status: 'ACTIVE',
      },
    },
  };

  return NextResponse.json(mockIntel, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}