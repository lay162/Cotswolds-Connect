import type { CompaniesHouseCompany } from "./companies-house";

const API_BASE = "https://api.company-information.service.gov.uk";

type ApiCompanyProfile = {
  company_name?: string;
  company_status?: string;
  company_number?: string;
  date_of_creation?: string;
  registered_office_address?: {
    address_line_1?: string;
    locality?: string;
    postal_code?: string;
  };
  sic_codes?: string[];
};

type ApiOfficersList = {
  items?: {
    name?: string;
    appointed_on?: string;
    officer_role?: string;
    resigned_on?: string;
  }[];
};

function authHeader(apiKey: string): string {
  const token = Buffer.from(`${apiKey}:`, "utf8").toString("base64");
  return `Basic ${token}`;
}

function mapProfile(
  companyNumber: string,
  profile: ApiCompanyProfile,
  officers: ApiOfficersList["items"],
): CompaniesHouseCompany {
  const addr = profile.registered_office_address;
  const office = [addr?.address_line_1, addr?.locality, addr?.postal_code]
    .filter(Boolean)
    .join(", ");
  const activeDirectors =
    officers
      ?.filter((o) => !o.resigned_on && o.name)
      .map((o) => ({
        name: o.name!,
        appointedOn: o.appointed_on ?? "",
        role: o.officer_role ?? "director",
      })) ?? [];
  return {
    companyNumber,
    companyName: profile.company_name ?? "",
    status: (profile.company_status ?? "unknown").toLowerCase(),
    incorporatedOn: profile.date_of_creation ?? "",
    registeredOffice: office,
    sicCodes: profile.sic_codes ?? [],
    directors: activeDirectors,
    personsWithSignificantControl: [],
  };
}

/**
 * Live Companies House Public Data API (free register; API key required).
 * @see https://developer.company-information.service.gov.uk/
 */
export async function fetchCompaniesHouseFromApi(
  companyNumber: string,
  apiKey: string,
): Promise<{
  httpStatus: number;
  company: CompaniesHouseCompany | null;
  errorCode?: "not_found" | "service_unavailable" | "invalid_number" | "auth_failed";
}> {
  const url = `${API_BASE}/company/${companyNumber}`;
  try {
    const res = await fetch(url, {
      headers: {
        Authorization: authHeader(apiKey),
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(12_000),
    });
    if (res.status === 404) {
      return { httpStatus: 404, company: null, errorCode: "not_found" };
    }
    if (res.status === 401 || res.status === 403) {
      return { httpStatus: res.status, company: null, errorCode: "auth_failed" };
    }
    if (!res.ok) {
      return { httpStatus: res.status, company: null, errorCode: "service_unavailable" };
    }
    const profile = (await res.json()) as ApiCompanyProfile;
    let officers: ApiOfficersList["items"] = [];
    const offRes = await fetch(`${API_BASE}/company/${companyNumber}/officers`, {
      headers: {
        Authorization: authHeader(apiKey),
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(12_000),
    });
    if (offRes.ok) {
      const body = (await offRes.json()) as ApiOfficersList;
      officers = body.items;
    }
    return {
      httpStatus: res.status,
      company: mapProfile(companyNumber, profile, officers),
    };
  } catch {
    return { httpStatus: 0, company: null, errorCode: "service_unavailable" };
  }
}