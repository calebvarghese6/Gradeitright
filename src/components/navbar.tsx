import { ArrowUpRight, Layers3, Menu } from "lucide-react";
import Link from "next/link";
import { SignOutButton } from "~/components/auth/sign-out-button";
import { createClient } from "~/lib/supabase/server";

export async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="atlas-nav">
      <div className="atlas-nav-inner">
        <Link href="/" className="atlas-nav-brand">
          <Layers3 size={21} />
          GradeItRight
        </Link>
        <nav className="atlas-nav-links" aria-label="Main navigation">
          <Link href="/#how-it-works">How it works</Link>
          <Link href="/extension">Extension</Link>
          <Link href="/#pricing">Pricing</Link>
        </nav>
        <div className="atlas-nav-actions">
          {user ? (
            <>
              <Link href="/dashboard" className="atlas-nav-cta">
                Dashboard <ArrowUpRight size={13} />
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/login">Sign in</Link>
              <Link href="/signup" className="atlas-nav-cta">
                Get started <ArrowUpRight size={13} />
              </Link>
            </>
          )}
        </div>
        <details className="atlas-nav-mobile">
          <summary aria-label="Open navigation">
            <Menu size={19} />
          </summary>
          <nav aria-label="Mobile navigation">
            <Link href="/#how-it-works">How it works</Link>
            <Link href="/extension">Extension</Link>
            <Link href="/#pricing">Pricing</Link>
            <Link href="/login">Sign in</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
