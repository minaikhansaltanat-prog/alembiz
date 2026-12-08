import { projects } from "./projects";

// Temporary figures for the home page counters, requested by the client until the CRM supplies confirmed numbers.
// The UI shows a "temporary" badge next to every one of them: never present these as verified.
// Projects counts the catalogue (flagships are part of it), the other three are placeholders.
export const homeStats = {
  participants: 150,
  countries: 12,
  projects: projects.length,
  events: 8,
} as const;
