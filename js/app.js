/**
 * @author Niklas Dougherty
 * @module js/app
 * @description Main routine.
 */

import { StorageIO } from './io.js'
import { Menu, Ingredient } from './models.js'
import { COLUMNS } from './rdi.js'
import { MenuUI } from './ui.js'

async function init() {
	const foods = await StorageIO.loadFoods('./data/foods.json.gz')
	const foodMap = new Map(foods.map(f => [f.nr, f]))

	const savedMenus = StorageIO.loadMenus()
	const savedSettings = StorageIO.loadSettings()

	const state = {
		menus: savedMenus.length ? Menu.hydrate(savedMenus) : [new Menu('Min meny')],
		foodMap,
		baseline: savedSettings.baseline || 'male_caucasian',
		targetType: savedSettings.targetType || 'rdi',
		viewGroup: savedSettings.viewGroup || (window.innerWidth < 768 ? 'Mineraler' : 'ALL')
	}

	const baselineSelect = document.getElementById('baseline-select')
	const targetSelect = document.getElementById('target-type-select')
	const viewSelect = document.getElementById('view-group-select')

	baselineSelect.value = state.baseline
	targetSelect.value = state.targetType
	viewSelect.value = state.viewGroup

	const savePrefs = () => {
		StorageIO.saveSettings({
			baseline: state.baseline,
			targetType: state.targetType,
			viewGroup: state.viewGroup,
			rankNutrient: rankNutrientSelect.value,
			rankBasis: rankBasisSelect.value,
			rankGrams: rankAddGramsInput.value
		})
	}

	document.getElementById('view-group-select').value = state.viewGroup

	const sync = () => {
		state.menus = Menu.hydrate(state.menus)
		StorageIO.saveMenus(state.menus)
		ui.render()
	}

	const ui = new MenuUI(document.getElementById('menus-container'), state, sync)
	ui.render()

	const helpDialog = document.getElementById('help-dialog')
	document.getElementById('open-help-btn').onclick = () => helpDialog.showModal()
	document.getElementById('close-help-x').onclick = () => helpDialog.close()
	helpDialog.onclick = (e) => {
		if (e.target === helpDialog) helpDialog.close()
	}

	baselineSelect.onchange = (e) => {
		state.baseline = e.target.value
		savePrefs()
		ui.render()
	}

	targetSelect.onchange = (e) => {
		state.targetType = e.target.value
		savePrefs()
		ui.render()
	}

	viewSelect.onchange = (e) => {
		state.viewGroup = e.target.value
		savePrefs()
		ui.render()
	}

	document.getElementById('add-menu-btn').onclick = () => {
		state.menus.push(new Menu())
		sync()
	}
	document.getElementById('export-btn').onclick = () => StorageIO.exportToFile(state.menus, state.foodMap)
	document.getElementById('import-input').onchange = async (e) => {
		const file = e.target.files[0]
		if (!file) return

		try {
			const { menus, customFoods } = await StorageIO.importFromFile(file)

			for (const cf of customFoods) {
				const saved = await StorageIO.saveCustomFood(cf)
				state.foodMap.set(saved.nr, saved)
			}

			state.menus = Menu.hydrate(menus)
			sync()
		} catch (err) {
			alert(`Kunde inte läsa in filen: ${err.message}`)
		} finally {
			e.target.value = ''
		}
	}
	const rankDialog = document.getElementById('rank-dialog')
	const rankNutrientSelect = document.getElementById('rank-nutrient-select')
	const rankBasisSelect = document.getElementById('rank-basis-select')
	const rankFilterInput = document.getElementById('rank-filter-input')
	const rankTargetMealSelect = document.getElementById('rank-target-meal')
	const rankAddGramsInput = document.getElementById('rank-add-grams')
	const rankResultsList = document.getElementById('rank-results-list')

	rankNutrientSelect.innerHTML = COLUMNS.map(
		c => `<option value="${c.key}">${c.label} (${c.group} – ${c.unit})</option>`
	).join('')

	if (savedSettings.rankNutrient) rankNutrientSelect.value = savedSettings.rankNutrient
	if (savedSettings.rankBasis) rankBasisSelect.value = savedSettings.rankBasis
	if (savedSettings.rankGrams) rankAddGramsInput.value = savedSettings.rankGrams

	const populateTargetMeals = () => {
		const options = []
		for (const menu of state.menus) {
			for (const meal of menu.meals) {
				options.push(`<option value="${menu.id}::${meal.id}">${menu.title} → ${meal.name}</option>`)
			}
		}
		rankTargetMealSelect.innerHTML = options.length
			? options.join('')
			: '<option value="">Ingen måltid tillgänglig</option>'
	}

	const renderRanking = () => {
		const key = rankNutrientSelect.value
		const basis = rankBasisSelect.value
		const col = COLUMNS.find(c => c.key === key)
		const tokens = rankFilterInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean)

		const scored = []
		for (const food of state.foodMap.values()) {
			const rawVal = food[key]
			if (typeof rawVal !== 'number' || rawVal <= 0) continue

			if (tokens.length && !tokens.every(t => food.livsmedel.toLowerCase().includes(t))) {
				continue
			}

			let score = rawVal
			if (basis === '100kcal') {
				if (!food.energi || food.energi < 5) continue // Avoid near-zero kcal items (water/spices) dividing by ~0
				score = (rawVal / food.energi) * 100
			}

			scored.push({ food, rawVal, score })
		}

		scored.sort((a, b) => b.score - a.score)
		const top50 = scored.slice(0, 50)

		if (!top50.length) {
			rankResultsList.innerHTML = '<p class="empty-note">Inga livsmedel matchade filtret.</p>'
			return
		}

		rankResultsList.innerHTML = top50.map(({ food, score }, idx) => `
      <div class="rank-row">
        <span class="rank-pos">${idx + 1}.</span>
        <span class="rank-name" title="${food.livsmedel}">${food.livsmedel}</span>
        <span class="rank-val"><strong>${Number(score.toFixed(2))}</strong> ${col.unit}</span>
        <span class="rank-kcal">${Math.round(food.energi || 0)} kcal</span>
        <button type="button" class="btn-add" data-rank-nr="${food.nr}">+ Lägg till</button>
      </div>
    `).join('')
	}

	rankResultsList.onclick = (e) => {
		const btn = e.target.closest('[data-rank-nr]')
		if (!btn) return

		const nr = Number(btn.dataset.rankNr)
		const food = state.foodMap.get(nr)
		const [menuId, mealId] = rankTargetMealSelect.value.split('::')
		const menu = state.menus.find(m => m.id === menuId)
		const meal = menu?.meals.find(ml => ml.id === mealId)
		if (!food || !meal) return

		const grams = parseFloat(rankAddGramsInput.value) || 100
		meal.ingredients.push(new Ingredient(food.nr, food.livsmedel, grams))
		sync()

		const orig = btn.textContent
		btn.textContent = '✓ Tillagd'
		setTimeout(() => { btn.textContent = orig }, 900)
	}

	document.getElementById('open-rank-btn').onclick = () => {
		populateTargetMeals()
		renderRanking()
		rankDialog.showModal()
	}

	document.getElementById('close-rank-x').onclick = () => rankDialog.close()
	rankDialog.onclick = (e) => { if (e.target === rankDialog) rankDialog.close() }

	rankNutrientSelect.onchange = renderRanking
	rankBasisSelect.onchange = renderRanking
	rankFilterInput.oninput = renderRanking

	const openRankModal = (preselectKey = null) => {
		if (preselectKey) {
			rankNutrientSelect.value = preselectKey
			savePrefs()
		}
		populateTargetMeals()
		renderRanking()
		rankDialog.showModal()
	}

	ui.onOpenRank = (key) => openRankModal(key)
	document.getElementById('open-rank-btn').onclick = () => openRankModal()

	rankNutrientSelect.onchange = () => {
		savePrefs()
		renderRanking()
	}
	rankBasisSelect.onchange = () => {
		savePrefs()
		renderRanking()
	}
	rankAddGramsInput.onchange = () => { savePrefs() }
	rankFilterInput.oninput = renderRanking

	const dialog = document.getElementById('custom-food-dialog')
	const form = document.getElementById('custom-food-form')
	const formTitle = document.getElementById('custom-form-title')
	const listEl = document.getElementById('custom-foods-list')
	const fieldsContainer = document.getElementById('custom-food-fields')

	fieldsContainer.innerHTML = COLUMNS.map(c => `
				<label>
					<span>${c.label} (${c.unit})</span>
					<input type="number" name="${c.key}" step="any" min="0" placeholder="0" />
				</label>
			`).join('')

	const resetForm = () => {
		form.reset()
		form.elements.nr.value = ''
		formTitle.textContent = 'Lägg till nytt'
	}

	const renderCustomFoodsList = () => {
		const customItems = [...state.foodMap.values()].filter(f => f.nr < 0)
		if (!customItems.length) {
			listEl.innerHTML = '<p class="empty-note">Inga egna livsmedel sparade ännu.</p>'
			return
		}

		listEl.innerHTML = customItems.map(item => `
		<div class="custom-food-row" data-nr="${item.nr}">
			<span><strong>${item.livsmedel}</strong> (${Math.round(item.energi || 0)} kcal)</span>
			<div>
				<button type="button" class="btn-dup" data-db-action="edit">Redigera</button>
				<button type="button" class="btn-del" data-db-action="delete">✕</button>
			</div>
		</div>
		`).join('')
	}

	const refetchBtn = document.getElementById('refetch-db-btn')
	refetchBtn.onclick = async () => {
		const originalText = refetchBtn.textContent
		refetchBtn.disabled = true
		refetchBtn.textContent = 'Hämtar…'

		try {
			const allFoods = await StorageIO.refetchBaseFoods('./data/foods.json.gz')
			state.foodMap.clear()
			allFoods.forEach(f => state.foodMap.set(f.nr, f))
			renderCustomFoodsList()
			ui.render()
			refetchBtn.textContent = '✓ Uppdaterad!'
		} catch (err) {
			alert(`Kunde inte hämta databasen: ${err.message}`)
			refetchBtn.textContent = originalText
		} finally {
			setTimeout(() => {
				refetchBtn.disabled = false
				refetchBtn.textContent = originalText
			}, 1500)
		}
	}

	listEl.onclick = async (e) => {
		const action = e.target.dataset.dbAction
		if (!action) return
		const nr = Number(e.target.closest('[data-nr]').dataset.nr)

		if (action === 'delete') {
			await StorageIO.deleteCustomFood(nr)
			state.foodMap.delete(nr)
			renderCustomFoodsList()
			ui.render()
		} else if (action === 'edit') {
			const item = state.foodMap.get(nr)
			resetForm()
			formTitle.textContent = `Redigerar: ${item.livsmedel}`
			form.elements.nr.value = item.nr
			form.elements.livsmedel.value = item.livsmedel
			for (const col of COLUMNS) {
				if (item[col.key] !== undefined) {
					form.elements[col.key].value = item[col.key]
				}
			}
		}
	}

	document.getElementById('open-custom-food-btn').onclick = () => {
		resetForm()
		renderCustomFoodsList()
		dialog.showModal()
	}

	document.getElementById('close-custom-food-x').onclick = () => dialog.close()
	dialog.onclick = (e) => {
		if (e.target === dialog) dialog.close()
	}
	document.getElementById('reset-custom-form').onclick = resetForm

	form.onsubmit = async (e) => {
		e.preventDefault()
		const formData = new FormData(form)
		const foodData = { livsmedel: formData.get('livsmedel').trim() }
		if (formData.get('nr')) foodData.nr = Number(formData.get('nr'))

		for (const col of COLUMNS) {
			const val = parseFloat(formData.get(col.key))
			if (!isNaN(val) && val > 0) foodData[col.key] = val
		}

		const savedFood = await StorageIO.saveCustomFood(foodData)
		state.foodMap.set(savedFood.nr, savedFood)

		for (const menu of state.menus) {
			for (const meal of menu.meals) {
				for (const ing of meal.ingredients) {
					if (ing.foodNr === savedFood.nr) ing.name = savedFood.livsmedel
				}
			}
		}

		resetForm()
		renderCustomFoodsList()
		sync()
	}
}

init()
