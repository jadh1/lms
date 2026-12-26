/**
 * Settings read from the Convex deployment, not from .env.local.
 * Set them with `npx convex env set NAME value` (see README.md).
 */
function required(name: string, value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(
      `Missing Convex environment variable ${name}. Set it with: npx convex env set ${name} <value>`,
    );
  }
  return trimmed;
}

export function getProAccessConfig() {
  return {
    planSlug: required("CLERK_PRO_PLAN_SLUG", process.env.CLERK_PRO_PLAN_SLUG),
    features: [
      required(
        "CLERK_PRO_COURSES_FEATURE",
        process.env.CLERK_PRO_COURSES_FEATURE,
      ),
      required("CLERK_AI_TUTOR_FEATURE", process.env.CLERK_AI_TUTOR_FEATURE),
    ],
  };
}

export function getDefaultInstructor() {
  return {
    tutorName: required(
      "DEFAULT_INSTRUCTOR_NAME",
      process.env.DEFAULT_INSTRUCTOR_NAME,
    ),
    tutorTitle: required(
      "DEFAULT_INSTRUCTOR_TITLE",
      process.env.DEFAULT_INSTRUCTOR_TITLE,
    ),
  };
}
