import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.daily(
  "purge expired photobooth moments",
  { hourUTC: 19, minuteUTC: 0 },
  internal.cards.purgeExpiredMoments
);

export default crons;
