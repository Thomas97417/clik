import { Link, useLocation } from "@tanstack/react-router";
import { Authenticated, Unauthenticated } from "convex/react";
import { Check, Menu, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import UserMenu from "./user-menu";

const sections = [
  { to: "/gallery", label: "La galerie" },
  { to: "/challenges", label: "Les défis" },
  { to: "/projects", label: "Mes créations" },
] as const;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary focus-visible:outline-offset-3";

const compactQuery = "(max-width: 680px)";
function subscribeToCompactHeader(onChange: () => void) {
  const query = window.matchMedia(compactQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const getCompactHeader = () => window.matchMedia(compactQuery).matches;
// Reserve the mobile trigger's space before hydration. CSS hides it on desktop.
const getServerCompactHeader = () => true;

function MobileNavigation() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        className="header-nav-trigger -ml-2.5 -mr-1.5 hidden size-11 shrink-0 items-center justify-center rounded-[9px] hover:bg-[#eef4ff] focus-visible:-outline-offset-2 aria-expanded:bg-[#eef4ff] aria-expanded:text-[#2555ba] max-sm-wide:inline-flex"
        aria-label="Explorer les rubriques"
      >
        {open ? (
          <X size={21} aria-hidden="true" />
        ) : (
          <Menu size={21} aria-hidden="true" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        alignOffset={6}
        sideOffset={15}
        className="header-nav-menu flex w-[215px] max-w-[calc(100vw-20px)] flex-col gap-0.5 rounded-[15px] border border-[#e0e6f0] bg-white p-1.25 text-[#56657d] shadow-[0_10px_24px_#172f5620,0_2px_4px_#172e5110] ring-0"
      >
        {sections.map(({ to, label }) => (
          <DropdownMenuItem
            key={to}
            render={<Link to={to} />}
            nativeButton={false}
            className={cn(
              "group/section min-h-11.5 cursor-pointer rounded-[10px] px-3 text-sm font-medium",
              "aria-[current=page]:bg-[#edf3ff] aria-[current=page]:font-bold aria-[current=page]:text-[#2458cc]",
              "data-highlighted:bg-[#edf3ff] data-highlighted:text-[#2458cc] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
            )}
          >
            {label}
            <Check
              aria-hidden="true"
              size={16}
              className="ml-auto hidden group-aria-[current=page]/section:block"
            />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function WorkshopLink() {
  return (
    <Link
      to="/editor"
      className={cn(
        focusRing,
        "ml-auto inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-[9px] bg-primary px-4 text-[13px] font-[650] text-white shadow-[0_2px_#2451b8,inset_0_1px_#ffffff38]",
        "transition hover:bg-[#275fdc] motion-safe:hover:-translate-y-px motion-reduce:transition-none",
        "aria-[current=page]:bg-[#214cb3] aria-[current=page]:shadow-[0_0_0_3px_#d9e6ff] aria-[current=page]:translate-y-px",
        "max-sm-wide:h-10 max-sm-wide:gap-1.75 max-sm-wide:px-3 max-3xs:gap-1.25 max-3xs:px-2.5 max-3xs:text-xs",
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="m2 8.5 13.2-5.8L22 6v9.5l-13 6L2 18Z" fill="#ffffff1f" />
        <path d="m2 8.5 7 3.2L22 6M9 11.7v9.7" />
        <g stroke="none" fill="currentColor">
          <ellipse cx="9" cy="7.8" rx="1.95" ry="1.15" />
          <ellipse cx="14.8" cy="5.5" rx="1.95" ry="1.15" />
        </g>
      </svg>
      L’atelier
    </Link>
  );
}

export default function Header() {
  const compact = useSyncExternalStore(
    subscribeToCompactHeader,
    getCompactHeader,
    getServerCompactHeader,
  );

  return (
    <header
      className={cn(
        "site-header flex h-16 items-center gap-[clamp(16px,2.5vw,40px)] border-b border-[#e0e6f0] bg-white px-[clamp(16px,3.2vw,60px)] text-foreground print:[&&]:hidden!",
        "max-lg-compact:gap-[2.4vw] max-lg-compact:px-[2.6vw] max-sm-wide:h-15.5 max-sm-wide:gap-2.5 max-sm-wide:px-3.5",
      )}
    >
      <nav
        className="flex h-full flex-1 items-center gap-[inherit]"
        aria-label="Navigation principale"
      >
        {compact && <MobileNavigation />}
        <Link
          to="/"
          aria-label="clik. — Accueil"
          activeOptions={{ exact: true }}
          className={cn(
            focusRing,
            "brand inline-flex h-11 items-center rounded-lg pr-0.5 pb-0.75 text-[34px] leading-none font-[850] tracking-[-0.055em] transition-colors hover:text-primary max-lg-compact:text-[33px] max-sm-wide:text-[30px]",
          )}
        >
          clik<span className="brand-period text-primary">.</span>
        </Link>
        <div className="header-nav-links flex h-full items-center gap-[clamp(18px,2.65vw,42px)] before:h-5.5 before:w-px before:bg-[#e0e6f0] max-sm-wide:hidden">
          {sections.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              aria-label={label}
              className={cn(
                focusRing,
                "relative inline-flex h-full flex-col items-center justify-center whitespace-nowrap text-sm font-[550] tracking-[-0.015em] text-[#56657d] transition-colors hover:text-[#2458cc] focus-visible:-outline-offset-2 max-lg-compact:text-[13.5px]",
                // Reserve the bold label's width without adding height or shifting adjacent links.
                "before:invisible before:h-0 before:font-bold before:content-[attr(aria-label)]",
                "after:absolute after:inset-x-0 after:-bottom-px after:h-0.75 after:scale-x-0 after:rounded-t-sm after:bg-primary after:opacity-40 motion-safe:after:transition",
                "hover:after:scale-x-55 aria-[current=page]:font-bold aria-[current=page]:text-[#2458cc] aria-[current=page]:after:scale-x-100 aria-[current=page]:after:opacity-100",
              )}
            >
              {label}
            </Link>
          ))}
        </div>
        <WorkshopLink />
      </nav>
      <div className="header-account flex shrink-0 items-center">
        <Authenticated>
          <UserMenu />
        </Authenticated>
        <Unauthenticated>
          <Link
            to="/sign-in"
            className={cn(
              focusRing,
              "header-sign-in inline-flex h-11 items-center rounded-md text-[13px] font-semibold transition-colors hover:text-[#224fae] max-lg-compact:text-xs",
            )}
            aria-label="Se connecter"
            onClick={() =>
              sessionStorage.setItem(
                "clik-return-to",
                window.location.pathname + window.location.search,
              )
            }
          >
            Connexion
          </Link>
        </Unauthenticated>
      </div>
    </header>
  );
}
