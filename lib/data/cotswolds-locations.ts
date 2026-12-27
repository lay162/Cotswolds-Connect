import { locationIdFromSlug } from "./location-id";

export type SettlementType =
  | "city"
  | "town"
  | "village"
  | "hamlet"
  | "locality";

export type CotswoldsLocationSeed = {
  slug: string;
  name: string;
  countySlug: string;
  districtSlug?: string;
  settlementType: SettlementType;
  localArea?: string;
};

export const COTSWOLDS_COUNTIES = [
  { slug: "gloucestershire", name: "Gloucestershire" },
  { slug: "oxfordshire", name: "Oxfordshire" },
  { slug: "warwickshire", name: "Warwickshire" },
  { slug: "worcestershire", name: "Worcestershire" },
  { slug: "wiltshire", name: "Wiltshire" },
] as const;

export const COTSWOLDS_DISTRICTS = [
  { slug: "cotswold", name: "Cotswold", countySlug: "gloucestershire" },
  { slug: "cheltenham", name: "Cheltenham", countySlug: "gloucestershire" },
  { slug: "tewkesbury", name: "Tewkesbury", countySlug: "gloucestershire" },
  { slug: "stroud", name: "Stroud", countySlug: "gloucestershire" },
  { slug: "forest-of-dean", name: "Forest of Dean", countySlug: "gloucestershire" },
  { slug: "west-oxfordshire", name: "West Oxfordshire", countySlug: "oxfordshire" },
  { slug: "wychavon", name: "Wychavon", countySlug: "worcestershire" },
] as const;

const RAW_LOCATIONS: CotswoldsLocationSeed[] = [
  { slug: "greet", name: "Greet", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "hamlet" },
  { slug: "winchcombe", name: "Winchcombe", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "town" },
  { slug: "broadway", name: "Broadway", countySlug: "worcestershire", districtSlug: "wychavon", settlementType: "village" },
  { slug: "stanton", name: "Stanton", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "village" },
  { slug: "snowshill", name: "Snowshill", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "village" },
  { slug: "toddington", name: "Toddington", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "village" },
  { slug: "chipping-campden", name: "Chipping Campden", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "town" },
  { slug: "blockley", name: "Blockley", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "mickleton", name: "Mickleton", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "ebrington", name: "Ebrington", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "stow-on-the-wold", name: "Stow-on-the-Wold", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "town" },
  { slug: "bourton-on-the-water", name: "Bourton-on-the-Water", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "moreton-in-marsh", name: "Moreton-in-Marsh", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "town" },
  { slug: "northleach", name: "Northleach", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "town" },
  { slug: "lower-slaughter", name: "Lower Slaughter", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village", localArea: "The Slaughters" },
  { slug: "upper-slaughter", name: "Upper Slaughter", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village", localArea: "The Slaughters" },
  { slug: "bibury", name: "Bibury", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "burford", name: "Burford", countySlug: "oxfordshire", districtSlug: "west-oxfordshire", settlementType: "town" },
  { slug: "cirencester", name: "Cirencester", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "town" },
  { slug: "cheltenham", name: "Cheltenham", countySlug: "gloucestershire", districtSlug: "cheltenham", settlementType: "town" },
  { slug: "charlton-kings", name: "Charlton Kings", countySlug: "gloucestershire", districtSlug: "cheltenham", settlementType: "village" },
  { slug: "tetbury", name: "Tetbury", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "town" },
  { slug: "painswick", name: "Painswick", countySlug: "gloucestershire", districtSlug: "stroud", settlementType: "village" },
  { slug: "stroud", name: "Stroud", countySlug: "gloucestershire", districtSlug: "stroud", settlementType: "town" },
  { slug: "nailsworth", name: "Nailsworth", countySlug: "gloucestershire", districtSlug: "stroud", settlementType: "town" },
  { slug: "minchinhampton", name: "Minchinhampton", countySlug: "gloucestershire", districtSlug: "stroud", settlementType: "village" },
  { slug: "lechlade", name: "Lechlade", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "town" },
  { slug: "fairford", name: "Fairford", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "town" },
  { slug: "kemble", name: "Kemble", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "south-cerney", name: "South Cerney", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "eastleach", name: "Eastleach", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "cricklade", name: "Cricklade", countySlug: "wiltshire", settlementType: "town" },
  { slug: "malmesbury", name: "Malmesbury", countySlug: "wiltshire", settlementType: "town" },
  { slug: "chipping-norton", name: "Chipping Norton", countySlug: "oxfordshire", districtSlug: "west-oxfordshire", settlementType: "town" },
  { slug: "charlbury", name: "Charlbury", countySlug: "oxfordshire", districtSlug: "west-oxfordshire", settlementType: "town" },
  { slug: "kingham", name: "Kingham", countySlug: "oxfordshire", districtSlug: "west-oxfordshire", settlementType: "village" },
  { slug: "woodstock", name: "Woodstock", countySlug: "oxfordshire", districtSlug: "west-oxfordshire", settlementType: "town" },
  { slug: "witney", name: "Witney", countySlug: "oxfordshire", districtSlug: "west-oxfordshire", settlementType: "town" },
  { slug: "bampton", name: "Bampton", countySlug: "oxfordshire", districtSlug: "west-oxfordshire", settlementType: "town" },
  { slug: "carterton", name: "Carterton", countySlug: "oxfordshire", districtSlug: "west-oxfordshire", settlementType: "town" },
  { slug: "shipston-on-stour", name: "Shipston-on-Stour", countySlug: "warwickshire", settlementType: "town" },
  { slug: "ilmington", name: "Ilmington", countySlug: "warwickshire", settlementType: "village" },
  { slug: "longborough", name: "Longborough", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "naunton", name: "Naunton", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "guiting-power", name: "Guiting Power", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "didbrook", name: "Didbrook", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "village" },
  { slug: "stanway", name: "Stanway", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "village" },
  { slug: "hailes", name: "Hailes", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "hamlet" },
  { slug: "sedgeberrow", name: "Sedgeberrow", countySlug: "worcestershire", districtSlug: "wychavon", settlementType: "village" },
  { slug: "badsey", name: "Badsey", countySlug: "worcestershire", districtSlug: "wychavon", settlementType: "village" },
  { slug: "bretforton", name: "Bretforton", countySlug: "worcestershire", districtSlug: "wychavon", settlementType: "village" },
  { slug: "dumbleton", name: "Dumbleton", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "village" },
  { slug: "alderton", name: "Alderton", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "village" },
  { slug: "gotherington", name: "Gotherington", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "village" },
  { slug: "bishops-cleeve", name: "Bishops Cleeve", countySlug: "gloucestershire", districtSlug: "tewkesbury", settlementType: "village" },
  { slug: "prestbury", name: "Prestbury", countySlug: "gloucestershire", districtSlug: "cheltenham", settlementType: "village" },
  { slug: "ampney-crucis", name: "Ampney Crucis", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "daglingworth", name: "Daglingworth", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "sherborne", name: "Sherborne", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "windrush", name: "Windrush", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "great-rissington", name: "Great Rissington", countySlug: "gloucestershire", districtSlug: "cotswold", settlementType: "village" },
  { slug: "great-tew", name: "Great Tew", countySlug: "oxfordshire", districtSlug: "west-oxfordshire", settlementType: "village" },
  { slug: "little-tew", name: "Little Tew", countySlug: "oxfordshire", districtSlug: "west-oxfordshire", settlementType: "village" },
  { slug: "hook-norton", name: "Hook Norton", countySlug: "oxfordshire", districtSlug: "west-oxfordshire", settlementType: "village" },
];

export type LocationRecord = CotswoldsLocationSeed & {
  id: string;
  countyName: string;
  districtName?: string;
  seoTitle: string;
  seoDescription: string;
};

export const COTSWOLDS_LOCATIONS: LocationRecord[] = RAW_LOCATIONS.map((loc) => {
  const county = COTSWOLDS_COUNTIES.find((c) => c.slug === loc.countySlug);
  const district = loc.districtSlug
    ? COTSWOLDS_DISTRICTS.find((d) => d.slug === loc.districtSlug)
    : undefined;
  return {
    ...loc,
    id: locationIdFromSlug(loc.slug),
    countyName: county?.name ?? loc.countySlug,
    districtName: district?.name,
    seoTitle: `${loc.name} — local businesses, events & community`,
    seoDescription: `Discover businesses, services, events and community in ${loc.name}, ${county?.name ?? "the Cotswolds"}.`,
  };
});

/** @deprecated use LocationRecord */
export type TownRecord = LocationRecord;

export function getAllLocationSlugs(): string[] {
  return COTSWOLDS_LOCATIONS.map((l) => l.slug);
}