import Image from "next/image";

const projects = [
  {
    company: "Waysorted",
    category: "Founding engineer",
    year: "2026",
    title: "A unified toolkit for designers, built into Figma",
    href: "https://www.waysorted.com",
    image: "/work/waysorted-site.png",
    tone: "music",
  },
  {
    company: "Personal",
    category: "AI",
    year: "2025",
    title: "Legal RAG: cited answers from Indian law PDFs",
    href: "https://legal-rag-livid.vercel.app/",
    image: "/work/legalrag.png",
    tone: "shows",
  },
  {
    company: "Waysorted",
    category: "Figma plugin",
    year: "2025",
    title: "RGB to CMYK, a Figma plugin for Waysorted",
    href: "https://github.com/Sushant0753/pdf-to-cmyk-convertor",
    image: undefined,
    tone: "places",
  },
  {
    company: "Personal",
    category: "Computer vision",
    year: "2024",
    title: "OCR that reads documents and summarizes them",
    href: "https://ocr-iota-one.vercel.app",
    image: "/work/ocr.png",
    tone: "places",
  },
  {
    company: "Personal",
    category: "Real-time",
    year: "2024",
    title: "PeerConnect, peer-to-peer video calls in the browser",
    href: "https://peer-connect-1otf.vercel.app/",
    image: "/work/peerconnect.png",
    tone: "music",
  },
] as const;

export default function Home() {
  return (
    <>
      <h1 className="page-title">
        Sushant Kumar is an <span className="intro-role">AI engineer</span>
      </h1>
      <ul className="work-list" aria-label="Selected work">
        {projects.map(({ company, category, year, title, href, image, tone }, i) => (
          <li key={href}>
            <a className="work-card" href={href} target="_blank" rel="noreferrer">
              <div className="work-thumb" data-tone={tone}>
                {image && (
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="(max-width: 48rem) 100vw, 50rem"
                    priority={i === 0}
                  />
                )}
              </div>
              <p className="work-meta">
                {company} • {category} • {year}
              </p>
              <h2 className="work-title">{title}</h2>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
