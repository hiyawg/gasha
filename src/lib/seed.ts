import type { PoolClient } from "pg";
import type { HealthPricing, MotorPricing } from "./pricing";

// Sample insurers and products for the demo. None of these are real companies,
// products or prices: replace them with data supplied by partner insurers.

const insurers = [
  { id: "ins-a", name: "Sample Insurer A", am: "ናሙና መድን ሀ" },
  { id: "ins-b", name: "Sample Insurer B", am: "ናሙና መድን ለ" },
  { id: "ins-c", name: "Sample Insurer C", am: "ናሙና መድን ሐ" },
  { id: "ins-d", name: "Sample Insurer D", am: "ናሙና መድን መ" },
  { id: "ins-e", name: "Sample Insurer E", am: "ናሙና መድን ሠ" },
];

const ex = {
  licence: { en: "Driver without a valid licence", am: "ሕጋዊ መንጃ ፈቃድ የሌለው አሽከርካሪ" },
  alcohol: { en: "Driving under the influence of alcohol or drugs", am: "በአልኮል ወይም በዕፅ ተጽዕኖ ማሽከርከር" },
  wear: { en: "Wear, tear and mechanical breakdown", am: "እርጅናና የሜካኒካል ብልሽት" },
  riot: { en: "Riot, strike and civil commotion", am: "አመፅ፣ አድማና ሕዝባዊ ሁከት" },
  rideHail: { en: "Private car used for ride-hailing without telling the insurer", am: "የግል መኪና ለድርጅቱ ሳይነገር ለራይድ አገልግሎት መዋል" },
  cosmetic: { en: "Cosmetic and elective treatment", am: "የውበትና በምርጫ የሚደረግ ሕክምና" },
  preexisting: { en: "Existing conditions during the waiting period", am: "በመጠበቂያ ጊዜ ውስጥ ቀድሞ የነበሩ ሕመሞች" },
  maternity: { en: "Pregnancy and childbirth", am: "እርግዝናና ወሊድ" },
  chronic: { en: "Long-term treatment of chronic illness", am: "የሥር የሰደደ ሕመም የረጅም ጊዜ ሕክምና" },
  outpatient: { en: "Clinic visits and medicine outside hospital", am: "ከሆስፒታል ውጭ የክሊኒክ ጉብኝትና መድኃኒት" },
};

type Motor = [string, string, string, Record<string, number | boolean>, MotorPricing];
const motor: Motor[] = [
  ["ins-a", "Motor Plus", "ሞተር ፕላስ",
    { own_damage: true, theft: true, fire: true, riot: true, windscreen: true, tpl_property: 500000, passenger: 100000, towing: 5000, garage_choice: true, excess_pct: 10, excess_min: 2500, depreciation: false, ncd_max: 40, claim_days: 21 },
    { rate: 0.034, min: 8000, use: { private: 1, commercial: 1.2, taxi: 1.5 }, oldCarAge: 10, oldCarLoad: 1.15 }],
  ["ins-b", "Drive Standard", "ድራይቭ ስታንዳርድ",
    { own_damage: true, theft: true, fire: true, riot: false, windscreen: false, tpl_property: 250000, passenger: 50000, towing: 2000, garage_choice: false, excess_pct: 15, excess_min: 3000, depreciation: true, ncd_max: 30, claim_days: 30 },
    { rate: 0.026, min: 6000, use: { private: 1, commercial: 1.25, taxi: 1.6 }, oldCarAge: 8, oldCarLoad: 1.25 }],
  ["ins-c", "Comprehensive Basic", "መሠረታዊ ሙሉ መድን",
    { own_damage: true, theft: true, fire: true, riot: false, windscreen: true, tpl_property: 200000, passenger: 40000, towing: 0, garage_choice: false, excess_pct: 20, excess_min: 5000, depreciation: true, ncd_max: 25, claim_days: 45 },
    { rate: 0.022, min: 5500, use: { private: 1, commercial: 1.3, taxi: 1.7 }, oldCarAge: 10, oldCarLoad: 1.2 }],
  ["ins-d", "AutoCare", "አውቶ ኬር",
    { own_damage: true, theft: true, fire: true, riot: true, windscreen: true, tpl_property: 400000, passenger: 75000, towing: 3000, garage_choice: true, excess_pct: 10, excess_min: 3000, depreciation: false, ncd_max: 35, claim_days: 25 },
    { rate: 0.03, min: 7000, use: { private: 1, commercial: 1.2, taxi: 1.45 }, oldCarAge: 12, oldCarLoad: 1.1 }],
  ["ins-e", "Motor Gold", "ሞተር ጎልድ",
    { own_damage: true, theft: true, fire: true, riot: true, windscreen: true, tpl_property: 1000000, passenger: 150000, towing: 8000, garage_choice: true, excess_pct: 5, excess_min: 2000, depreciation: false, ncd_max: 50, claim_days: 14 },
    { rate: 0.041, min: 10000, use: { private: 1, commercial: 1.15, taxi: 1.4 }, oldCarAge: 15, oldCarLoad: 1.1 }],
];

type Health = [string, string, string, Record<string, number | boolean>, HealthPricing];
const health: Health[] = [
  ["ins-a", "Family Health", "የቤተሰብ ጤና",
    { annual_limit: 300000, inpatient: true, outpatient_limit: 30000, maternity: true, chronic: true, dental_optical: false, abroad: false, copay_pct: 10, preexisting_wait: 12, network: 45 },
    { bands: [[0, 17, 4200], [18, 35, 7800], [36, 50, 10500], [51, 65, 16000], [66, 120, 24000]] }],
  ["ins-b", "Health Basic", "መሠረታዊ ጤና",
    { annual_limit: 150000, inpatient: true, outpatient_limit: 0, maternity: false, chronic: false, dental_optical: false, abroad: false, copay_pct: 20, preexisting_wait: 24, network: 20 },
    { bands: [[0, 17, 2500], [18, 35, 4800], [36, 50, 6500], [51, 65, 9800], [66, 120, 15000]] }],
  ["ins-c", "CarePlus", "ኬር ፕላስ",
    { annual_limit: 500000, inpatient: true, outpatient_limit: 50000, maternity: true, chronic: true, dental_optical: true, abroad: false, copay_pct: 10, preexisting_wait: 12, network: 60 },
    { bands: [[0, 17, 6000], [18, 35, 11000], [36, 50, 14500], [51, 65, 21000], [66, 120, 32000]] }],
  ["ins-e", "Global Health", "ግሎባል ጤና",
    { annual_limit: 1500000, inpatient: true, outpatient_limit: 100000, maternity: true, chronic: true, dental_optical: true, abroad: true, copay_pct: 0, preexisting_wait: 6, network: 80 },
    { bands: [[0, 17, 12000], [18, 35, 21000], [36, 50, 28000], [51, 65, 40000], [66, 120, 60000]] }],
];

// Rough response behaviour per sample insurer: [median hours to reply, share that never reply]
const behaviour: Record<string, [number, number]> = {
  "ins-a": [10, 0.05], "ins-b": [30, 0.15], "ins-c": [70, 0.4], "ins-d": [6, 0], "ins-e": [20, 0.1],
};

export async function seed(c: PoolClient) {
  for (const i of insurers) {
    await c.query("insert into insurers (id, name, name_am, is_sample) values ($1, $2, $3, true)", [i.id, i.name, i.am]);
  }

  const insProd = "insert into products (id, insurer_id, line, name, name_am, features, exclusions, pricing) values ($1, $2, $3, $4, $5, $6, $7, $8)";
  for (const [ins, name, am, f, p] of motor) {
    const exclusions = [ex.licence, ex.alcohol, ex.wear, ...(f.riot ? [] : [ex.riot]), ex.rideHail];
    await c.query(insProd, [`${ins}-motor`, ins, "motor", name, am, JSON.stringify(f), JSON.stringify(exclusions), JSON.stringify(p)]);
  }
  for (const [ins, name, am, f, p] of health) {
    const exclusions = [ex.cosmetic, ex.preexisting, ...(f.maternity ? [] : [ex.maternity]), ...(f.chronic ? [] : [ex.chronic]), ...(f.outpatient_limit ? [] : [ex.outpatient])];
    await c.query(insProd, [`${ins}-health`, ins, "health", name, am, JSON.stringify(f), JSON.stringify(exclusions), JSON.stringify(p)]);
  }

  await seedHistory(c);
}

// Past sample requests so the insurer response-time page has something to show.
async function seedHistory(c: PoolClient) {
  let s = 42;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const now = Date.now();
  const H = 3600_000;

  for (let n = 0; n < 24; n++) {
    const created = now - (3 + rand() * 40) * 24 * H;
    const line = rand() < 0.65 ? "motor" : "health";
    const details = line === "motor" ? { value: 800000 + Math.round(rand() * 30) * 100000, year: 2012 + Math.floor(rand() * 13), use: "private" } : { age: 25 + Math.floor(rand() * 30), partnerAge: null, children: Math.floor(rand() * 3) };
    const [{ id: reqId }] = (
      await c.query(
        "insert into requests (ref, kind, customer_name, phone, city, created_at, deadline_at, is_sample) values ($1, 'retail', 'Sample customer', '—', 'Addis Ababa', $2, $3, true) returning id",
        [`S-${String(n).padStart(4, "0")}`, Math.round(created), Math.round(created + 48 * H)],
      )
    ).rows;
    const [{ id: itemId }] = (await c.query("insert into request_items (request_id, line, details) values ($1, $2, $3) returning id", [reqId, line, JSON.stringify(details)])).rows;
    const pool = line === "motor" ? ["ins-a", "ins-b", "ins-c", "ins-d", "ins-e"] : ["ins-a", "ins-b", "ins-c", "ins-e"];
    for (const ins of pool.filter(() => rand() < 0.7)) {
      const [median, ghost] = behaviour[ins];
      const insRi = "insert into request_insurers (request_id, insurer_id, product_id, status, viewed_at, responded_at) values ($1, $2, $3, $4, $5, $6)";
      if (rand() < ghost) {
        await c.query(insRi, [reqId, ins, `${ins}-${line}`, rand() < 0.5 ? "viewed" : "sent", null, null]);
        continue;
      }
      const replied = Math.round(created + median * (0.4 + rand() * 1.4) * H);
      await c.query(insRi, [reqId, ins, `${ins}-${line}`, "quoted", Math.round(created + 2 * H), replied]);
      await c.query(
        "insert into quotes (request_id, item_id, insurer_id, premium, excess, valid_until, created_at) values ($1, $2, $3, $4, $5, $6, $7)",
        [reqId, itemId, ins, 8000 + Math.round(rand() * 400) * 100, "10% of claim, min ETB 3,000", replied + 30 * 24 * H, replied],
      );
    }
  }
}
