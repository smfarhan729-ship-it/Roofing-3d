import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { inspectionBookingSchema } from '@/lib/estimator';

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = inspectionBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Please correct the highlighted fields.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const submittedAt = new Date().toISOString();
    const shortToken = crypto.randomBytes(3).toString('hex').toUpperCase();
    const referenceId = `VGD-${new Date().getFullYear()}-${shortToken}`;

    const bookingPayload = {
      referenceId,
      submittedAt,
      ...parsed.data,
    };

    // Optional CRM webhook forwarding (server-side only, SSRF-guarded)
    let crmSynced = false;
    const webhookUrl = process.env.CRM_WEBHOOK_URL?.trim();
    if (webhookUrl && isSafeWebhookUrl(webhookUrl)) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: 'roof_inspection.requested',
            payload: bookingPayload,
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        crmSynced = res.ok;
      } catch {
        crmSynced = false;
      }
    }

    return NextResponse.json(
      {
        ok: true,
        crmSynced,
        booking: {
          referenceId,
          fullName: parsed.data.fullName,
          preferredDate: parsed.data.preferredDate,
          serviceNeeded: parsed.data.serviceNeeded,
          estimateSummary: parsed.data.estimateSummary || undefined,
          submittedAt,
        },
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to process booking request. Please try again.' },
      { status: 400 },
    );
  }
}
