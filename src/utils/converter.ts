import Big from 'big.js';

Big.DP = 8;
Big.RM = 1; // Rounds down

// Map units to their multipliers relative to base units (g, mL, items)
const UNIT_FACTORS: Record<string, number> = {
  g: 1,
  kg: 1000,
  ml: 1,
  l: 1000,
  items: 1
};

export function convertToBase(quantity: number | string, unit: string): string {
  const normalizedUnit = unit.toLowerCase();
  const factor = UNIT_FACTORS[normalizedUnit] || 1;
  return new Big(quantity).times(factor).toFixed(8);
}

export function convertFromBase(baseQuantity: number | string, targetUnit: string): string {
  const normalizedUnit = targetUnit.toLowerCase();
  const factor = UNIT_FACTORS[normalizedUnit] || 1;
  return new Big(baseQuantity).div(factor).toFixed(8);
}

export function calculatePrice(inputQty: number | string, inputUnit: string, basePricePerUnit: number | string): string {
  const baseQty = convertToBase(inputQty, inputUnit);
  return new Big(baseQty).times(basePricePerUnit).toFixed(2);
}