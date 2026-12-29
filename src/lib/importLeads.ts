import Papa from "papaparse";
import type { Lead, WebsiteStatus } from "../data/mockLeads";

export const LEAD_LISTS = [
  "Mobile Detailers",
  "Auto Repair",
  "Tint Shops",
  "Car Washes",
  "Body Shops",
  "Snow Removal",
];

export type Issue = "duplicate" | "no-city" | "no-phone";

export const ISSUE_LABEL: Record<Issue, string> = {
  duplicate: "Duplicate phone number",
  "no-city": "City missing",
  "no-phone": "No phone number",
};

export type ImportRow = {
  id: number;
  lead: Omit<Lead, "id" | "list">;
  issues: Issue[];
  include: boolean;
};

type Field = "name" | "phone" | "category" | "website" | "contact" | "rating" | "reviews" | "address";

// Column order used when the file has no header row (matches the sheet you were given)
const DEFAULT_ORDER: Field[] = ["name", "phone", "category", "website", "contact", "rating", "reviews", "address"];

const MATCHERS: Record<Field, RegExp> = {
  name: /^(business|name|company)/i,
  phone: /phone/i,
  category: /categor|type/i,
  website: /website/i,
  contact: /contact|owner/i,
  rating: /rating|stars/i,
  reviews: /review/i,
  address: /address|location/i,
};

export const normalizePhone = (raw: string) => {
  const digits = raw.replace(/\D/g, "");
  return digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
};

export function readTable(file: File): Promise<string[][]> {
  return new Promise((resolve, reject) => {
    Papa.parse<string[]>(file, {
      skipEmptyLines: "greedy",
      complete: (res) => resolve(res.data),
      error: (err) => reject(err),
    });
  });
}

function detectColumns(table: string[][]) {
  const header = table[0] ?? [];
  const hasHeader = header.some((c) => /phone/i.test(c));
  const cols: Partial<Record<Field, number>> = {};

  if (!hasHeader) {
    DEFAULT_ORDER.forEach((f, i) => (cols[f] = i));
    return { cols, body: table };
  }
  for (const f of DEFAULT_ORDER) {
    const i = header.findIndex((h) => MATCHERS[f].test(h));
    if (i >= 0) cols[f] = i;
  }
  return { cols, body: table.slice(1) };
}

export function toWebsiteStatus(raw: string): WebsiteStatus {
  const s = raw.toLowerCase();
  if (s.includes("none")) return "none";
  if (s.includes("unclear")) return "unclear";
  if (s.includes("template")) return "template";
  if (s.includes("has")) return "has";
  return "unchecked";
}

// Handles: "1325 Zephyr Ct, San Jose 95127", "Fresno, CA 93711", "Santa Clara 95050 (mobile)",
// "12430 Montague St UNIT 219 (city cut off)"
export function parseAddress(raw: string) {
  const cutOff = /cut off/i.test(raw);
  const cleaned = raw.replace(/\([^)]*\)/g, "").trim();
  const parts = cleaned.split(",").map((p) => p.trim()).filter(Boolean);
  if (!parts.length) return { address: "", city: "", state: "CA", zip: "" };

  let last = parts[parts.length - 1];
  let zip = "";
  const zipMatch = last.match(/\b(\d{5})\s*$/);
  if (zipMatch) {
    zip = zipMatch[1];
    last = last.slice(0, zipMatch.index).trim();
  }

  let state = "CA"; // every lead in the sheet is in California; override if the file says otherwise
  let city = "";
  let street = "";

  if (/^[A-Z]{2}$/.test(last)) {
    state = last;
    parts.pop();
    city = parts.pop() ?? "";
    street = parts.join(", ");
  } else if (parts.length > 1 || zip) {
    // last chunk is the city (zip already removed)
    city = last;
    parts.pop();
    street = parts.join(", ");
  } else {
    // a single chunk with no zip is just a street address
    street = last;
  }

  if (cutOff) city = "";
  return { address: street, city, state, zip };
}

export function buildRows(table: string[][], existingPhones: Set<string>): ImportRow[] {
  const { cols, body } = detectColumns(table);
  const seen = new Set(existingPhones);

  return body
    .map((r, i): ImportRow => {
      const get = (f: Field) => (cols[f] !== undefined ? (r[cols[f]!] ?? "").trim() : "");
      const phone = get("phone");
      const key = normalizePhone(phone);
      const addr = parseAddress(get("address"));
      const rating = parseFloat(get("rating"));
      const reviews = parseInt(get("reviews"), 10);

      const issues: Issue[] = [];
      if (!key) issues.push("no-phone");
      else if (seen.has(key)) issues.push("duplicate");
      else seen.add(key);
      if (!addr.city) issues.push("no-city");

      return {
        id: i,
        issues,
        include: !issues.includes("duplicate") && !issues.includes("no-phone"),
        lead: {
          name: get("name"),
          phone,
          contact: get("contact") || undefined,
          city: addr.city,
          state: addr.state,
          status: "new",
          category: get("category") || undefined,
          websiteStatus: toWebsiteStatus(get("website")),
          rating: Number.isNaN(rating) ? undefined : rating,
          reviews: Number.isNaN(reviews) ? undefined : reviews,
          address: addr.address || undefined,
          zip: addr.zip || undefined,
        },
      };
    })
    .filter((row) => row.lead.name);
}

// The list comes from the sheet's own category, or "Imported" when it has none
export function toLead(row: ImportRow, batchId: string, memberId: string): Lead {
  return {
    ...row.lead,
    id: `imp-${batchId}-${row.id}`,
    list: row.lead.category ?? "Imported",
    assignedTo: memberId,
  };
}