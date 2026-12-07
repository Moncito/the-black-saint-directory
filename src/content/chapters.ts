/**
 * Home "Selected work" chapters.
 *
 * Copy comes from the owner's portfolio (saintsportfolio.vercel.app), the live
 * product sites and docs/content.md — nothing invented. Each chapter carries
 * the words for its live demo: the thing the product does, rebuilt in HTML.
 * Client work first, then our own products.
 */

export type Theme = { bg: string; ink: string; accent: string };

export type Demo =
  | {
      type: "verification";
      role: string;
      title: string;
      steps: { status: "Done" | "Live" | "Next"; title: string; detail: string }[];
    }
  | {
      type: "destinations";
      label: string;
      places: { name: string; where: string; tag?: string }[];
      flow: string[];
    }
  | {
      type: "booking";
      inputLabel: string;
      input: string;
      model: string;
      card: string;
      rows: [string, string][];
      footer: string;
    }
  | {
      type: "grid";
      label: string;
      habits: { name: string; streak: string }[];
    };

export type Chapter = {
  slug: string;
  /** Short kind line above the name. */
  kind: string;
  /** One sentence. */
  line: string;
  /** Features or stack. */
  points: string[];
  /** Highlighted note, if any. */
  note?: string;
  /** Web chapters: the screen is rebuilt in HTML instead of a screenshot. */
  rebuilt?: "easyhire" | "luwas";
  /** Colour world for the chapter, taken from the product's own UI. */
  theme?: Theme;
  demo: Demo;
};

export const chapters: Chapter[] = [
  {
    slug: "easyhire-va-solutions",
    kind: "Recruitment platform · Client",
    line: "A recruitment platform for Filipino virtual assistants where every employer is checked by a person before a role goes live.",
    points: ["Verified employer pipeline", "Job board and applications", "Shortlist, message, interview"],
    rebuilt: "easyhire",
    demo: {
      type: "verification",
      role: "Sample role · Senior Operations VA",
      title: "Checked by a person, not an algorithm",
      steps: [
        { status: "Done", title: "Business submitted", detail: "Company and contact details" },
        { status: "Done", title: "Our team checks it", detail: "Manual business and security review" },
        { status: "Live", title: "Role approved and live", detail: "Listed on the job board" },
        { status: "Next", title: "Candidates apply", detail: "Their pipeline opens" },
      ],
    },
  },
  {
    slug: "luwas-travel",
    kind: "Travel platform · Client",
    line: "A travel companion for the Philippines: curated destinations, personalised itineraries and booking in one place.",
    points: ["Destination discovery", "Itinerary planning", "Promos and travel history"],
    rebuilt: "luwas",
    demo: {
      type: "destinations",
      label: "Trending destinations",
      places: [
        { name: "Siargao", where: "General Luna, Siargao Island" },
        { name: "Baguio", where: "Baguio City, Benguet", tag: "Cool climate" },
        { name: "El Nido", where: "El Nido, Palawan", tag: "Adventure" },
      ],
      flow: ["Explore", "Plan", "Travel"],
    },
  },
  {
    slug: "trabawho",
    kind: "On-device AI booking",
    line: "Describe the problem at home in Taglish. A language model running on the phone turns it into a bookable job, and it keeps working in airplane mode.",
    points: ["On-device LLM", "Offline-first sync", "React Native", "TypeScript"],
    note: "Built in 21 hours with Team 404 at the AppBuildersPH Hackathon 2026.",
    theme: { bg: "rgb(6 24 74)", ink: "#f5f2ec", accent: "rgb(245 163 26)" },
    demo: {
      type: "booking",
      inputLabel: "Input, Taglish",
      input: "Ayaw gumana ng saksakan sa kusina, nag-spark kanina",
      model: "On-device model",
      card: "Booking card",
      rows: [
        ["Service", "Electrician"],
        ["Task", "Sparking outlet"],
        ["Urgency", "Emergency"],
        ["Hazard", "Electrical, keep clear"],
      ],
      footer: "Airplane mode on, still working",
    },
  },
  {
    slug: "groove",
    kind: "Community habit tracker",
    line: "Log what you did today, from running to reading to shipping code, and watch it fill a contribution grid. Then share the streak with a community feed.",
    points: ["Expo", "React Native", "Supabase", "Skia", "Reanimated"],
    theme: { bg: "rgb(245 242 236)", ink: "rgb(27 26 20)", accent: "rgb(240 138 46)" },
    demo: {
      type: "grid",
      label: "Daily log, last 16 weeks",
      habits: [
        { name: "Running", streak: "12 day streak" },
        { name: "Reading", streak: "9 day streak" },
        { name: "Development", streak: "31 day streak" },
      ],
    },
  },
];

export const getChapter = (slug: string) => chapters.find((c) => c.slug === slug);
