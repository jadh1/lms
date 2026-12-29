# Course platform

An online course platform with video lessons, written notes, quizzes, progress tracking, paid plans and an AI tutor. Built with Next.js, Convex, Clerk and Mux.

**New here?** Follow [Installation](#installation) from top to bottom. You will have the site running on your computer with sample courses. Payments, video uploads and AI answers are optional and can be added later.

## Contents

- **Get started:** [Requirements](#requirements) · [Installation](#installation) · [Optional features](#optional-features) · [Troubleshooting](#troubleshooting)
- **Use it:** [What it does](#what-it-does) · [Who can see what](#who-can-see-what) · [Manage courses](#manage-courses) · [AI tutor](#ai-tutor)
- **Develop it:** [Tech stack](#tech-stack) · [Commands](#commands) · [Environment variables](#environment-variables) · [Project structure](#project-structure) · [Data model](#data-model) · [AI assistant files](#ai-assistant-files)
- **Run it live:** [Deploy to production](#deploy-to-production) · [Known limits](#known-limits)

## What it does

| Page | Purpose | Access |
| --- | --- | --- |
| `/` | Landing page | Everyone |
| `/courses` | Catalog with search, tier and category filters | Everyone |
| `/courses/[slug]` | Course details, curriculum and enrollment | Everyone; enrolling needs an account |
| `/courses/[slug]/lessons/[lessonSlug]` | Video, notes and quiz | Free and preview lessons: everyone. Other Pro lessons: Pro users and admins |
| `/pricing` | Monthly and yearly Pro plans, with checkout | Everyone |
| `/dashboard` | Enrolled courses, progress and next lessons | Signed-in users |
| `/admin` | Create and edit courses, modules, lessons, videos and quizzes | Admins |
| `/sign-in`, `/sign-up` | Clerk account pages | Everyone |

The Learnlexey AI tutor opens from the bottom-right corner of the app. Only Pro users and admins can chat with it.

## Tech stack

| Tool | Used for |
| --- | --- |
| [Next.js 16](https://nextjs.org) and React 19 | Pages and API routes, with Cache Components and the React Compiler turned on |
| [Convex](https://convex.dev) | Database and backend functions, with live updates |
| [Clerk](https://clerk.com) | Accounts, the admin role and subscriptions (Clerk Billing) |
| [Mux](https://mux.com) and Video.js 10 | Video uploads, streaming and playback |
| [AI SDK](https://ai-sdk.dev) and Vercel AI Gateway | The tutor chat in the app |
| [Vercel Eve](https://github.com/vercel/eve) | A standalone version of the tutor agent |
| Tailwind CSS 4 and [UI SDK](https://github.com/vercel-labs/ui) | Styles and accessible components |

## Requirements

**Software**

| Tool | Version | Check it with |
| --- | --- | --- |
| [Node.js](https://nodejs.org) | 24 recommended. 22.13 or later also runs the website, but not the `eve:*` commands | `node --version` |
| [pnpm](https://pnpm.io) | 11.1.2 | `pnpm --version` |
| [Git](https://git-scm.com) | Any recent version | `git --version` |

If you don't have pnpm, install it with npm, which comes with Node.js:

```bash
npm install -g pnpm@11.1.2
```

**Accounts**

| Service | Needed for | Required |
| --- | --- | --- |
| [Clerk](https://dashboard.clerk.com) | Sign-in and accounts | Yes |
| [Convex](https://dashboard.convex.dev) | Database and backend | Yes |
| [Mux](https://dashboard.mux.com) | Uploading lesson videos | No |
| [Vercel](https://vercel.com) | AI-written tutor answers | No |

## Installation

The project contains no account keys, so you connect your own Clerk and Convex accounts. The commands work in PowerShell, macOS and Linux terminals.

### Step 1: Get the project and install its packages

```bash
git clone https://github.com/jadh1/lms.git
cd lms
pnpm install
```

### Step 2: Create your settings file

```bash
cp .env.example .env.local
```

`.env.local` holds your private keys. Git ignores it. Never commit or share it.

### Step 3: Set up Clerk

1. In the [Clerk Dashboard](https://dashboard.clerk.com), create an application.
2. Copy the **publishable key** and **secret key** into `.env.local`:

   ```bash
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   ```

3. Copy the **Frontend API URL** too. It looks like `https://your-app.clerk.accounts.dev`. You need it in step 4.
4. Open **Sessions**, find **Customize session token**, and save these claims:

   ```json
   {
     "aud": "convex",
     "metadata": "{{user.public_metadata}}"
   }
   ```

Don't skip the last part. Convex rejects sign-ins without `aud`, and nobody can become an admin without `metadata`.

### Step 4: Set up Convex

1. Create your Convex project. This command asks you to sign in, then writes your Convex details to `.env.local`:

   ```bash
   npx convex dev --once
   ```

   **An error about `CLERK_JWT_ISSUER_DOMAIN` is normal here.** The next command fixes it.

2. Give Convex its settings. Replace the first value with your Frontend API URL, and the instructor name and title with your own:

   ```bash
   npx convex env set CLERK_JWT_ISSUER_DOMAIN "https://your-app.clerk.accounts.dev"
   npx convex env set CLERK_PRO_PLAN_SLUG pro
   npx convex env set CLERK_PRO_COURSES_FEATURE pro_courses
   npx convex env set CLERK_AI_TUTOR_FEATURE learnlexey_ai
   npx convex env set DEFAULT_INSTRUCTOR_NAME "Your Name"
   npx convex env set DEFAULT_INSTRUCTOR_TITLE "Instructor"
   ```

   Convex runs in the cloud and cannot read `.env.local`, so these are set separately. All six are required, even if you don't sell a paid plan.

3. Send the backend to Convex. This time it should finish without errors:

   ```bash
   npx convex dev --once
   ```

### Step 5: Add the sample courses

```bash
npx convex run seed:seedCourses
```

This adds 4 courses with 6 modules and 9 lessons. They have notes and quizzes but no videos. Running it again skips courses that already exist. Admins can do the same with **Seed Sample Courses** in `/admin`.

### Step 6: Start the site

```bash
pnpm dev
```

Open <http://localhost:3000> and select **Get Started** to create an account. Keep the terminal open while you use the site, and press `Ctrl+C` to stop it.

### Step 7: Make yourself an admin

1. In the Clerk Dashboard, open **Users** and select your account.
2. Set its **public metadata** to:

   ```json
   { "role": "admin" }
   ```

3. On the site, sign out and back in.

### Check that it works

- [ ] `/courses` shows the four sample courses.
- [ ] You can enroll in a free course and mark a lesson complete.
- [ ] `/dashboard` shows your progress.
- [ ] `/admin` opens the course editor.

If something fails, see [Troubleshooting](#troubleshooting).

## Optional features

Restart `pnpm dev` after you change `.env.local`.

### Paid plans

1. In the Clerk Dashboard, turn on **Billing**. Development apps can use Clerk's shared test gateway. Real payments need your own Stripe account.
2. Create a plan **for users** with the slug `pro`. Add two features to it, with the slugs `pro_courses` and `learnlexey_ai`.
3. Add the plan ID and its prices to `.env.local`:

   ```bash
   NEXT_PUBLIC_CLERK_PRO_PLAN_ID=cplan_...
   NEXT_PUBLIC_PRO_MONTHLY_PRICE=29
   NEXT_PUBLIC_PRO_YEARLY_PRICE=290
   ```

Clerk charges the price set on the plan. The two price settings only control what the site shows, so keep them the same. Clerk Billing is in beta and charges in US dollars only, so leave `NEXT_PUBLIC_PRICE_CURRENCY` as `USD`. See [Clerk's billing guide](https://clerk.com/docs/nextjs/guides/billing/for-b2c).

### Video uploads

In the Mux Dashboard, create an access token that can read and write Mux Video. Add it to `.env.local`:

```bash
MUX_TOKEN_ID=...
MUX_TOKEN_SECRET=...
```

You can then upload a video to any lesson in `/admin`.

### AI answers

Create an [AI Gateway API key](https://vercel.com/docs/ai-gateway/authentication-and-byok/api-keys) in Vercel. Copy it right away, because Vercel shows it only once. Add it to `.env.local`:

```bash
AI_GATEWAY_API_KEY=...
```

`LEARNLEXEY_MODEL` picks the model. Without a key, the tutor still replies, using built-in summaries and quizzes.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Runs Next.js and Convex together |
| `pnpm dev:next` | Runs only Next.js |
| `pnpm dev:convex` | Runs only Convex and pushes changes in `convex/` |
| `pnpm build` | Builds the app for production |
| `pnpm start` | Serves the production build |
| `pnpm lint` | Runs ESLint |
| `pnpm exec tsc --noEmit` | Checks types |
| `pnpm eve:dev` | Runs the standalone tutor agent (Node.js 24+) |
| `pnpm eve:info` | Shows the agent's tools and setup (Node.js 24+) |
| `pnpm eve:build` | Builds the agent (Node.js 24+) |

The repo has no automated tests.

## Environment variables

### App: `.env.local`

`lib/config.ts` reads the app settings. A missing required setting stops the app with an error that names it. `.env.example` already has a value for each one marked "Has a default".

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | Yes. Has a default | Name shown in the app and page titles |
| `NEXT_PUBLIC_DEFAULT_COURSE_THUMBNAIL_URL` | Yes. Has a default | Image for courses without a thumbnail |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes | Clerk public key |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Yes. Has a default | Account page paths |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | No. Has a default | Where users go after signing in or up |
| `NEXT_PUBLIC_CLERK_PRO_PLAN_ID` | For checkout | Clerk plan ID |
| `NEXT_PUBLIC_CLERK_PRO_PLAN_SLUG` | Yes. Has a default | Pro plan slug |
| `NEXT_PUBLIC_CLERK_PRO_COURSES_FEATURE` | Yes. Has a default | Feature slug for Pro courses |
| `NEXT_PUBLIC_CLERK_AI_TUTOR_FEATURE` | Yes. Has a default | Feature slug for the tutor |
| `NEXT_PUBLIC_PRICE_CURRENCY` | Yes. Has a default | Currency shown with prices. Clerk Billing charges in `USD` only |
| `NEXT_PUBLIC_PRO_MONTHLY_PRICE`, `NEXT_PUBLIC_PRO_YEARLY_PRICE` | Yes. Has a default | Prices shown in the app. Must be above 0 |
| `CONVEX_DEPLOYMENT` | For development | Filled in by `npx convex dev` |
| `NEXT_PUBLIC_CONVEX_URL` | Yes | Filled in by `npx convex dev` |
| `NEXT_PUBLIC_CONVEX_SITE_URL` | No | Filled in by `npx convex dev`. The app does not use it |
| `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET` | For uploads | Mux access token |
| `AI_GATEWAY_API_KEY` | For AI answers | Vercel AI Gateway key |
| `LEARNLEXEY_MODEL` | For AI answers. Has a default | Gateway model ID |
| `CLERK_JWT_KEY` | No | Lets the Eve agent verify Clerk tokens without a network request |
| `CONVEX_URL` | No | Used by the tutor on the server if `NEXT_PUBLIC_CONVEX_URL` is not set |

Values that start with `NEXT_PUBLIC_` are visible in the browser. Never put a secret in one.

### Backend: Convex deployment

Set these with `npx convex env set NAME value`. `convex/auth.config.ts` and `convex/lib/config.ts` read them.

| Variable | Purpose |
| --- | --- |
| `CLERK_JWT_ISSUER_DOMAIN` | Clerk Frontend API URL, used to verify sign-ins |
| `CLERK_PRO_PLAN_SLUG` | Same value as `NEXT_PUBLIC_CLERK_PRO_PLAN_SLUG` |
| `CLERK_PRO_COURSES_FEATURE` | Same value as `NEXT_PUBLIC_CLERK_PRO_COURSES_FEATURE` |
| `CLERK_AI_TUTOR_FEATURE` | Same value as `NEXT_PUBLIC_CLERK_AI_TUTOR_FEATURE` |
| `DEFAULT_INSTRUCTOR_NAME`, `DEFAULT_INSTRUCTOR_TITLE` | Instructor on sample courses and on courses created in `/admin` |

All six are required.

## Who can see what

| | Visitor | Signed in | Pro | Admin |
| --- | --- | --- | --- | --- |
| Free courses and preview lessons | Yes | Yes | Yes | Yes |
| Other lessons in Pro courses | No | No | Yes | Yes |
| Enrollment, progress and saved quiz attempts | No | Yes | Yes | Yes |
| AI tutor | No | No | Yes | Yes |
| Unpublished courses and `/admin` | No | No | No | Yes |

A user counts as Pro with the Pro plan or either of its two features. So either feature unlocks both Pro lessons and the tutor.

The rules are enforced on the server:

- Convex functions check the signed-in user in `convex/lib/auth.ts`. For a locked lesson they return the title and summary, but no notes, playback ID or quiz.
- API routes check the user in `lib/server-auth.ts`.
- `proxy.ts` loads the Clerk session but does not block any page. Each protected page and function does its own check.

## Manage courses

A course contains modules, and a module contains lessons. In `/admin` you can:

- Create, edit, publish and delete courses. Set the tier (free or Pro), level, category and tags.
- Create, edit and delete modules and lessons.
- Mark a lesson in a Pro course as a free preview.
- Write lesson notes in Markdown, including tables and highlighted code.
- Add quiz questions with four answers each.
- Upload a video, or paste a Mux playback ID.

The video goes from your browser straight to Mux. The app then checks every 2 seconds, for about 5 minutes, until the video is ready. If Mux needs longer, paste the playback ID from the Mux dashboard later.

Course images are links, not uploads. Paste the `https` address of an image that is already online.

## AI tutor

There are two separate versions. They offer the same four tools: list courses, read a lesson, check progress and create a quiz.

**In the app.** The chat window calls `app/api/learnlexey/chat/route.ts`, which uses the AI SDK. It knows which page and lesson the learner has open. Without an AI key, or if the model call fails, it answers from course data with built-in summaries and quizzes. The chat is not saved and clears when the page reloads.

**As an Eve agent.** `agents/learnlexey/` is a standalone agent with its own instructions, tools and Clerk sign-in check. The website does not call it, so you can run the site without it. In local development, Eve also accepts requests without a Clerk sign-in. Those requests cannot read learner progress or locked Pro lessons.

If you change the tutor's behavior, update both.

## Project structure

```text
app/                    Pages, layouts and global styles
  api/learnlexey/chat/  Tutor chat endpoint
  api/mux/upload/       Creates video uploads and reports their status
components/             UI, grouped by feature
  ConvexClientProvider  Passes the Clerk session to Convex
  PageContextProvider   Tells the tutor which page is open
convex/                 Backend
  schema.ts             Tables and indexes
  courses.ts            Catalog, lessons and admin functions
  enrollments.ts        Enrollment, progress, quiz attempts and dashboard
  seed.ts               Sample courses
  lib/                  Access checks and settings
lib/                    App settings, server access checks and shared types
agents/learnlexey/      Standalone Eve agent
proxy.ts                Clerk middleware
AGENTS.md, CLAUDE.md    Rules for AI coding assistants
.claude/, .agents/      Skills for AI coding assistants
```

`convex/_generated/` is created by Convex. Do not edit it.

## Data model

| Table | Stores |
| --- | --- |
| `courses` | Title, slug, tier, level, instructor, order and published state |
| `modules` | Sections of a course |
| `lessons` | Notes, video IDs, duration, preview flag and quiz questions |
| `enrollments` | Which users joined which courses |
| `lessonProgress` | Which lessons each user completed |
| `quizAttempts` | Answers and score for each saved attempt |

Clerk stores the user accounts, so there is no users table. Marking a lesson complete also enrolls the user in the course.

## AI assistant files

You will see some files for Claude and other AI coding assistants in this project. **You don't need to worry about them.** They are included on purpose, contain no keys or private data, and are not part of the website. You can install, run and deploy the project without an AI assistant.

| File or folder | What it is |
| --- | --- |
| `CLAUDE.md` | Project rules that Claude Code reads |
| `AGENTS.md` | The same rules for other AI coding assistants |
| `.claude/skills/`, `.agents/skills/` | Guides that help assistants write Convex code correctly |
| `skills-lock.json` | Records which guides are installed |

If you use an AI assistant, keep these files so it follows the project's rules. If you don't, you can ignore or delete them.

Don't confuse them with `agents/learnlexey/` (no dot at the start). That folder is the source code of the [Eve tutor agent](#ai-tutor).

## Deploy to production

These steps use Vercel. Any host that runs Next.js works.

1. Create a production instance in Clerk. Repeat the session token, billing and admin steps there.
2. Set all six backend variables on the production Convex deployment. Add `--prod` to each command:

   ```bash
   npx convex env set --prod CLERK_JWT_ISSUER_DOMAIN "https://clerk.your-domain.com"
   ```

3. In the Convex Dashboard, create a production deploy key.
4. In Vercel, add `CONVEX_DEPLOY_KEY` and the app variables from `.env.local`, with production Clerk keys. Leave out `CONVEX_DEPLOYMENT` and the two `NEXT_PUBLIC_CONVEX_*` values.
5. Set the build command. It pushes the backend, then builds the site with the right Convex URL:

   ```bash
   npx convex deploy --cmd 'pnpm build'
   ```

The Eve agent is deployed separately. See `node_modules/eve/docs/guides/deployment/`.

## Known limits

- Mux videos use public playback. Playback IDs are hidden from users without access, but anyone who has an ID can play the video. Use Mux signed playback if you need stricter protection.
- The browser calculates quiz scores, so do not use them for certificates or grades.
- Deleting a lesson, module or course does not delete its videos from Mux, or its saved progress and quiz attempts.

## Troubleshooting

**`pnpm` is not recognized, or `command not found: pnpm`**
Run `npm install -g pnpm@11.1.2`, then open a new terminal.

**PowerShell says running scripts is disabled on this system**
Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then try again. Or use Command Prompt, with `copy` in place of `cp`.

**`Missing NEXT_PUBLIC_CONVEX_URL`**
Run `npx convex dev --once` to connect your Convex project, then restart `pnpm dev`.

**`Missing environment variable ...`**
Add the variable to `.env.local`, then restart `pnpm dev`.

**`Missing Convex environment variable ...`**
Set it on the deployment with `npx convex env set`. Adding it to `.env.local` has no effect.

**You are signed in, but the app treats you as signed out**
Check that the Clerk session token has `"aud": "convex"` and that `CLERK_JWT_ISSUER_DOMAIN` matches your Clerk Frontend API URL.

**`/admin` says admin access is required**
Check that the session token includes the `metadata` claim and your user has `{"role": "admin"}` in public metadata. Then sign out and back in.

**A user paid, but Pro lessons stay locked**
Check that the plan and feature slugs match in Clerk, `.env.local` and Convex.

**The checkout button is disabled**
Set `NEXT_PUBLIC_CLERK_PRO_PLAN_ID`.

**`Mux credentials not configured`**
Set `MUX_TOKEN_ID` and `MUX_TOKEN_SECRET`.

**The tutor gives generic answers**
It is using the built-in answers. Check `AI_GATEWAY_API_KEY` and `LEARNLEXEY_MODEL`, and look for `[learnlexey]` errors in the server log.

**`eve requires Node.js >=24`**
Switch to Node.js 24 or later.

**pnpm wants to remove `node_modules`, or stops with `ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY`**
This happens after the project folder is moved or renamed. Run `pnpm install` in a terminal and confirm.


## Product and engineering overview

This AI-enabled learning management system (LMS) combines course publishing, video lessons, quizzes, learner progress, subscriptions and an AI tutor. Next.js and React provide the application interface, Convex handles backend data and live updates, Clerk provides identity and billing, and Mux supports video delivery. The AI tutor uses the AI SDK and Vercel AI Gateway.

The project illustrates education technology, full-stack SaaS engineering and AI integration. Optional integrations require the configuration described in this README.

