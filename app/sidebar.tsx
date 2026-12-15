"use client";

import Image from "next/image";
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
        <Link href="/" className="face" aria-label="Sushant Kumar, home">
          <Image className="face-base" src="/face/face.webp" alt="" width={176} height={260} priority unoptimized />
          <Image className="face-hover" src="/face/face-hover.webp" alt="" width={176} height={260} priority unoptimized data-no-shatter />
        </Link>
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
