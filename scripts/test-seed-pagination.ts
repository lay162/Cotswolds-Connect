import { resetLocalStore, readLocalStore } from "../lib/platform/local/store";
import {
  PAGINATION_DEMO_GLOS_COUNT,
  PAGINATION_DEMO_OXON_COUNT,
} from "../lib/platform/local/seed-pagination-demo";
import { ADMIN_BUSINESS_PAGE_SIZE } from "../lib/admin/hub-filter";

resetLocalStore();
const store = readLocalStore();
const glosCore = store.businesses.filter(
  (b) => b.countySlug === "gloucestershire" && !b.id.startsWith("biz-page-demo"),
);
const glosDemo = store.businesses.filter((b) => b.id.startsWith("biz-page-demo-glos"));
const oxonDemo = store.businesses.filter((b) => b.id.startsWith("biz-page-demo-oxon"));
if (glosDemo.length !== PAGINATION_DEMO_GLOS_COUNT) {
  throw new Error(`Expected ${PAGINATION_DEMO_GLOS_COUNT} Gloucestershire pagination demos`);
}
if (oxonDemo.length !== PAGINATION_DEMO_OXON_COUNT) {
  throw new Error(`Expected ${PAGINATION_DEMO_OXON_COUNT} Oxfordshire pagination demos`);
}
const regionalTotal = glosCore.length + glosDemo.length;
if (regionalTotal <= ADMIN_BUSINESS_PAGE_SIZE) {
  throw new Error("Regional scoped business count must exceed page size for pagination tests");
}
const foundingBiz = store.businesses.find((b) => b.id === "biz-cotswold-plumbing");
if (!foundingBiz?.ownerUserId) throw new Error("Core founding business record altered");
console.log(
  `PASS test:seed-pagination (regional businesses ${regionalTotal}, page size ${ADMIN_BUSINESS_PAGE_SIZE})`,
);