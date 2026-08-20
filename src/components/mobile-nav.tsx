"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, TagIcon, RepeatIcon, ShieldIcon } from "@/components/icons";

/**
 * Pasek MA być zawsze widoczny na ekranie, niezależnie od scrolla — czyli
 * position: fixed (sticky sprawia, że element pojawia się dopiero na
 * samym końcu przewijanej treści, co tu było błędem). Problem z fixed na
 * telefonie: pasek adresu przeglądarki chowa się/pokazuje przy scrollu i
 * zmienia widoczną (wizualną) wysokość ekranu, a "fixed" pozycjonuje się
 * względem statycznego, "dużego" viewportu — więc gdy pasek przeglądarki
 * wracał, nawigacja zostawała PRZYPIĘTA POD NIM, niewidoczna.
 *
 * Rozwiązanie: śledzimy realny, widoczny obszar ekranu przez
 * window.visualViewport (dokładnie do tego służy — to jedyne miarodajne
 * API na telefonie) i podnosimy pasek o różnicę między "dużym" a
 * faktycznie widocznym viewportem, żeby zawsze siedział tuż nad dolną
 * krawędzią tego, co user naprawdę widzi — również gdy pasek przeglądarki
 * jest widoczny, i również gdy wysunie się klawiatura ekranowa.
 */
function useVisualViewportOffset() {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    function update() {
      if (!vv) return;
      const gap = window.innerHeight - (vv.height + vv.offsetTop);
      setOffset(Math.max(0, Math.round(gap)));
    }

    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  return offset;
}

export default function MobileNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const offset = useVisualViewportOffset();

  const items = [
    { href: "/dashboard", label: "Budżet", Icon: HomeIcon },
    { href: "/categories", label: "Kategorie", Icon: TagIcon },
    { href: "/recurring", label: "Cykliczne", Icon: RepeatIcon },
    ...(isAdmin ? [{ href: "/admin/users", label: "Admin", Icon: ShieldIcon }] : []),
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-canvas-raised/90 backdrop-blur-lg sm:hidden"
      style={{
        paddingBottom: "env(safe-area-inset-bottom)",
        transform: offset ? `translateY(-${offset}px)` : undefined,
      }}
      aria-label="Nawigacja"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around">
        {items.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors"
                style={{ color: active ? "var(--accent)" : "var(--ink-faint)" }}
              >
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full transition-colors"
                  style={{ backgroundColor: active ? "color-mix(in srgb, var(--accent) 15%, transparent)" : "transparent" }}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
