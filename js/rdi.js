/**
 * @author Niklas Dougherty
 * @module js/rdi
 * @description Keys and mappings for nutrients.
 */

export const COLUMNS = [
	{ key: 'min_ca', label: 'Ca', unit: 'mg', group: 'Mineraler' },
	{ key: 'min_fe', label: 'Fe', unit: 'mg', group: 'Mineraler' },
	{ key: 'min_i', label: 'I', unit: 'µg', group: 'Mineraler' },
	{ key: 'min_k', label: 'K', unit: 'mg', group: 'Mineraler' },
	{ key: 'min_mg', label: 'Mg', unit: 'mg', group: 'Mineraler' },
	{ key: 'min_na', label: 'Na', unit: 'mg', group: 'Mineraler' },
	{ key: 'min_p', label: 'P', unit: 'mg', group: 'Mineraler' },
	{ key: 'min_se', label: 'Se', unit: 'µg', group: 'Mineraler' },
	{ key: 'min_zn', label: 'Zn', unit: 'mg', group: 'Mineraler' },

	{ key: 'vit_a', label: 'A', unit: 'µg', group: 'Vitaminer' },
	{ key: 'vit_d', label: 'D', unit: 'µg', group: 'Vitaminer' },
	{ key: 'vit_e', label: 'E', unit: 'mg', group: 'Vitaminer' },
	{ key: 'vit_k', label: 'K', unit: 'µg', group: 'Vitaminer' },
	{ key: 'vit_b1', label: 'B1', unit: 'mg', group: 'Vitaminer' },
	{ key: 'vit_b2', label: 'B2', unit: 'mg', group: 'Vitaminer' },
	{ key: 'vit_b3', label: 'B3', unit: 'mg', group: 'Vitaminer' },
	{ key: 'vit_b6', label: 'B6', unit: 'mg', group: 'Vitaminer' },
	{ key: 'vit_b9', label: 'B9', unit: 'µg', group: 'Vitaminer' },
	{ key: 'vit_b12', label: 'B12', unit: 'µg', group: 'Vitaminer' },
	{ key: 'vit_c', label: 'C', unit: 'mg', group: 'Vitaminer' },

	{ key: 'linolsyra_c18_2', label: 'LA', struct: '18:2', unit: 'g', group: 'Fettsyror (ω6)' },
	{ key: 'arakidonsyra_c20_4', label: 'AA', struct: '20:4', unit: 'g', group: 'Fettsyror (ω6)' },
	{ key: 'linolensyra_c18_3', label: 'ALA', struct: '18:3', unit: 'g', group: 'Fettsyror (ω3)' },

	{ key: 'epa_c20_5', label: 'EPA', struct: '20:5', unit: 'g', group: 'Fettsyror (ω3)' },
	{ key: 'dpa_c22_5', label: 'DPA', struct: '22:5', unit: 'g', group: 'Fettsyror (ω3)' },
	{ key: 'dha_c22_6', label: 'DHA', struct: '22:6', unit: 'g', group: 'Fettsyror (ω3)' },

	{ key: 'energi', label: 'Energi', unit: 'kcal', group: 'Makro' },
	{ key: 'kolhydrat', label: 'Kolhydrat', unit: 'g', group: 'Makro' },
	{ key: 'protein', label: 'Protein', unit: 'g', group: 'Makro' },
	{ key: 'fett', label: 'Fett', unit: 'g', group: 'Makro' },
	{ key: 'fiber', label: 'Fiber', unit: 'g', group: 'Makro' },
	{ key: 'socker', label: 'Socker', unit: 'g', group: 'Makro' }
]

// NNR 2023 (Adults 25–50 yrs, PAL 1.6)
export const BASELINES = {
	male_caucasian: {
		rdi: {
			min_ca: 950, min_fe: 9, min_i: 150, min_k: 3500, min_mg: 350, min_na: 1500, min_p: 520, min_se: 90, min_zn: 12.7,
			vit_a: 800, vit_d: 10, vit_e: 11, vit_k: 70, vit_b1: 1.1, vit_b2: 1.6, vit_b3: 18, vit_b6: 1.8, vit_b9: 330, vit_b12: 4.0, vit_c: 110,
			linolsyra_c18_2: 10, linolensyra_c18_3: 2.8, epa_c20_5: 0.1, dpa_c22_5: 0.05, dha_c22_6: 0.25,
			energi: 2560, kolhydrat: 320, protein: 95, fett: 90, fiber: 35, socker: 60
		},
		avg: {
			min_ca: 750, min_fe: 7, min_i: 120, min_k: 2800, min_mg: 280, min_na: 1200, min_p: 416, min_se: 72, min_zn: 10.2,
			vit_a: 570, vit_d: 7.5, vit_e: 8.8, vit_k: 56, vit_b1: 0.9, vit_b2: 1.3, vit_b3: 14.5, vit_b6: 1.5, vit_b9: 250, vit_b12: 3.2, vit_c: 90,
			linolsyra_c18_2: 8, linolensyra_c18_3: 2.2, epa_c20_5: 0.08, dpa_c22_5: 0.04, dha_c22_6: 0.2,
			energi: 2560, kolhydrat: 290, protein: 66, fett: 75, fiber: 25, socker: 50
		}
	},

	female_caucasian: {
		rdi: {
			min_ca: 950, min_fe: 15, min_i: 150, min_k: 3500, min_mg: 300, min_na: 1500, min_p: 520, min_se: 75, min_zn: 9.7,
			vit_a: 700, vit_d: 10, vit_e: 10, vit_k: 65, vit_b1: 0.9, vit_b2: 1.6, vit_b3: 14, vit_b6: 1.6, vit_b9: 330, vit_b12: 4.0, vit_c: 95,
			linolsyra_c18_2: 8, linolensyra_c18_3: 2.3, epa_c20_5: 0.1, dpa_c22_5: 0.05, dha_c22_6: 0.25,
			energi: 2050, kolhydrat: 255, protein: 75, fett: 72, fiber: 25, socker: 50
		},
		avg: {
			min_ca: 750, min_fe: 7, min_i: 120, min_k: 2800, min_mg: 240, min_na: 1200, min_p: 416, min_se: 60, min_zn: 7.8,
			vit_a: 490, vit_d: 7.5, vit_e: 8.0, vit_k: 52, vit_b1: 0.7, vit_b2: 1.3, vit_b3: 11.5, vit_b6: 1.3, vit_b9: 250, vit_b12: 3.2, vit_c: 75,
			linolsyra_c18_2: 6.5, linolensyra_c18_3: 1.8, epa_c20_5: 0.08, dpa_c22_5: 0.04, dha_c22_6: 0.2,
			energi: 2050, kolhydrat: 230, protein: 55, fett: 60, fiber: 25, socker: 40
		}
	},

	// East Asian Reference (scaled for smaller average body frame & MHLW Japanese DRIs)
	male_asian: {
		rdi: {
			min_ca: 800, min_fe: 7.5, min_i: 130, min_k: 3000, min_mg: 340, min_na: 1500, min_p: 500, min_se: 30, min_zn: 11,
			vit_a: 850, vit_d: 9, vit_e: 6.5, vit_k: 150, vit_b1: 1.3, vit_b2: 1.5, vit_b3: 15, vit_b6: 1.4, vit_b9: 240, vit_b12: 2.4, vit_c: 100,
			linolsyra_c18_2: 10, linolensyra_c18_3: 2.2, epa_c20_5: 0.1, dpa_c22_5: 0.05, dha_c22_6: 0.25,
			energi: 2300, kolhydrat: 315, protein: 65, fett: 65, fiber: 21, socker: 55
		},
		avg: {
			min_ca: 650, min_fe: 6.5, min_i: 95, min_k: 2400, min_mg: 290, min_na: 1200, min_p: 400, min_se: 25, min_zn: 9,
			vit_a: 600, vit_d: 7.0, vit_e: 5.2, vit_k: 120, vit_b1: 1.1, vit_b2: 1.3, vit_b3: 12, vit_b6: 1.2, vit_b9: 200, vit_b12: 2.0, vit_c: 85,
			linolsyra_c18_2: 8, linolensyra_c18_3: 1.8, epa_c20_5: 0.08, dpa_c22_5: 0.04, dha_c22_6: 0.2,
			energi: 2300, kolhydrat: 290, protein: 50, fett: 55, fiber: 20, socker: 45
		}
	},

	female_asian: {
		rdi: {
			min_ca: 650, min_fe: 10.5, min_i: 130, min_k: 2600, min_mg: 270, min_na: 1500, min_p: 500, min_se: 25, min_zn: 8,
			vit_a: 650, vit_d: 9, vit_e: 5.5, vit_k: 150, vit_b1: 1.0, vit_b2: 1.1, vit_b3: 11, vit_b6: 1.1, vit_b9: 240, vit_b12: 2.4, vit_c: 100,
			linolsyra_c18_2: 8, linolensyra_c18_3: 1.6, epa_c20_5: 0.1, dpa_c22_5: 0.05, dha_c22_6: 0.25,
			energi: 1850, kolhydrat: 255, protein: 50, fett: 52, fiber: 18, socker: 45
		},
		avg: {
			min_ca: 550, min_fe: 6.5, min_i: 95, min_k: 2100, min_mg: 230, min_na: 1200, min_p: 400, min_se: 20, min_zn: 6.5,
			vit_a: 450, vit_d: 7.0, vit_e: 4.4, vit_k: 120, vit_b1: 0.9, vit_b2: 1.0, vit_b3: 9, vit_b6: 1.0, vit_b9: 200, vit_b12: 2.0, vit_c: 85,
			linolsyra_c18_2: 6.5, linolensyra_c18_3: 1.3, epa_c20_5: 0.08, dpa_c22_5: 0.04, dha_c22_6: 0.2,
			energi: 1850, kolhydrat: 230, protein: 40, fett: 45, fiber: 18, socker: 35
		}
	},

	// NNR 2023 Children 7–10 years (PAL 1.6)
	child: {
		rdi: {
			min_ca: 800, min_fe: 9, min_i: 100, min_k: 1800, min_mg: 230, min_na: 1100, min_p: 440, min_se: 40, min_zn: 7.7,
			vit_a: 450, vit_d: 10, vit_e: 9, vit_k: 30, vit_b1: 0.8, vit_b2: 1.0, vit_b3: 12, vit_b6: 1.0, vit_b9: 200, vit_b12: 2.5, vit_c: 55,
			linolsyra_c18_2: 7, linolensyra_c18_3: 2.0, epa_c20_5: 0.05, dpa_c22_5: 0.03, dha_c22_6: 0.15,
			energi: 1860, kolhydrat: 235, protein: 65, fett: 65, fiber: 20, socker: 45
		},
		avg: {
			min_ca: 675, min_fe: 7, min_i: 80, min_k: 1440, min_mg: 184, min_na: 880, min_p: 350, min_se: 32, min_zn: 6.4,
			vit_a: 340, vit_d: 7.5, vit_e: 7.2, vit_k: 24, vit_b1: 0.65, vit_b2: 0.8, vit_b3: 10, vit_b6: 0.9, vit_b9: 160, vit_b12: 2.0, vit_c: 45,
			linolsyra_c18_2: 5.5, linolensyra_c18_3: 1.6, epa_c20_5: 0.04, dpa_c22_5: 0.02, dha_c22_6: 0.12,
			energi: 1860, kolhydrat: 210, protein: 27, fett: 55, fiber: 16, socker: 35
		}
	}
}
