import { NextRequest, NextResponse } from 'next/server';
import type { VisualizeRequest, VisualizeResponse } from '@/app/lib/types';

/**
 * Agent Layer API Route
 * 
 * Proxies visualization requests to the Python agent service.
 * This keeps the agent service internal and adds Next.js auth/validation.
 */

// Agent service URL - configure in environment
const AGENT_SERVICE_URL = process.env.AGENT_SERVICE_URL || 'http://localhost:8000';

export async function POST(request: NextRequest): Promise<NextResponse<VisualizeResponse>> {
    try {
        const body: VisualizeRequest = await request.json();

        // Validate required fields
        if (!body.prompt || !body.columnInfo || body.columnInfo.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Missing required fields: prompt and columnInfo are required',
                },
                { status: 400 }
            );
        }

        // Forward to agent service
        const agentResponse = await fetch(`${AGENT_SERVICE_URL}/api/visualize`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        if (!agentResponse.ok) {
            const errorText = await agentResponse.text();
            console.error('Agent service error:', errorText);
            return NextResponse.json(
                {
                    success: false,
                    error: `Agent service error: ${agentResponse.status}`,
                },
                { status: 502 }
            );
        }

        const data: VisualizeResponse = await agentResponse.json();
        return NextResponse.json(data);

    } catch (error) {
        console.error('Error in agent route:', error);

        // Check if it's a connection error to the agent service
        if (error instanceof TypeError && error.message.includes('fetch')) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Agent service unavailable. Make sure the agent layer is running.',
                },
                { status: 503 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
        );
    }
}

// Health check for the API route
export async function GET(): Promise<NextResponse> {
    try {
        // Check if agent service is reachable
        const healthResponse = await fetch(`${AGENT_SERVICE_URL}/health`, {
            method: 'GET',
        });

        if (healthResponse.ok) {
            return NextResponse.json({ status: 'healthy', agentService: 'connected' });
        } else {
            return NextResponse.json(
                { status: 'degraded', agentService: 'unavailable' },
                { status: 503 }
            );
        }
    } catch {
        return NextResponse.json(
            { status: 'degraded', agentService: 'unreachable' },
            { status: 503 }
        );
    }
}
