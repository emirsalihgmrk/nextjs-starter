import Link from "next/link";
import { Suspense } from "react";

import UserMenu, { UserMenuFallback } from "@/features/auth/components/user-menu";

export default function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/" className="font-semibold">
            Starter
          </Link>
          <Link href="/notes" className="text-muted-foreground hover:text-foreground">
            Notes
          </Link>
        </nav>
        <Suspense fallback={<UserMenuFallback />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
