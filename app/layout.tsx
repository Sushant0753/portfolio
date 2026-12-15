import type { Metadata } from "next";
import { Sidebar } from "./sidebar";
import { ThemeToggle } from "./theme-toggle";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sushant Kumar | AI Engineer",
    template: "%s | Sushant Kumar",
  },
  description: "Portfolio of Sushant Kumar, AI engineer.",
};

// Runs before first paint so the page never flashes the wrong theme. A saved choice wins;
// otherwise it follows the OS setting, including later changes to it.
const themeScript = `(function(){try{var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)"),s=function(){return localStorage.getItem("theme")};d.dataset.theme=s()||(m.matches?"dark":"light");m.addEventListener("change",function(e){if(!s())d.dataset.theme=e.matches?"dark":"light"})}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeToggle />
        <div className="portfolio">
          <Sidebar />
          <main className="portfolio-content">{children}</main>
        </div>
      </body>
    </html>
  );
}
