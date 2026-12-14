import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = { title: "Resume" };

const organizations = {
  involead: {
    name: "Involead",
    href: "https://www.involead.com/",
    logo: "/organizations/involead.webp",
  },
  waysorted: {
    name: "Waysorted",
    href: "https://www.waysorted.com/",
    logo: "/organizations/waysorted.png",
  },
  ggsipu: {
    name: "USAR, GGSIPU",
    href: "https://www.ipu.ac.in/usar/",
    logo: "/organizations/ggsipu-crest.png",
  },
};

const resume = {
  name: "Sushant Kumar",
  role: "AI engineer",
  summary: "Add a short professional summary.",
  email: "sushant.aiml@gmail.com",
  linkedInUrl: "",
  sections: [
    {
      id: "work-experience",
      title: "Work Experience",
      entries: [
        {
          organization: organizations.involead,
          detail: "Data Scientist",
          dates: "June 2026 – Present",
        },
        {
          organization: organizations.involead,
          detail: "Developer Intern",
          dates: "February 2025 – June 2026",
        },
        {
          organization: organizations.waysorted,
          detail: "Founding Engineer",
          dates: "May 2025 – June 2026",
        },  
      ],
    },
    {
      id: "education",
      title: "Education",
      entries: [
        {
          organization: organizations.ggsipu,
          detail: "B.Tech in AIML",
          dates: "2022 – 2026",
        },
      ],
    },
  ],
};

export default function Resume() {
  return (
    <article className="resume">
      <header>
        <h1 className="page-title">{resume.name}</h1>
        <p className="resume-role">{resume.role}</p>
        <p className="resume-summary">{resume.summary}</p>
      </header>

      <section className="resume-section" aria-labelledby="resume-contact">
        <h2 id="resume-contact">Contact</h2>
        <dl>
          <div className="resume-row">
            <dt>Email</dt>
            <dd>
              {resume.email ? (
                <a href={`mailto:${resume.email}`}>{resume.email}</a>
              ) : (
                "Add your email"
              )}
            </dd>
          </div>
          <div className="resume-row">
            <dt>LinkedIn</dt>
            <dd>
              {resume.linkedInUrl ? (
                <a href={resume.linkedInUrl}>View profile</a>
              ) : (
                "Add your profile link"
              )}
            </dd>
          </div>
        </dl>
      </section>

      {resume.sections.map(({ id, title, entries }) => (
        <section className="resume-section" aria-labelledby={id} key={id}>
          <h2 id={id}>{title}</h2>
          <ul>
            {entries.map(({ organization, detail, dates }) => (
              <li className="resume-row" key={`${organization.name}-${detail}-${dates}`}>
                <h3>
                  <a className="resume-organization" href={organization.href}>
                    <Image src={organization.logo} alt="" width={24} height={24} />
                    <span>{organization.name}</span>
                  </a>
                </h3>
                <p>{detail}</p>
                <p className="resume-dates">{dates}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}
