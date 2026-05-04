"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { navItems } from "@/lib/app-config";
import { brand } from "@/lib/brand";

type AppShellProps = Readonly<{
  children: React.ReactNode;
  description: string;
  eyebrow: string;
  title: string;
}>;

export function AppShell({ children, description, eyebrow, title }: AppShellProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand-mark" href="/">
          <span className="brand-mark__orb" />
          <span className="brand-mark__text">
            <strong>{brand.name}</strong>
            <em>{brand.shortTagline}</em>
          </span>
        </Link>

        <button
          aria-controls="primary-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className={`menu-toggle${menuOpen ? " menu-toggle--open" : ""}`}
          onClick={() => setMenuOpen((value) => !value)}
          type="button"
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          aria-label="Primary"
          className={`main-nav${menuOpen ? " main-nav--open" : ""}`}
          id="primary-navigation"
        >
          {navItems.map((item) => (
            <Link
              className={`main-nav__link${pathname === item.href ? " main-nav__link--active" : ""}`}
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <section className="page-hero">
        <div className="page-hero__copy">
          <p className="page-hero__eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="page-hero__description">{description}</p>
        </div>

        <div className="page-hero__pulse">
          <span>Quiet workflow</span>
          <strong>One page, one job</strong>
          <p>Move between tools without noise, clutter, or a long landing-page scroll.</p>
        </div>
      </section>

      <section className="page-body">{children}</section>

      <footer className="site-footer">
        <p className="site-footer__credit">
          Built with love by{" "}
          <a href={brand.portfolioUrl} rel="noreferrer" target="_blank">
            Samuel Ojo
          </a>
        </p>
      </footer>
    </main>
  );
}
