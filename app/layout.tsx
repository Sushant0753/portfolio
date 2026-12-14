import type { Metadata } from "next";
import { Sidebar } from "./sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sushant Kumar | AI Engineer",
    template: "%s | Sushant Kumar",
  },
  description: "Portfolio of Sushant Kumar, AI engineer.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <div className="portfolio">
          <Sidebar />
          <main className="portfolio-content">{children}</main>
        </div>
      </body>
    </html>
  );
}
