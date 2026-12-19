import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center gap-6 px-4 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Next.js starter</h1>
      <p className="max-w-prose text-muted-foreground">
        Feature modules, Drizzle, better-auth and shadcn/ui, wired together. The notes feature is
        the reference implementation: copy its shape for your first real feature, then delete it.
      </p>
      <Link href="/notes" className={buttonVariants()}>
        Open notes
      </Link>
    </main>
  );
}
