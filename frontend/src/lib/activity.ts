/** Emoji used in the photo fallback. Accepts either a type string or full metadata. */
export function activityEmoji(input: string | undefined | any): string {
  const t = typeof input === "string" ? input.toLowerCase() : "";
  const summary = typeof input === "object" && input ? String(input?.summary || "").toLowerCase() : "";
  const haystack = t + " " + summary;
  if (/football|soccer/.test(haystack) && !/club|league|federation/.test(haystack.replace(/played football|football game|football session/g, ""))) return "⚽";
  if (t.includes("football") || t.includes("soccer")) return "⚽";
  if (t.includes("basket") || /basketball/.test(summary)) return "🏀";
  if (t.includes("run") || /marathon|running/.test(summary)) return "🏃‍♀️";
  if (t.includes("train") || /training/.test(summary)) return "💪";
  if (t.includes("workshop") || /workshop/.test(summary)) return "✨";
  if (t.includes("meeting") || /meeting|gathered/.test(summary)) return "🌸";
  if (t.includes("decision") || t.includes("vote") || t.includes("governance") || /decision|vote/.test(summary)) return "🗳️";
  return "⭐";
}

/** Pick a gradient class for the photo fallback. Stable per activity type. */
export function activityGradient(input: string | undefined | any): string {
  const t = typeof input === "string" ? input.toLowerCase() : "";
  const summary = typeof input === "object" && input ? String(input?.summary || "").toLowerCase() : "";
  if (t.includes("workshop") || /workshop/.test(summary)) return "gradient-sky";
  if (t.includes("football") || t.includes("soccer") || /played football/.test(summary)) return "gradient-pitch";
  if (t.includes("basket")) return "gradient-sun";
  if (t.includes("meeting") || /gathered/.test(summary)) return "gradient-rose";
  if (t.includes("governance") || t.includes("decision")) return "gradient-plum";
  if (t.includes("train") || /training/.test(summary)) return "gradient-rust";
  return "gradient-rust";
}

/** Cycle of accent colors used for cards/stickers when we need variety. */
const COLOR_CYCLE = ["sun", "pitch", "sky", "rose", "plum", "accent"] as const;
export function cycledColor(index: number): typeof COLOR_CYCLE[number] {
  return COLOR_CYCLE[index % COLOR_CYCLE.length];
}

/** Format duration nicely. 30 → "30 min", 60 → "1 hour", 1200 → "20 hours". */
export function formatDuration(minutes: number | undefined | null): string {
  if (!minutes || minutes <= 0) return "";
  if (minutes < 60) return `${minutes} min`;
  const hours = minutes / 60;
  if (Number.isInteger(hours)) return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  const whole = Math.floor(hours);
  const rem = minutes - whole * 60;
  return `${whole} ${whole === 1 ? "hour" : "hours"} ${rem} min`;
}

/** Human-readable date. Parses ISO date-only strings ("YYYY-MM-DD") as calendar
 *  dates (no timezone shift), so the same date displays consistently in any TZ. */
export function formatDate(input: string | number | undefined): string {
  if (!input) return "";
  try {
    let d: Date;
    if (typeof input === "string") {
      const m = input.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (m) {
        // Construct in local time at noon to avoid any DST edge effect
        d = new Date(parseInt(m[1]), parseInt(m[2]) - 1, parseInt(m[3]), 12, 0, 0);
      } else {
        d = new Date(input);
      }
    } else {
      d = new Date(input * 1000);
    }
    return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  } catch {
    return String(input);
  }
}

/**
 * Best-guess activity category from explicit type + summary text.
 * The type field is preferred. The summary is consulted only when the type is
 * generic ("activity", "session", "") AND the summary mentions a *specific verb
 * or compound phrase* (not just a passing noun like "football club").
 */
type Category = "football" | "basket" | "workshop" | "training" | "meeting" | "decision" | "activity";

function categorize(metadata: any): Category {
  const type = String(metadata?.type || metadata?.activityType || "").toLowerCase();
  const summary = String(metadata?.summary || "").toLowerCase();

  // Explicit type wins
  if (type.includes("football") || type.includes("soccer")) return "football";
  if (type.includes("basket")) return "basket";
  if (type.includes("workshop")) return "workshop";
  if (type.includes("train"))   return "training";
  if (type.includes("meeting")) return "meeting";
  if (type.includes("decision") || type.includes("governance") || type.includes("vote")) return "decision";

  // Type is generic — sniff summary, with strict patterns (avoid incidental mentions)
  if (/\bworkshop(s|ped|ping)?\b/.test(summary)) return "workshop";
  if (/\btraining\b|\btrain(ed|ing)\b/.test(summary)) return "training";
  if (/\bmeeting\b|\bgathered\b|\bcame together\b/.test(summary)) return "meeting";
  if (/\bdecide(d)?\b|\bdecision\b|\bvote(d)?\b/.test(summary)) return "decision";
  // Football: require an action verb pairing, not just the noun ("football club" doesn't count)
  if (/\bplayed (football|soccer)\b|\bfootball (game|match|session|practice)\b|\bkicked\b/.test(summary)) return "football";
  if (/\bplayed basketball\b|\bbasketball (game|match|session|practice)\b/.test(summary)) return "basket";

  return "activity";
}

/** Build a celebratory phrase, with activity-typed verbs. */
export function bigPhrase(metadata: any): string {
  const count = metadata?.participantCount;
  const mins  = metadata?.durationMinutes;
  const dur   = formatDuration(mins);
  const cat   = categorize(metadata);

  if (count === 1) {
    if (cat === "football")  return dur ? `Solo football · ${dur}` : "Solo football";
    if (cat === "basket")    return dur ? `Solo basketball · ${dur}` : "Solo basketball";
    if (cat === "workshop")  return dur ? `Joined a workshop · ${dur}` : "Joined a workshop";
    if (cat === "training")  return dur ? `Solo training · ${dur}` : "Solo training";
    if (cat === "meeting")   return dur ? `Solo · ${dur}` : "Solo";
    if (cat === "decision")  return "A decision";
    return dur ? `Solo · ${dur}` : "Solo";
  }

  if (!count) {
    if (cat === "workshop")  return dur ? `A workshop · ${dur}` : "A workshop";
    if (cat === "training")  return dur ? `Training · ${dur}` : "Training";
    if (cat === "meeting")   return dur ? `We gathered · ${dur}` : "We gathered";
    if (cat === "decision")  return "We made a decision";
    return "We came together";
  }

  const who = `${count} people`;
  if (cat === "football")  return dur ? `${who} played football for ${dur}` : `${who} played football`;
  if (cat === "basket")    return dur ? `${who} played basketball for ${dur}` : `${who} played basketball`;
  if (cat === "workshop")  return dur ? `${who} joined a workshop · ${dur}` : `${who} joined a workshop`;
  if (cat === "training")  return dur ? `${who} trained for ${dur}` : `${who} trained together`;
  if (cat === "meeting")   return dur ? `${who} gathered for ${dur}` : `${who} gathered`;
  if (cat === "decision")  return `${who} made a decision`;
  return dur ? `${who} spent ${dur} together` : `${who} came together`;
}

export function photoUrl(cid: string): string {
  if (!cid) return "";
  if (cid.startsWith("http")) return cid;
  return `https://gateway.pinata.cloud/ipfs/${cid}`;
}

/** Turn an on-chain entity_id ("Sarreya Sport") into a URL-friendly slug. */
export function entitySlug(entityId: string | undefined): string {
  if (!entityId) return "";
  return entityId
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
