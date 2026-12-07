spraygen/
├── app/
│   ├── layout.tsx            → root layout: <html>, header, nav (every page)
│   ├── page.tsx              → /
│   ├── not-found.tsx         → 404 page
│   ├── globals.css           → Tailwind import
│   └── problems/
│       ├── layout.tsx        → "Spray wall problems" (all /problems/*)
│       ├── page.tsx          → /problems (list, force-dynamic)
│       ├── loading.tsx       → "Loading the problems..."
│       ├── error.tsx         → error boundary ("use client")
│       └── [slug]/
│           └── page.tsx      → /problems/:slug (SSG, dynamicParams=false)
├── components/
│   ├── nav-link.tsx          → client component, usePathname + aria-current
│   └── problem-list.tsx      → server component, <ul> of <Link>s
├── lib/
│   └── problems.ts           → Problem type, getProblems (1s delay), getProblem
├── data/
│   └── problems.json         → 4 problems
├── next.config.ts            → Tailwind via Turbopack loader
├── tsconfig.json             → @/ path alias
├── eslint.config.mjs
├── package.json
└── README.md