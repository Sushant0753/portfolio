"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NotBoring } from "./not-boring";

const links = [
  { href: "/", label: "Work" },
  { href: "/about", label: "About" },
  { label: "Boring" },
  { href: "/resume", label: "Resume" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [notBoring, setNotBoring] = useState(false);

  return (
    <>
      <nav className="sidebar" aria-label="Portfolio">
        <ul>
          {links.map(({ href, label }) => (
            <li key={label}>
              {href ? (
                <Link href={href} aria-current={pathname === href ? "page" : undefined}>
                  {label}
                </Link>
              ) : (
                <button
                  type="button"
                  className="sidebar-fun"
                  aria-haspopup="dialog"
                  onClick={() => setNotBoring(true)}
                >
                  <span className="sidebar-fun-label">{label}</span>
                  <span className="sidebar-fun-note" aria-hidden="true" data-no-shatter>
                    {[..."fun"].map((letter, i) => (
                      <span key={i} style={{ "--i": i } as React.CSSProperties}>{letter}</span>
                    ))}
                  </span>
                </button>
              )}
            </li>
          ))}
        </ul>
      </nav>
      {notBoring && <NotBoring onClose={() => setNotBoring(false)} />}
    </>
  );
}
