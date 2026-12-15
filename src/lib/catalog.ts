// The standard coverage schema. Every insurer's product is mapped onto these
// features, which is what makes side-by-side comparison fair.

export type Lang = "en" | "am";
export type Text = Record<Lang, string>;

export type FeatureKind = "bool" | "money" | "percent" | "number";

export type Feature = {
  key: string;
  kind: FeatureKind;
  // Which direction is better for the customer.
  better: "higher" | "lower";
  label: Text;
  help: Text;
  unit?: Text;
};

export type RetailLine = "motor" | "health";

export const RETAIL_LINES: Record<RetailLine, { title: Text; blurb: Text; features: Feature[] }> = {
  motor: {
    title: { en: "Comprehensive car insurance", am: "ሙሉ የመኪና መድን" },
    blurb: {
      en: "Third-party cover is required by law. Comprehensive cover adds your own car: accidents, theft and fire. Prices differ a lot between insurers, and so does what they pay for.",
      am: "የሶስተኛ ወገን መድን በሕግ ግዴታ ነው። ሙሉ መድን የራስዎን መኪና ይሸፍናል፤ አደጋ፣ ስርቆትና እሳት። ዋጋውም የሚከፈለውም በመድን ድርጅቶች መካከል ይለያያል።",
    },
    features: [
      { key: "own_damage", kind: "bool", better: "higher", label: { en: "Accident damage to your car", am: "በአደጋ በመኪናዎ ላይ የሚደርስ ጉዳት" }, help: { en: "Repairs to your own car after a collision, whoever was at fault.", am: "ጥፋቱ የማንም ይሁን፣ ከግጭት በኋላ የራስዎ መኪና ጥገና።" } },
      { key: "theft", kind: "bool", better: "higher", label: { en: "Theft of the car", am: "የመኪና ስርቆት" }, help: { en: "Pays the car's value if it is stolen and not found.", am: "መኪናው ተሰርቆ ካልተገኘ ዋጋውን ይከፍላል።" } },
      { key: "fire", kind: "bool", better: "higher", label: { en: "Fire", am: "እሳት" }, help: { en: "Damage from fire or explosion.", am: "በእሳት ወይም በፍንዳታ የሚደርስ ጉዳት።" } },
      { key: "riot", kind: "bool", better: "higher", label: { en: "Riot and strike damage", am: "በአመፅና አድማ የሚደርስ ጉዳት" }, help: { en: "Often excluded unless added. Check this if you drive in town centres.", am: "ካልተጨመረ ብዙ ጊዜ አይሸፈንም።" } },
      { key: "windscreen", kind: "bool", better: "higher", label: { en: "Windscreen and glass", am: "የፊት መስታወትና መስታወቶች" }, help: { en: "Broken glass repaired without touching your no-claim discount.", am: "የተሰበረ መስታወት ያለጉዳት ቅናሽዎን ሳይነካ ይጠገናል።" } },
      { key: "tpl_property", kind: "money", better: "higher", label: { en: "Damage to others' property, up to", am: "በሌሎች ንብረት ላይ ለሚደርስ ጉዳት፣ እስከ" }, help: { en: "The most the policy pays when your car damages someone else's car, wall or shop.", am: "መኪናዎ የሌላ ሰው ንብረት ሲጎዳ ፖሊሲው የሚከፍለው ከፍተኛ መጠን።" } },
      { key: "passenger", kind: "money", better: "higher", label: { en: "Passenger injury, per person", am: "የተሳፋሪ ጉዳት፣ ለአንድ ሰው" }, help: { en: "Medical and injury cover for people in your car.", am: "በመኪናዎ ውስጥ ላሉ ሰዎች የህክምናና የጉዳት ሽፋን።" } },
      { key: "towing", kind: "money", better: "higher", label: { en: "Towing after an accident, up to", am: "ከአደጋ በኋላ መጎተቻ፣ እስከ" }, help: { en: "Cost of moving the car to a garage.", am: "መኪናውን ወደ ጋራዥ የማድረሻ ወጪ።" } },
      { key: "garage_choice", kind: "bool", better: "higher", label: { en: "You choose the garage", am: "ጋራዡን እርስዎ ይመርጣሉ" }, help: { en: "If not, the insurer sends the car to its own approved garage.", am: "ካልሆነ መድን ድርጅቱ ወደራሱ ጋራዥ ይልካል።" } },
      { key: "excess_pct", kind: "percent", better: "lower", label: { en: "Excess: your share of each claim", am: "ተቀናሽ፦ ከእያንዳንዱ ካሳ የእርስዎ ድርሻ" }, help: { en: "The part of every claim you pay yourself. Lower is better for you, but usually costs more.", am: "ከእያንዳንዱ ካሳ እርስዎ የሚከፍሉት ድርሻ። ዝቅ ማለቱ ይሻላል፣ ግን ዋጋው ይጨምራል።" } },
      { key: "excess_min", kind: "money", better: "lower", label: { en: "Minimum excess", am: "ዝቅተኛ ተቀናሽ" }, help: { en: "You pay at least this much of any claim.", am: "ከማንኛውም ካሳ ቢያንስ ይህን ይከፍላሉ።" } },
      { key: "depreciation", kind: "bool", better: "lower", label: { en: "Deducts depreciation on parts", am: "በመለዋወጫ ላይ የእርጅና ቅናሽ ይቀንሳል" }, help: { en: "If yes, new parts are paid at a reduced value and you pay the difference.", am: "አዎ ከሆነ አዲስ መለዋወጫ በቀነሰ ዋጋ ይከፈላል፣ ልዩነቱን እርስዎ ይከፍላሉ።" } },
      { key: "ncd_max", kind: "percent", better: "higher", label: { en: "No-claim discount, up to", am: "ካሳ ያለመጠየቅ ቅናሽ፣ እስከ" }, help: { en: "Discount on renewal for each year without a claim.", am: "ካሳ ሳይጠይቁ ላለፈ ዓመት በእድሳት ላይ የሚሰጥ ቅናሽ።" } },
      { key: "claim_days", kind: "number", better: "lower", label: { en: "Days to settle a claim (insurer's target)", am: "ካሳ ለመክፈል የሚወስደው ቀን (የድርጅቱ ግብ)" }, help: { en: "What the insurer commits to. Our tracker will show real numbers once claims flow through the platform.", am: "ድርጅቱ የገባው ቃል። ትክክለኛው ቁጥር በመድረኩ ላይ ይታያል።" }, unit: { en: "days", am: "ቀን" } },
    ],
  },
  health: {
    title: { en: "Health insurance for you and your family", am: "ለእርስዎና ለቤተሰብዎ የጤና መድን" },
    blurb: {
      en: "Private health cover pays hospital and clinic bills up to a yearly limit. Compare the limit, what is left out, and how long you wait before existing conditions are covered.",
      am: "የግል የጤና መድን የሆስፒታልና የክሊኒክ ወጪን እስከ ዓመታዊ ገደብ ይከፍላል። ገደቡን፣ የማይሸፈነውን እና የቆዩ ሕመሞች ለመሸፈን የሚጠበቀውን ጊዜ ያወዳድሩ።",
    },
    features: [
      { key: "annual_limit", kind: "money", better: "higher", label: { en: "Yearly limit per person", am: "ለአንድ ሰው ዓመታዊ ገደብ" }, help: { en: "The most the policy pays for one person in a year.", am: "ፖሊሲው ለአንድ ሰው በዓመት የሚከፍለው ከፍተኛ መጠን።" } },
      { key: "inpatient", kind: "bool", better: "higher", label: { en: "Hospital stays and surgery", am: "የሆስፒታል ቆይታና ቀዶ ሕክምና" }, help: { en: "Admission, surgery, ward and theatre costs.", am: "የመተኛት፣ የቀዶ ሕክምናና የክፍል ወጪዎች።" } },
      { key: "outpatient_limit", kind: "money", better: "higher", label: { en: "Clinic visits and medicine, up to", am: "የክሊኒክ ጉብኝትና መድኃኒት፣ እስከ" }, help: { en: "Day-to-day doctor visits, tests and prescriptions. Zero means not covered.", am: "የዕለት ተዕለት የሐኪም ጉብኝት፣ ምርመራና መድኃኒት። ዜሮ ማለት አይሸፈንም።" } },
      { key: "maternity", kind: "bool", better: "higher", label: { en: "Maternity", am: "የወሊድ" }, help: { en: "Pregnancy care and delivery.", am: "የእርግዝና ክትትልና ወሊድ።" } },
      { key: "chronic", kind: "bool", better: "higher", label: { en: "Chronic conditions (diabetes, blood pressure)", am: "ሥር የሰደዱ ሕመሞች (ስኳር፣ ደም ግፊት)" }, help: { en: "Ongoing treatment for long-term illnesses.", am: "ለረጅም ጊዜ ሕመሞች ቀጣይ ሕክምና።" } },
      { key: "dental_optical", kind: "bool", better: "higher", label: { en: "Dental and eye care", am: "የጥርስና የዓይን ሕክምና" }, help: { en: "Check-ups, fillings, glasses.", am: "ምርመራ፣ የጥርስ ሙሌት፣ መነጽር።" } },
      { key: "abroad", kind: "bool", better: "higher", label: { en: "Treatment abroad", am: "በውጭ አገር ሕክምና" }, help: { en: "Referral treatment outside Ethiopia.", am: "ከኢትዮጵያ ውጭ በሪፈራል ሕክምና።" } },
      { key: "copay_pct", kind: "percent", better: "lower", label: { en: "Co-pay: your share of each bill", am: "የጋራ ክፍያ፦ ከእያንዳንዱ ደረሰኝ የእርስዎ ድርሻ" }, help: { en: "The part of every bill you pay yourself.", am: "ከእያንዳንዱ ደረሰኝ እርስዎ የሚከፍሉት ድርሻ።" } },
      { key: "preexisting_wait", kind: "number", better: "lower", label: { en: "Wait before existing conditions are covered", am: "ቀድሞ የነበሩ ሕመሞች ከመሸፈናቸው በፊት የሚጠበቅ ጊዜ" }, help: { en: "Months from the start of the policy before illnesses you already had are covered.", am: "ቀድሞ የነበሩ ሕመሞች ከመሸፈናቸው በፊት ያለው ወር።" }, unit: { en: "months", am: "ወር" } },
      { key: "network", kind: "number", better: "higher", label: { en: "Hospitals and clinics in network", am: "በኔትወርክ ውስጥ ያሉ ሆስፒታሎችና ክሊኒኮች" }, help: { en: "Places where you are treated without paying first.", am: "ቀድመው ሳይከፍሉ የሚታከሙባቸው ቦታዎች።" } },
    ],
  },
};

// Lines a business can bundle into one request for proposals.
export type BizField = { key: string; label: Text; type: "number" | "text" | "money" };

export const BUSINESS_LINES: { key: string; label: Text; fields: BizField[]; csv?: { label: Text; columns: string } }[] = [
  {
    key: "fleet",
    label: { en: "Vehicle fleet", am: "የተሽከርካሪዎች መድን" },
    fields: [{ key: "cover", label: { en: "Cover wanted (third-party or comprehensive)", am: "የሚፈለገው ሽፋን" }, type: "text" }],
    csv: { label: { en: "Vehicles, one per line", am: "ተሽከርካሪዎች፣ በአንድ መስመር አንድ" }, columns: "plate, make and model, year, value in ETB, use" },
  },
  {
    key: "group_health",
    label: { en: "Staff health insurance", am: "የሠራተኞች የጤና መድን" },
    fields: [
      { key: "employees", label: { en: "Employees", am: "ሠራተኞች" }, type: "number" },
      { key: "dependants", label: { en: "Dependants to cover", am: "የሚሸፈኑ ጥገኞች" }, type: "number" },
      { key: "limit", label: { en: "Yearly limit per person wanted", am: "የሚፈለግ ዓመታዊ ገደብ ለአንድ ሰው" }, type: "money" },
    ],
    csv: { label: { en: "Staff list (optional), one per line", am: "የሠራተኞች ዝርዝር (አማራጭ)" }, columns: "age, sex, number of dependants" },
  },
  {
    key: "group_life",
    label: { en: "Staff life and accident cover", am: "የሠራተኞች የሕይወትና የአደጋ መድን" },
    fields: [
      { key: "employees", label: { en: "Employees", am: "ሠራተኞች" }, type: "number" },
      { key: "multiple", label: { en: "Benefit in months of salary", am: "ጥቅም በወር ደመወዝ" }, type: "number" },
      { key: "payroll", label: { en: "Total yearly payroll", am: "ጠቅላላ ዓመታዊ ደመወዝ" }, type: "money" },
    ],
  },
  {
    key: "property",
    label: { en: "Buildings, stock and fire", am: "ሕንፃ፣ ዕቃና እሳት" },
    fields: [
      { key: "sites", label: { en: "Number of sites", am: "የቦታዎች ብዛት" }, type: "number" },
      { key: "building_value", label: { en: "Total building value", am: "ጠቅላላ የሕንፃ ዋጋ" }, type: "money" },
      { key: "contents_value", label: { en: "Total stock and contents value", am: "ጠቅላላ የዕቃ ዋጋ" }, type: "money" },
    ],
  },
  {
    key: "liability",
    label: { en: "Public liability", am: "የሕዝብ ኃላፊነት" },
    fields: [
      { key: "activity", label: { en: "What the business does", am: "የድርጅቱ ሥራ" }, type: "text" },
      { key: "limit", label: { en: "Limit wanted", am: "የሚፈለግ ገደብ" }, type: "money" },
    ],
  },
  {
    key: "marine",
    label: { en: "Marine cargo (imports and exports)", am: "የባሕር ጭነት (ገቢና ወጪ ዕቃ)" },
    fields: [
      { key: "annual_value", label: { en: "Yearly value shipped", am: "በዓመት የሚላክ ዕቃ ዋጋ" }, type: "money" },
      { key: "route", label: { en: "Main routes (e.g. Djibouti to Addis)", am: "ዋና መስመሮች" }, type: "text" },
    ],
  },
  {
    key: "workmen",
    label: { en: "Work injury (workmen's compensation)", am: "የሥራ ላይ ጉዳት" },
    fields: [
      { key: "employees", label: { en: "Employees", am: "ሠራተኞች" }, type: "number" },
      { key: "payroll", label: { en: "Total yearly payroll", am: "ጠቅላላ ዓመታዊ ደመወዝ" }, type: "money" },
    ],
  },
];

export function businessLine(key: string) {
  return BUSINESS_LINES.find((l) => l.key === key);
}

export function isRetailLine(s: string): s is RetailLine {
  return s === "motor" || s === "health";
}
