import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import { getPortfolioContent } from "@/sanity/queries";
import { SITE, NOW, EXPERIENCE, PROJECTS, PLACES, GARAGE, type Car, type Place, type Row } from "@/lib/content";
import { externalLinkProps } from "@/lib/external";
import { getGithubActivity } from "@/lib/github-activity";
import { getLastUpdated } from "@/lib/last-updated";
import { CarPhoto } from "@/components/car-photo";
import { ContactIcons, EmailLink, SocialIcons, type SocialLink } from "@/components/contact-icons";
import { SfClock } from "@/components/sf-clock";
import { PinnedBar } from "@/components/pinned-bar";
import { ScrollEffects } from "@/components/scroll-effects";
import { SpotifyCard } from "@/components/spotify-card";

// Social links come from Sanity; edits there also revalidate via webhook.
export const revalidate = 3600;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mukeshsaravanan.dev";

const STICKER = "https://media.giphy.com/media/UcMN5lbUI4b5sdTSLu";
const STICKER_PAGE = "https://giphy.com/stickers/nice-capoo-bugcat-UcMN5lbUI4b5sdTSLu";

const SOCIALS = [
  { icon: "github", label: "GitHub", host: "github.com" },
  { icon: "x", label: "X", host: "x.com" },
  { icon: "linkedin", label: "LinkedIn", host: "linkedin.com" },
] as const;

function contactLinks(links: { href: string }[]): SocialLink[] {
  const byHost = new Map(links.map((l) => [new URL(l.href).hostname.replace(/^www\./, ""), l.href]));
  return SOCIALS.flatMap(({ icon, label, host }) => {
    const href = byHost.get(host);
    return href ? [{ icon, label, href }] : [];
  });
}

export default async function Home() {
  const [{ settings }, updated, activity] = await Promise.all([
    getPortfolioContent(),
    getLastUpdated(),
    getGithubActivity(),
  ]);
  const socials = contactLinks(settings.links);
  const github = socials.find((l) => l.icon === "github")?.href ?? "https://github.com/thisismukesh";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE.name,
    description: SITE.description,
    url: SITE_URL,
    sameAs: settings.links.map((l) => l.href),
  };

  return (
    <div className="page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ScrollEffects />

      <main className="column">
        <header className="top">
          <div className="identity">
            <h1>{SITE.name}</h1>
            <SfClock />
            <ContactIcons email={SITE.email} links={socials} />
          </div>
          <SpotifyCard />
        </header>

        <PinnedBar>
          <span className="bar-name">{SITE.name}</span>
          <SfClock />
          <ContactIcons email={SITE.email} links={socials} />
        </PinnedBar>

        <section className="intro">
          <p>
            Hey, I&apos;m <b>Mukesh</b>! I&apos;m currently a master&apos;s student at{" "}
            <PlaceLink place={PLACES.ucla} /> studying <b>networked physical AI &amp; IoT systems</b>.
            I&apos;m also currently working with <PlaceLink place={PLACES.fbl} /> on streamlining internal
            operations related to events and the upcoming 2027 cohort of founders.
          </p>
          <p>
            I&apos;ve worked on full-stack and agentic AI related projects and lately, my interest has
            been focused on <b>AI security</b>, particularly what would happen if AI agents got access
            to someone&apos;s credentials and posed as them.
          </p>
          <p>
            I studied computer science at <PlaceLink place={PLACES.ucsc} />, did security research in the{" "}
            <PlaceLink place={PLACES.randlab} /> and spent summer of 2026 at <PlaceLink place={PLACES.ias} />.
            Next, I want to work at a startup as a <b>founding engineer</b> or{" "}
            <b>forward deployed engineer</b> and eventually start my own company.
          </p>
          <p>
            Tech aside, I love <a href="#garage">cars</a> and spending time with my loved ones.
          </p>
        </section>

        <RowSection title="Now" rows={NOW} />
        <RowSection title="Experience" rows={EXPERIENCE} />
        <RowSection title="Projects" rows={PROJECTS} />

        {activity && (
          <Section title="GitHub">
            <a className="activity-link" href={github} {...externalLinkProps(github)}>
              <div className="activity" aria-hidden="true">
                {activity.days.map((d) => (
                  <i key={d.date} data-level={d.level} />
                ))}
              </div>
              <p className="note">
                <b>{activity.total}</b> contributions in the last year
              </p>
            </a>
          </Section>
        )}

        <Section title="Garage" id="garage">
          <p className="note">3 cars I want in my garage (constantly evolving).</p>
          <div className="garage">
            {GARAGE.map((car, i) => (
              <figure key={i}>
                {car.photo && car.full && car.label ? (
                  <CarPhoto photo={car.photo} full={car.full} label={car.label}>
                    <CarCaption car={car} />
                  </CarPhoto>
                ) : (
                  <div className="garage-photo">
                    <CarOutline />
                  </div>
                )}
                <figcaption>
                  <CarCaption car={car} />
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>

        <Section title="Connect">
          <div className="contact">
            <div>
              <p>Open to new opportunities + meeting new people and expanding my world view!</p>
              <p>
                Email me at <EmailLink email={SITE.email} /> or reach out via{" "}
                {socials.map((l, i) => (
                  <Fragment key={l.icon}>
                    {i > 0 && " - "}
                    <span className="icons">
                      <SocialIcons links={[l]} />
                    </span>
                  </Fragment>
                ))}
              </p>
              {SITE.resume && (
                <p>
                  Here&apos;s my <a href={SITE.resume}>resume</a>.
                </p>
              )}
            </div>
            <a
              className="sticker"
              href={STICKER_PAGE}
              title="via GIPHY"
              aria-label="Sticker via GIPHY"
              {...externalLinkProps(STICKER_PAGE)}
            >
              <picture>
                <source media="(prefers-reduced-motion: reduce)" srcSet={`${STICKER}/giphy_s.gif`} />
                <Image src={`${STICKER}/giphy.webp`} alt="" fill unoptimized />
              </picture>
            </a>
          </div>
        </Section>

        <footer>
          <span>Cool Portfolio Website.{updated && ` Updated ${updated}.`}</span>
          <span>© {new Date().getFullYear()} {SITE.name}</span>
        </footer>
      </main>
    </div>
  );
}

function Section({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section className="sec" id={id}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function RowSection({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <Section title={title}>
      {rows.map((r) => (
        <div key={r.title} className="row">
          <h3>
            {r.place ? <b style={{ color: r.place.color }}>{r.title}</b> : r.title}
            {r.role && <span className="role">{r.role}</span>}
          </h3>
          {r.meta && <span className="meta">{r.meta}</span>}
          {r.tag && <span className="tag">{r.tag}</span>}
          {r.text && <p>{r.text}</p>}
        </div>
      ))}
    </Section>
  );
}

function PlaceLink({ place }: { place: Place }) {
  return (
    <a className="place" href={place.href} style={{ color: place.color }} {...externalLinkProps(place.href)}>
      {place.name}
    </a>
  );
}

function CarCaption({ car }: { car: Car }) {
  return (
    <>
      {car.label ?? "Coming soon"}
      {car.year && <span className="meta">{car.year}</span>}
      {car.credit && (
        <span className="credit">
          Photo:{" "}
          <a href={car.credit.href} {...externalLinkProps(car.credit.href)}>
            {car.credit.name}
          </a>
        </span>
      )}
    </>
  );
}

/** Holds the place of a car until it has a photo. */
function CarOutline() {
  return (
    <svg
      viewBox="0 0 96 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 25H6c-2 0-3-1-3-3v-4c0-2 1-3 3-3.5l16-2.5C29 7 36 4 46 4c11 0 18 3 25 8.5l14 2c5 1 8 3 8 6.5v1c0 2-1 3-3 3h-5M29 25h41" />
      <path d="M28 12.5C33 9 38 7.5 45 7.5V13zM49 7.5c7 0 12 1.5 17 5.5H49z" />
      <circle cx="21.5" cy="24" r="6.5" />
      <circle cx="77.5" cy="24" r="6.5" />
    </svg>
  );
}
