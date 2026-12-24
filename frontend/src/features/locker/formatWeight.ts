export const GRAMS_PER_KG = 1000;
export const OZ_PER_LB = 16;
export const GRAMS_TO_OZ = 0.035274;

/**
 * Formats a weight in grams according to the user's unit preference.
 * Imperial: "2 lb 0.5 oz" for >= 16 oz (totals/heavy items) or "13.0 oz" for < 16 oz.
 * Metric: "1.25 kg" for >= 1000 g or "493 g" for < 1000 g.
 */
export function formatWeight(grams: number | null | undefined, unitPref: 'imperial' | 'metric' = 'imperial',): string {    
    // MULTIPLICATIVE FACTORS
    const OZ_TO_LB = 0.0625;
    const GRAMS_TO_KG = 0.001;
    
    // Invalid Weights show em-dash
    if (grams == null || Number.isNaN(grams)) {
        return '-';
    }

    // return formatted IMPERIAL: X lbs || X oz
    if (unitPref === "imperial") {
        const totalOz = Number((grams * GRAMS_TO_OZ).toFixed(2));

        if (totalOz >= OZ_PER_LB) {
            const lbs = totalOz * OZ_TO_LB;
            return `${Number(lbs.toFixed(2))} lb`;
        } else {
            return `${Number(totalOz.toFixed(2))} oz`;
        }
    }

    // return METRIC format
    const roundedG = Math.round(grams);
    if (roundedG >= GRAMS_PER_KG) {
        const kg = grams * GRAMS_TO_KG;
        return `${Number(kg.toFixed(2))} kg`;
    } else {
        return `${Math.round(grams)} g`;
    }
}

export function ozToGrams(oz: number): number {
  return Math.round(oz / GRAMS_TO_OZ);
}

export function gramsToOz(grams: number): number {
  return Number((grams * GRAMS_TO_OZ).toFixed(1));
}