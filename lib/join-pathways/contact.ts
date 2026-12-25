export const GUIDED_ONBOARDING_URL = "https://www.checkid.io/api/onboarding";

export interface GuidedOnboardingRequest {
  readonly email: string;
  readonly path: "cio" | "executive";
  readonly answers?: string | undefined;
}

/** Sends a visitor's own email address to CheckID, only when they ask. */
export async function requestGuidedOnboarding(
  request: GuidedOnboardingRequest
): Promise<void> {
  const response = await fetch(GUIDED_ONBOARDING_URL, {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    throw new Error(`Guided onboarding answered ${response.status}`);
  }
}
