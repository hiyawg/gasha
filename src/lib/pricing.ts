// Indicative premiums from each product's published rating rules.
// Official prices always come from the insurer's quote.

export type VehicleUse = "private" | "commercial" | "taxi";
export type MotorInput = { value: number; year: number; use: VehicleUse };
export type HealthInput = { age: number; partnerAge: number | null; children: number };

export type MotorPricing = {
  rate: number;
  min: number;
  use: Record<VehicleUse, number>;
  oldCarAge: number;
  oldCarLoad: number;
};

// [minAge, maxAge, yearly premium per person]
export type HealthPricing = { bands: [number, number, number][] };

export function priceMotor(p: MotorPricing, input: MotorInput, now = new Date()): number {
  const age = now.getFullYear() - input.year;
  let premium = Math.max(p.min, input.value * p.rate);
  premium *= p.use[input.use];
  if (age > p.oldCarAge) premium *= p.oldCarLoad;
  return roundBirr(premium);
}

export function priceHealth(p: HealthPricing, input: HealthInput): number {
  const band = (age: number) => p.bands.find(([lo, hi]) => age >= lo && age <= hi)?.[2] ?? p.bands[p.bands.length - 1][2];
  let total = band(input.age);
  if (input.partnerAge != null) total += band(input.partnerAge);
  total += input.children * band(10);
  return roundBirr(total);
}

function roundBirr(n: number) {
  return Math.round(n / 10) * 10;
}
