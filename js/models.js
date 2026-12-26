/**
 * @author Niklas Dougherty
 * @module js/models
 * @description Models for menus, meals and ingredients.
 */

export class Ingredient {
	constructor(foodNr, name, grams = 100) {
		this.foodNr = foodNr
		this.name = name
		this.grams = grams
	}

	calc(key, foodMap) {
		const food = foodMap.get(this.foodNr)
		if (!food || typeof food[key] !== 'number') return 0
		return (food[key] * this.grams) / 100
	}

	clone() {
		return new Ingredient(this.foodNr, this.name, this.grams)
	}
}

export class Meal {
	constructor(name = 'Måltid', portions = 1, ingredients = []) {
		this.id = crypto.randomUUID()
		this.name = name
		this.portions = portions
		this.ingredients = ingredients
	}

	sum(key, foodMap) {
		return this.ingredients.reduce((acc, ing) => acc + ing.calc(key, foodMap), 0)
	}

	clone() {
		return new Meal(
			`${this.name} (kopia)`,
			this.portions,
			this.ingredients.map(i => i.clone())
		)
	}
}

export class Menu {
	constructor(title = 'Ny meny', meals = [new Meal('Måltid', 1)]) {
		this.id = crypto.randomUUID()
		this.title = title
		this.meals = meals
	}

	get totalGrams() {
		return this.meals.flatMap(m => m.ingredients).reduce((s, i) => s + i.grams, 0)
	}

	sum(key, foodMap) {
		return this.meals.reduce((acc, meal) => acc + meal.sum(key, foodMap), 0)
	}

	per100g(key, foodMap) {
		const mass = this.totalGrams
		return mass > 0 ? (this.sum(key, foodMap) / mass) * 100 : 0
	}

	omegaSummary(foodMap) {
		const la = this.sum('linolsyra_c18_2', foodMap)
		const ala = this.sum('linolensyra_c18_3', foodMap)
		const w6 = la + this.sum('arakidonsyra_c20_4', foodMap)
		const w3 = ala + this.sum('epa_c20_5', foodMap) + this.sum('dpa_c22_5', foodMap) + this.sum('dha_c22_6', foodMap)
		const rawRatio = w3 > 0 ? w6 / w3 : null

		return {
			w6: w6.toFixed(1),
			w3: w3.toFixed(1),
			rawRatio,
			ratio: rawRatio !== null ? rawRatio.toFixed(1) : '—',
			laAla: ala > 0 ? (la / ala).toFixed(2) : '—'
		}
	}

	macroEnergyDistribution(foodMap) {
		const protKcal = this.sum('protein', foodMap) * 4
		const fatKcal = this.sum('fett', foodMap) * 9
		const carbKcal = this.sum('kolhydrat', foodMap) * 4
		const totalMacroKcal = protKcal + fatKcal + carbKcal

		if (totalMacroKcal <= 0) return { prot: 0, fat: 0, carb: 0 }

		return {
			prot: Math.round((protKcal / totalMacroKcal) * 100),
			fat: Math.round((fatKcal / totalMacroKcal) * 100),
			carb: Math.round((carbKcal / totalMacroKcal) * 100)
		}
	}

	electrolyteRatio(foodMap) {
		const na = this.sum('min_na', foodMap)
		const k = this.sum('min_k', foodMap)
		const rawNaK = k > 0 ? na / k : null

		return {
			rawNaK,
			naK: rawNaK !== null ? rawNaK.toFixed(2) : '—'
		}
	}

	clone() {
		return new Menu(
			`${this.title} (kopia)`,
			this.meals.map(m => {
				const mc = m.clone()
				mc.name = m.name
				return mc
			})
		)
	}

	static hydrate(rawMenus) {
		return rawMenus.map(m => {
			const menu = new Menu(m.title, [])
			menu.id = m.id || menu.id
			menu.meals = (m.meals || []).map(ml => {
				const meal = new Meal(ml.name, ml.portions, [])
				meal.id = ml.id || meal.id
				meal.ingredients = (ml.ingredients || []).map(i => new Ingredient(i.foodNr, i.name, i.grams))
				return meal
			})
			return menu
		})
	}
}
