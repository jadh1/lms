/**
 * App settings. Every value comes from the environment (see .env.example).
 *
 * Next.js only exposes NEXT_PUBLIC_ variables to the browser when they are
 * written out in full, so each one is passed to the helpers by name.
 */
function required(name: string, value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(
      `Missing environment variable ${name}. Add it to .env.local (see .env.example).`,
    );
  }
  return trimmed;
}

function requiredPrice(name: string, value: string | undefined): number {
  const price = Number(required(name, value));
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error(`${name} must be a number greater than 0.`);
  }
  return price;
}

export const APP_NAME = required(
  "NEXT_PUBLIC_APP_NAME",
  process.env.NEXT_PUBLIC_APP_NAME,
);

export const DEFAULT_COURSE_THUMBNAIL_URL = required(
  "NEXT_PUBLIC_DEFAULT_COURSE_THUMBNAIL_URL",
  process.env.NEXT_PUBLIC_DEFAULT_COURSE_THUMBNAIL_URL,
);

/** Clerk Billing plan ID (cplan_...). Checkout stays disabled until it is set. */
export const PRO_PLAN_ID =
  process.env.NEXT_PUBLIC_CLERK_PRO_PLAN_ID?.trim() ?? "";

export const PRO_PLAN_SLUG = required(
  "NEXT_PUBLIC_CLERK_PRO_PLAN_SLUG",
  process.env.NEXT_PUBLIC_CLERK_PRO_PLAN_SLUG,
);

export const PRO_COURSES_FEATURE = required(
  "NEXT_PUBLIC_CLERK_PRO_COURSES_FEATURE",
  process.env.NEXT_PUBLIC_CLERK_PRO_COURSES_FEATURE,
);

export const AI_TUTOR_FEATURE = required(
  "NEXT_PUBLIC_CLERK_AI_TUTOR_FEATURE",
  process.env.NEXT_PUBLIC_CLERK_AI_TUTOR_FEATURE,
);

const PRICE_CURRENCY = required(
  "NEXT_PUBLIC_PRICE_CURRENCY",
  process.env.NEXT_PUBLIC_PRICE_CURRENCY,
);

/** Display prices. Clerk Billing charges the amount set on the plan itself. */
export const PRO_MONTHLY_PRICE = requiredPrice(
  "NEXT_PUBLIC_PRO_MONTHLY_PRICE",
  process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE,
);

export const PRO_YEARLY_PRICE = requiredPrice(
  "NEXT_PUBLIC_PRO_YEARLY_PRICE",
  process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE,
);

export function formatPrice(amount: number): string {
  const digits = Number.isInteger(amount) ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: PRICE_CURRENCY,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
}

export const YEARLY_SAVINGS =
  Math.round((PRO_MONTHLY_PRICE * 12 - PRO_YEARLY_PRICE) * 100) / 100;

function describeYearlyOffer(): string {
  if (YEARLY_SAVINGS <= 0) return "";
  const freeMonths = YEARLY_SAVINGS / PRO_MONTHLY_PRICE;
  if (!Number.isInteger(freeMonths)) {
    return `Save ${formatPrice(YEARLY_SAVINGS)} a Year`;
  }
  return `${freeMonths} ${freeMonths === 1 ? "Month" : "Months"} Free`;
}

/** For example "2 Months Free". Empty when paying yearly saves nothing. */
export const YEARLY_OFFER = describeYearlyOffer();
