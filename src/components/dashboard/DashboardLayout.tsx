import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, LayoutDashboard, Leaf, Route, Settings, Target, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useProfile";
import { LegalLinks } from "@/components/LegalLinks";

const items: { hash: string; label: string; short: string; icon: LucideIcon }[] = [
  { hash: "", label: "Dashboard", short: "Dashboard", icon: LayoutDashboard },
  { hash: "#roadmap", label: "My roadmap", short: "Roadmap", icon: Route },
  { hash: "#skills", label: "Skills", short: "Skills", icon: Target },
  { hash: "#resources", label: "Resources", short: "Resources", icon: BookOpen },
  { hash: "#settings", label: "Settings", short: "Settings", icon: Settings },
];

function goTo(hash: string) {
  if (!hash) return window.scrollTo({ top: 0, behavior: "smooth" });
  document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3" aria-label="Sustainability Career Pathfinder home">
      <span className="w-10 h-10 rounded-xl border border-primary-foreground/60 flex items-center justify-center shrink-0">
        <Leaf className="w-5 h-5" />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-bold uppercase tracking-wide">Sustainability</span>
        <span className="block text-[10px] font-bold uppercase tracking-[0.14em] opacity-70">Career Pathfinder</span>
      </span>
    </Link>
  );
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { hash } = useLocation();
  const { signOut } = useAuth();
  const { data: isAdmin } = useIsAdmin();

  // Arriving on a link such as /dashboard#roadmap
  useEffect(() => { if (hash) goTo(hash); }, [hash]);

  const link = (i: (typeof items)[number], mobile: boolean) => {
    const active = hash === i.hash;
    return (
      <Link
        key={i.label}
        to={{ pathname: "/dashboard", hash: i.hash }}
        onClick={() => goTo(i.hash)}
        aria-current={active ? "page" : undefined}
        className={
          mobile
            ? cn("flex-1 flex flex-col items-center gap-1 py-2 text-[11px]", active ? "font-bold text-foreground" : "text-muted-foreground")
            : cn("block px-4 py-2.5 rounded-lg text-[15px] transition-colors", active ? "bg-primary-foreground/10 font-bold" : "text-primary-foreground/85 hover:bg-primary-foreground/5")
        }
      >
        {mobile && <i.icon className="w-5 h-5" aria-hidden />}
        {mobile ? i.short : i.label}
      </Link>
    );
  };

  return (
    <div className="scp-dash min-h-screen bg-background text-muted-foreground lg:flex">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-primary text-primary-foreground sticky top-0 h-screen p-6 overflow-y-auto">
        <Logo />
        <nav className="mt-8 grid gap-1" aria-label="Dashboard">
          {items.slice(0, 4).map((i) => link(i, false))}
          <span className="flex items-center justify-between px-4 py-2.5 text-[15px] text-primary-foreground/60" aria-disabled="true">
            Opportunities
            <span className="text-[9px] font-bold uppercase tracking-[0.1em] whitespace-nowrap">Coming soon</span>
          </span>
          {link(items[4], false)}
        </nav>

        <div className="mt-auto pt-8 space-y-4">
          <div className="rounded-2xl bg-primary-foreground/10 p-5">
            <div className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-70">Portfolio Project Sprint</div>
            <p className="mt-2 text-sm text-primary-foreground/85">Build one real project with feedback, and prove your skills.</p>
            <a
              href="https://scpportfolioprojects.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block rounded-full bg-primary-foreground text-primary px-4 py-2 text-sm font-bold"
            >
              Visit the Sprint
            </a>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-primary-foreground/70">
            <Link to="/" className="hover:text-primary-foreground">Back to main site</Link>
            {isAdmin && <Link to="/admin" className="hover:text-primary-foreground">Admin</Link>}
            <button type="button" onClick={signOut} className="hover:text-primary-foreground">Sign out</button>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <div className="lg:hidden bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between">
          <Logo />
          <button type="button" onClick={signOut} className="text-xs font-bold text-primary-foreground/85">Sign out</button>
        </div>
        <main className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 py-6 lg:py-10 pb-28 lg:pb-10 space-y-8">
          {children}
          <footer className="pt-6 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-bold text-foreground">Learn. Build. Prove. Advance.</span>
            <LegalLinks />
          </footer>
        </main>
      </div>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t border-border flex pb-[env(safe-area-inset-bottom)]" aria-label="Dashboard">
        {items.map((i) => link(i, true))}
      </nav>
    </div>
  );
}
