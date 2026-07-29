import { NextRequest, NextResponse } from 'next/server';
import { runCrewExecution } from '@/lib/crewai/crew-runner';
import { PRESET_CREWS } from '@/lib/crewai/preset-crews';
import { BIDSENSE_MANAGED_AGENTS } from '@/lib/crewai/agents';
import { CrewExecutionConfig, ProcessMode } from '@/lib/crewai/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    const presetKey = body.presetKey as string | undefined;
    const process = (body.process as ProcessMode) || 'hierarchical';
    const contextData = body.contextData || {};
    const customPrompt = body.customPrompt as string | undefined;

    let crewConfig: CrewExecutionConfig;

    if (presetKey && PRESET_CREWS[presetKey]) {
      crewConfig = {
        ...PRESET_CREWS[presetKey],
        process: process || PRESET_CREWS[presetKey].process,
        contextData: {
          ...PRESET_CREWS[presetKey].contextData,
          ...contextData,
        },
      };
    } else if (customPrompt) {
      // Dynamic Crew creation based on custom prompt!
      crewConfig = {
        crewId: `custom_crew_${Date.now()}`,
        name: 'Custom Autonomous Crew Execution',
        description: customPrompt,
        process: process,
        agents: BIDSENSE_MANAGED_AGENTS,
        tasks: [
          {
            id: 'custom_task_1',
            description: `Scan and analyze requirement: "${customPrompt}"`,
            expectedOutput: 'Detailed preliminary intelligence and rate card verification.',
            agentId: 'competitor_price_monitor',
          },
          {
            id: 'custom_task_2',
            description: 'Perform Subcontractor Floor Invariant audit and calculate margin safety.',
            expectedOutput: 'Subcontractor floor audit and pricing safety report.',
            agentId: 'pricing_audit_agent',
          },
          {
            id: 'custom_task_3',
            description: 'Synthesize optimal tender bundle recommendations with PSL discount strategy.',
            expectedOutput: 'Final actionable tender strategy and pricing bundle.',
            agentId: 'bundle_optimizer',
          },
        ],
        contextData,
      };
    } else {
      // Default to full_audit preset
      crewConfig = {
        ...PRESET_CREWS.full_audit,
        process,
        contextData,
      };
    }

    const result = await runCrewExecution(crewConfig);

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      {
        success: false,
        error: errorMsg,
      },
      { status: 500 }
    );
  }
}
