import { NextRequest, NextResponse } from 'next/server';
import { calculateRoofEstimate, quoteRequestSchema } from '@/lib/estimator';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = quoteRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Invalid quote parameters',
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const estimate = calculateRoofEstimate(parsed.data);

    return NextResponse.json(
      {
        ok: true,
        estimate,
        calculatedAt: new Date().toISOString(),
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to parse quote request payload.' },
      { status: 400 },
    );
  }
}
