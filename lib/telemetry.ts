type TelemetryContext = Record<string, string | number | boolean | undefined>;

interface SentryLike {
  captureException?: (error: unknown, context?: { extra?: TelemetryContext }) => void;
  addBreadcrumb?: (crumb: { category: string; message: string; data?: TelemetryContext }) => void;
}

function getSentry(): SentryLike | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { Sentry?: SentryLike }).Sentry;
}

export function captureException(error: unknown, context?: TelemetryContext): void {
  const sentry = getSentry();
  if (sentry?.captureException) {
    sentry.captureException(error, { extra: context });
    return;
  }
  if (process.env.NODE_ENV !== 'production') {
    console.warn('[King of Roofing Telemetry]', error, context ?? {});
  }
}

export function trackEvent(name: string, data?: TelemetryContext): void {
  const sentry = getSentry();
  if (sentry?.addBreadcrumb) {
    sentry.addBreadcrumb({
      category: 'user.interaction',
      message: name,
      data,
    });
  }
}
