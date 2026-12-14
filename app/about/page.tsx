import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

const interests = [
  { name: "Music", type: "music" },
  { name: "Shows", type: "shows" },
  { name: "Places", type: "places" },
] as const;

const placeholderCards = ["first", "second", "third"] as const;

export default function About() {
  return (
    <>
      <h1 className="page-title">Hii there, this is Sushant</h1>
      <p className="page-description">Hii there, this is Sushant</p>
      <section className="interests" aria-labelledby="interests-title">
        <h2 className="page-title" id="interests-title">Things I like</h2>
        {interests.map(({ name, type }) => (
          <section className="interest-group" aria-labelledby={type} key={type}>
            <div className="interest-heading">
              <h3 id={type}>{name}</h3>
              <p>Coming soon</p>
            </div>
            <div className="interest-cards" data-category={type} aria-hidden="true">
              {placeholderCards.map((card) => (
                <div className="interest-placeholder" key={card} />
              ))}
            </div>
          </section>
        ))}
      </section>
    </>
  );
}
