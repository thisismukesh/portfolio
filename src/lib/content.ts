// Everything the homepage says, in one place.
//
// `null` means "not known yet": the page leaves that bit out rather than
// showing a placeholder. Fill these in as you go.

export type Row = {
  title: string;
  /** Follows the title in grey: a job title, or what a project is built with. */
  role?: string;
  /** The date, on the right. */
  meta?: string | null;
  /** A small label on the right, in place of a date. */
  tag?: "Project" | "Research";
  text?: string;
  /** Colours the title. */
  place?: Place;
};

/** Colours come from each place's logo, lightened where needed to read on black. */
export type Place = { name: string; href?: string; color: string };

export const PLACES = {
  ucla: { name: "UCLA", href: "https://www.ucla.edu", color: "#4c9be0" },
  ucsc: { name: "UCSC", href: "https://www.ucsc.edu", color: "#f29813" },
  fbl: {
    name: "Funding Breakthrough Lab",
    href: "https://fundingbreakthroughlab.org",
    color: "#e8654a",
  },
  ias: { name: "Integral Ad Science", href: "https://integralads.com", color: "#70ff29" },
  randlab: {
    name: "RANDLab",
    href: "https://randlab.engineering.ucsc.edu",
    color: "#f3cb5c",
  },
  uxly: { name: "Uxly Software", color: "#e57a80" },
  cruzhacks: { name: "CruzHacks", color: "#86b4dc" },
} satisfies Record<string, Place>;

export const SITE = {
  name: "Mukesh Saravanan",
  /** Not on the page: search results and link previews show it. */
  description: "Master's student at UCLA studying networked physical AI & IoT systems.",
  email: "mukesh[dot]gtr34[at]gmail[dot]com",
  /** e.g. "/resume.pdf" after dropping the file in public/. The icon shows up once this is set. */
  resume: null as string | null,
};

export const NOW: Row[] = [
  {
    title: "Courtside",
    tag: "Project",
    text: "Working on an NBA fantasy agent that watches your ESPN league and the news, then tells you who to start, add, drop, hold or trade.",
  },
  {
    title: "Robotics and Mechanisms Lab (RoMeLa), UCLA",
    tag: "Research",
    text: "With Prof. Dennis Hong, briefly worked on a gaze detection system for an art exhibit, pivoted to building a robot from the bottom up, stay posted!",
  },
  {
    title: "LoCoFusion",
    tag: "Project",
    text: "Built a camera-radar fusion system using a very simple ESP32-S3 camera and LD2410C radar module to gather data that will be used to train said radar module for detection.",
  },
];

export const EXPERIENCE: Row[] = [
  {
    title: "Funding Breakthrough Lab",
    place: PLACES.fbl,
    role: "Software Engineer",
    meta: "Sep 2026 - Present",
  },
  {
    title: "Integral Ad Science",
    place: PLACES.ias,
    role: "Software Engineer Intern",
    meta: "Summer 2026",
  },
  {
    title: "Uxly Software",
    place: PLACES.uxly,
    role: "Full-Stack Developer",
    meta: "Jan 2026 - Jun 2026",
  },
  {
    title: "RANDLab, UC Santa Cruz",
    place: PLACES.randlab,
    role: "Undergraduate Researcher",
    meta: "Sep 2025 - May 2026",
  },
  {
    title: "CruzHacks",
    place: PLACES.cruzhacks,
    role: "Logistics Coordinator",
    meta: "Sep 2025 - Feb 2026",
  },
];

export const PROJECTS: Row[] = [
  {
    title: "PhishAgent",
    role: "Python, Pydantic, Click, Ollama",
    meta: "2026",
    text: "Two configurable AI agents, one attacking and one targeted, running Mistral 7B locally.",
  },
  {
    title: "IstanbulMedic Connect",
    role: "TypeScript, Node.js, Supabase, CopilotKit",
    meta: "2026",
    text: "A hair transplant consultation website.",
  },
  {
    title: "Tideline",
    role: "Python, LightGBM, React, Google Cloud",
    meta: "2026",
    text: "Predicts marine heatwaves off the San Diego coast up to a week ahead. Placed 2nd for Most Innovative Idea at DS3 Hacks.",
  },
  {
    title: "mukesh.cc",
    role: "TypeScript, Next.js",
    meta: "2026",
    text: "This site.",
  },
];

export type Car = {
  /** A path under public/. Without one, the page shows an outline. */
  photo?: string;
  /** The original photo, uncropped, for the close-up. */
  full?: { src: string; width: number; height: number };
  /** Without one, the page says "Coming soon". */
  label?: string;
  year?: string;
  /** Where the photo came from. */
  credit?: { name: string; href: string };
};

export const GARAGE: Car[] = [
  {
    photo: "/garage/aventador-ultimae.jpg",
    full: { src: "/garage/aventador-ultimae-full.jpg", width: 2500, height: 1406 },
    label: "Lamborghini Aventador Ultimae",
    year: "2022",
    credit: {
      name: "Car and Driver",
      href: "https://www.caranddriver.com/photos/g36946590/2022-lamborghini-aventador-ultimae-revealed-gallery/",
    },
  },
  {
    photo: "/garage/land-cruiser-100.jpg",
    full: { src: "/garage/land-cruiser-100-full.webp", width: 1500, height: 1000 },
    label: "Toyota Land Cruiser 100",
    year: "1998",
    credit: {
      name: "Legacy Overland",
      href: "https://www.legacyoverland.com/1998-toyota-land-cruiser-100-project-farmlands",
    },
  },
  {
    photo: "/garage/daytona-sp3.jpg",
    full: { src: "/garage/daytona-sp3-full.webp", width: 1920, height: 1080 },
    label: "Ferrari Daytona SP3",
    year: "2023",
    credit: {
      name: "RM Sotheby's",
      href: "https://rmsothebys.com/auctions/mo26/lots/v0003-2023-ferrari-daytona-sp3/#/smallgallery_1462326",
    },
  },
];
