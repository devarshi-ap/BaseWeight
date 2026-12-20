export function formatWeight(grams: number | null | undefined, unitPref: 'imperial' | 'metric' = 'metric'): string {
    const GRAMS_PER_KG = 1000;
    const OZ_PER_LB = 16;
    
    // MULTIPLICATIVE FACTORS
    const GRAMS_TO_OZ = 0.035274;
    const OZ_TO_LB = 0.0625;
    const GRAMS_TO_KG = 0.001;
    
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

    // return default metric format
    const roundedG = Math.round(grams);
    if (roundedG >= GRAMS_PER_KG) {
        const kg = grams * GRAMS_TO_KG;
        return `${Number(kg.toFixed(2))} kg`;
    } else {
        return `${Math.round(grams)} g`;
    }


}