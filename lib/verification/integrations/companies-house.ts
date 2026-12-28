import { readFileSync } from "node:fs";
import { join } from "node:path";

export type CompaniesHouseCompany = {
  companyNumber: string;
  companyName: string;
  status: string;
  incorporatedOn: string;
  registeredOffice: string;
  sicCodes: string[];
  directors: { name: string; appointedOn: string; role: string }[];
  personsWithSignificantControl: { name: string; naturesOfControl: string[] }[];
};

export type CompaniesHouseLookupResult = {
  provider: "companies_house";
  requestedAt: string;
  completedAt: string;
  available: boolean;
  company: CompaniesHouseCompany | null;
  httpStatus?: number;
  errorCode?: "not_found" | "service_unavailable" | "invalid_number";
};

function normalizeCompanyNumber(raw: string): string {
  return raw.replace(/\s/g, "").toUpperCase().padStart(8, "0").slice(-8);
}

function loadFixtures(): CompaniesHouseCompany[] {
  const path = join(process.cwd(), "data/local/companies-house-fixtures.json");
  const raw = JSON.parse(readFileSync(path, "utf8")) as {
    companies: CompaniesHouseCompany[];
  };
  return raw.companies;
}

/**
 * Integration-ready Companies House client.
 * Local: reads official-style fixtures. Production: set COMPANIES_HOUSE_API_KEY and implement fetch.
 */
export async function lookupCompaniesHouse(
  companyNumber: string,
): Promise<CompaniesHouseLookupResult> {
  const requestedAt = new Date().toISOString();
  const normalized = normalizeCompanyNumber(companyNumber);
  if (!/^\d{8}$/.test(normalized)) {
    return {
      provider: "companies_house",
      requestedAt,
      completedAt: new Date().toISOString(),
      available: true,
      company: null,
      errorCode: "invalid_number",
    };
  }

  const apiKey = process.env.COMPANIES_HOUSE_API_KEY;
  if (apiKey) {
    // Future: fetch `https://api.company-information.service.gov.uk/company/${normalized}`
    return {
      provider: "companies_house",
      requestedAt,
      completedAt: new Date().toISOString(),
      available: false,
      company: null,
      errorCode: "service_unavailable",
      httpStatus: 501,
    };
  }

  const match = loadFixtures().find((c) => c.companyNumber === normalized);
  return {
    provider: "companies_house",
    requestedAt,
    completedAt: new Date().toISOString(),
    available: true,
    company: match ?? null,
    errorCode: match ? undefined : "not_found",
  };
}

export function normalizeLegalName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function companyNameMatchesListing(
  registeredName: string,
  tradingName: string,
): { match: boolean; confidence: number } {
  const a = normalizeLegalName(registeredName);
  const b = normalizeLegalName(tradingName);
  if (a === b) return { match: true, confidence: 1 };
  if (a.includes(b) || b.includes(a)) return { match: true, confidence: 0.88 };
  const aTokens = new Set(a.split(" ").filter((t) => t.length > 2));
  const bTokens = b.split(" ").filter((t) => t.length > 2);
  let overlap = 0;
  for (const t of bTokens) if (aTokens.has(t)) overlap++;
  if (overlap >= 2) return { match: true, confidence: 0.75 };
  return { match: false, confidence: 0.2 };
}

export function directorNameMatchesApplicant(
  directors: CompaniesHouseCompany["directors"],
  applicantLegalName: string,
): { match: boolean; exact: boolean } {
  const needle = normalizeLegalName(applicantLegalName);
  for (const d of directors) {
    const dn = normalizeLegalName(d.name);
    if (dn === needle) return { match: true, exact: true };
    const parts = needle.split(" ");
    const last = parts[parts.length - 1];
    if (last.length > 2 && dn.includes(last)) return { match: true, exact: false };
  }
  return { match: false, exact: false };
}