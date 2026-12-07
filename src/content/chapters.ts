/**
 * Home "Selected work" chapters (prototype: two projects).
 *
 * Copy is taken from the owner's portfolio (saintsportfolio.vercel.app) and
 * docs/content.md — nothing invented. Each chapter carries the words for its
 * live demo: the thing the product does, rebuilt in HTML.
 */

export type Chapter = {
  slug: string;
  /** Short kind line above the name. */
  kind: string;
  /** One sentence. */
  line: string;
  /** Three features, or the stack. */
  points: string[];
  /** Highlighted note, if any. */
  note?: string;
  /** Colour world for the chapter, taken from the product's own UI. */
  theme?: { bg: string; ink: string; accent: string };
  demo:
    | { type: "pipeline"; label: string; steps: string[]; done: string }
    | {
        type: "booking";
        inputLabel: string;
        input: string;
        model: string;
        card: string;
        rows: [string, string][];
        footer: string;
      };
};

export const chapters: Chapter[] = [
  {
    slug: "easyhire-va-solutions",
    kind: "Recruitment platform · Client",
    line: "A recruitment platform for Filipino virtual assistants where every employer is checked by a person before a role goes live.",
    // The three features are the demo's steps, so they are not listed twice.
    points: [],
    demo: {
      type: "pipeline",
      label: "Hiring flow",
      steps: ["Verified employer pipeline", "Job board and applications", "Shortlist, message, interview"],
      done: "Checked by a person",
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
];
