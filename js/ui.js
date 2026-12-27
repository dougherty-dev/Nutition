/**
 * @author Niklas Dougherty
 * @module js/ui
 * @description User interface class.
 */

import { COLUMNS, BASELINES } from './rdi.js'
import { Meal, Ingredient } from './models.js'

const GROUPS = ['Mineraler', 'Vitaminer', 'Fettsyror (ω6)', 'Fettsyror (ω3)', 'Makro']

const esc = (str) => String(str ?? '')
	.replace(/&/g, '&amp')
	.replace(/</g, '&lt')
	.replace(/>/g, '&gt')
	.replace(/"/g, '&quot')

export class MenuUI {
	constructor(container, state, onMutate) {
		this.container = container
		this.state = state
		this.onMutate = onMutate
		this.activeDropdown = null
		this.highlightedIndex = 0
		this.bindEvents()
	}

	getVisibleColumns() {
		if (this.state.viewGroup === 'ALL') return COLUMNS
		return COLUMNS.filter(c => c.group === this.state.viewGroup)
	}

	renderCategoryHeaders(cols) {
		if (this.state.viewGroup !== 'ALL') {
			const g = this.state.viewGroup
			return `
			<th colspan="${cols.length}" data-group="${g}">
				<div class="compact-group-header">
					<button class="btn-nav" data-action="prev-group" title="Föregående grupp">◀</button>
					<span>${g}</span>
					<button class="btn-nav" data-action="next-group" title="Nästa grupp">▶</button>
				</div>
			</th>
		`
		}

		const spans = []
		for (const col of cols) {
			const last = spans[spans.length - 1]
			if (last && last.group === col.group) {
				last.count++
			} else {
				spans.push({ group: col.group, count: 1 })
			}
		}
		return spans
			.map(s => `<th colspan="${s.count}" data-group="${s.group}">${s.group}</th>`)
			.join(`
						`)
	}

	getPctLevel(pct, key) {
		if (key === 'energi' || key === 'socker') {
			return pct > 105 ? 'high' : pct >= 85 ? 'good' : 'mid'
		}
		if (pct >= 100) return 'good'
		if (pct >= 75) return 'mid'
		return 'low'
	}

	render() {
		this.closeDropdown()
		const cols = this.getVisibleColumns()
		const refData = BASELINES[this.state.baseline]
		const targetModes = this.state.targetType === 'all' ? ['avg', 'rdi'] : [this.state.targetType]

		this.container.innerHTML = this.state.menus
			.map(menu => this.renderMenu(menu, cols, refData, targetModes))
			.join('')
	}

	renderMenu(menu, cols, refData, targetModes) {
		const omega = menu.omegaSummary(this.state.foodMap)
		const ePct = menu.macroEnergyDistribution(this.state.foodMap)
		const elec = menu.electrolyteRatio(this.state.foodMap)
		const fmt = (n) => (n === 0 ? '0' : Number(n.toFixed(2)))

		return `
		<section class="menu-card" data-menu-id="${menu.id}">
			<div class="menu-title-bar">
			<button class="btn-del" data-action="delete-menu" title="Ta bort meny">✕</button>
			<button class="btn-dup" data-action="duplicate-menu" title="Duplicera meny">⧉</button>
			<input class="menu-title-input" data-action="rename-menu" aria-label="Menynamn" value="${esc(menu.title)}" />
			</div>

			<div class="table-scroll">
				<table class="nutrition-table">
					<thead>
						<tr class="row-cat">
							<th colspan="2" class="sticky-col">Kategori</th>
							${this.renderCategoryHeaders(cols)}
						</tr>
						<tr class="row-struct">
							<th colspan="2" class="sticky-col">Struktur</th>
							${cols.map(c => `<th data-group="${c.group}">${c.struct || ''}</th>`).join(`
							`)}
						</tr>
						<tr class="row-unit">
							<th colspan="2" class="sticky-col">Enhet</th>
							${cols.map(c => `<th>${c.unit}</th>`).join(`
							`)}
						</tr>
						${targetModes.map(mode => `
						<tr class="row-ref">
							<th colspan="2" class="sticky-col">${mode === 'rdi' ? 'RDI' : mode === 'avg' ? 'Snittbehov' : 'Lägsta intag'}</th>
							${cols.map(c => `<th>${refData[mode]?.[c.key] ?? ''}</th>`).join(`
							`)}
						</tr>
					`).join('')}
						<tr class="row-head">
							<th class="sticky-col col-name">Namn</th>
							<th class="sticky-col col-mass">m (g)</th>
							${cols.map(c => `<th data-group="${c.group}" data-nutrient-key="${c.key}" title="Visa topplista för ${c.label}">${c.label}</th>`).join(`
							`)}
						</tr>
					</thead>

					<tbody>
					${menu.meals.map(meal => `
						<tr class="meal-header" data-meal-id="${meal.id}">
							<td colspan="2" class="sticky-col">
								<input class="meal-name-input" data-action="rename-meal" aria-label="Måltidsnamn" value="${esc(meal.name)}" />
								<button class="btn-dup" data-action="duplicate-meal" title="Duplicera måltid">⧉</button>
								<button class="btn-del" data-action="delete-meal" title="Ta bort måltid">✕</button>
							</td>
							<td colspan="${cols.length}"></td>
						</tr>
						${meal.ingredients.map((ing, idx) => `
						<tr class="ingredient-row" data-meal-id="${meal.id}" data-ing-idx="${idx}">
							<td class="sticky-col col-name" title="${esc(ing.name)}">
								<button class="btn-del" data-action="delete-ing">✕</button>
								<span>${esc(ing.name)}</span>
							</td>
							<td class="sticky-col col-mass">
								<input type="number" data-action="edit-grams" aria-label="Mängd i gram för ${esc(ing.name)}" value="${ing.grams}" min="0" step="any" />
							</td>
							${cols.map(c => `<td>${fmt(ing.calc(c.key, this.state.foodMap))}</td>`).join('')}
						</tr>
						`).join('')}
						<tr class="new-ingredient-row" data-meal-id="${meal.id}">
							<td class="sticky-col col-name">
								<input type="text" data-action="search-food" aria-label="Sök livsmedel för ${esc(meal.name)}" placeholder="Sök livsmedel…" autocomplete="off" />
							</td>
							<td class="sticky-col col-mass">
								<input type="number" data-action="new-ing-grams" aria-label="Mängd i gram för nytt livsmedel" value="100" min="0" step="any" title="Mängd i gram" />
							</td>
							<td colspan="${cols.length}" class="hint-cell">Ange mängd (g) och sök livsmedel</td>
						</tr>
					`).join('')}
						<tr class="add-meal-row">
							<td colspan="2" class="sticky-col">
								<button class="btn-add" data-action="add-meal">+ Ny måltid</button>
							</td>
							<td colspan="${cols.length}"></td>
						</tr>
					</tbody>

					<tfoot>
						<tr class="sum-row">
							<td class="sticky-col col-name">∑ näringsämnen</td>
							<td class="sticky-col col-mass">${fmt(menu.totalGrams)}</td>
							${cols.map(c => `<td>${fmt(menu.sum(c.key, this.state.foodMap))}</td>`).join('')}
						</tr>
						${targetModes.map(mode => `
						<tr class="pct-row">
							<td colspan="2" class="sticky-col">% ${mode === 'rdi' ? 'RDI' : mode === 'avg' ? 'snittbehov' : 'lägsta intag'}</td>
							${cols.map(c => {
			const target = refData[mode]?.[c.key]
			if (!target) return '<td></td>'
			const pct = Math.round((menu.sum(c.key, this.state.foodMap) / target) * 100)
			return `<td data-level="${this.getPctLevel(pct, c.key)}">${pct}</td>`
		}).join('')}
						</tr>
						`).join('')}
						<tr class="per100-row">
							<td class="sticky-col col-name">∑ mängd | per 100 g</td>
							<td class="sticky-col col-mass">${Math.round(menu.totalGrams)}</td>
							${cols.map(c => `<td>${fmt(menu.per100g(c.key, this.state.foodMap))}</td>`).join('')}
						</tr>
						<tr class="omega-row">
							<td colspan="${cols.length + 2}" class="sticky-col omega-cells">
								<strong>Kvoter & E%:</strong>
								<span class="w6">∑ ω6: ${omega.w6} g</span>
								<span class="w3">∑ ω3: ${omega.w3} g</span>
								<span>LA/ALA: ${omega.laAla}</span>
								<span data-badge-level="${this.getOmegaLevel(omega.rawRatio)}">ω6/ω3: ${omega.ratio}</span>
								<span class="sep">|</span>
								<span data-badge-level="${this.getNaKLevel(elec.rawNaK)}">Na/K: ${elec.naK}</span>
								<span class="sep">|</span>
								<span class="badge-epct">P: ${ePct.prot}%</span>
								<span class="badge-epct">F: ${ePct.fat}%</span>
								<span class="badge-epct">K: ${ePct.carb}%</span>
							</td>
						</tr>
					</tfoot>
				</table>
			</div>
		</section>
	`
	}

	searchFoods(query) {
		const q = query.trim().toLowerCase()
		if (!q) return []
		const tokens = q.split(/\s+/)
		const matches = []

		for (const food of this.state.foodMap.values()) {
			const name = food.livsmedel.toLowerCase()
			if (tokens.every(t => name.includes(t))) {
				matches.push(food)
			}
		}

		matches.sort((a, b) => {
			const aStarts = a.livsmedel.toLowerCase().startsWith(tokens[0]) ? 0 : 1
			const bStarts = b.livsmedel.toLowerCase().startsWith(tokens[0]) ? 0 : 1
			return aStarts - bStarts || a.livsmedel.localeCompare(b.livsmedel, 'sv')
		})

		return matches.slice(0, 25)
	}

	showDropdown(inputEl, matches) {
		this.closeDropdown()
		if (!matches.length) return

		this.highlightedIndex = 0
		const rect = inputEl.getBoundingClientRect()
		const list = document.createElement('ul')
		list.className = 'food-dropdown'
		list.style.left = `${rect.left + window.scrollX}px`
		list.style.top = `${rect.bottom + window.scrollY}px`
		list.style.minWidth = `${Math.max(rect.width, 280)}px`

		matches.forEach((food, i) => {
			const li = document.createElement('li')
			li.textContent = `${food.livsmedel} (${Math.round(food.energi || 0)} kcal)`
			if (i === 0) li.classList.add('active')
			li.onmousedown = (e) => {
				e.preventDefault() // Prevent blur before selection
				this.selectFoodForInput(inputEl, food)
			}
			list.appendChild(li)
		})

		document.body.appendChild(list)
		this.activeDropdown = { list, inputEl, matches }
	}

	closeDropdown() {
		if (this.activeDropdown) {
			this.activeDropdown.list.remove()
			this.activeDropdown = null
		}
	}

	selectFoodForInput(inputEl, food) {
		const menuId = inputEl.closest('[data-menu-id]').dataset.menuId
		const mealEl = inputEl.closest('[data-meal-id]')
		const mealId = mealEl.dataset.mealId
		const gramsInput = mealEl.querySelector('[data-action="new-ing-grams"]')
		const grams = parseFloat(gramsInput.value) || 100

		const menu = this.state.menus.find(m => m.id === menuId)
		const meal = menu.meals.find(ml => ml.id === mealId)
		meal.ingredients.push(new Ingredient(food.nr, food.livsmedel, grams))
		const newIngIdx = meal.ingredients.length - 1

		this.closeDropdown()
		this.onMutate()

		const newGramsInput = this.container.querySelector(
			`[data-menu-id="${menuId}"] [data-meal-id="${mealId}"][data-ing-idx="${newIngIdx}"] [data-action="edit-grams"]`
		)
		if (newGramsInput) {
			newGramsInput.focus()
			newGramsInput.select()
		}
	}

	cycleGroup(delta) {
		const idx = GROUPS.indexOf(this.state.viewGroup)
		if (idx === -1) return
		const nextIdx = (idx + delta + GROUPS.length) % GROUPS.length
		this.state.viewGroup = GROUPS[nextIdx]
		const select = document.getElementById('view-group-select')
		if (select) {
			select.value = this.state.viewGroup
			select.dispatchEvent(new Event('change'))
		} else {
			this.render()
		}
	}

	bindEvents() {
		this.container.addEventListener('focusin', (e) => {
			if (e.target.matches('input[type="number"]')) {
				e.target.select()
			}
		})

		this.container.addEventListener('input', (e) => {
			if (e.target.dataset.action === 'search-food') {
				const matches = this.searchFoods(e.target.value)
				this.showDropdown(e.target, matches)
			}
		})

		this.container.addEventListener('keydown', (e) => {
			const action = e.target.dataset.action

			if (action === 'new-ing-grams' && e.key === 'Enter') {
				e.preventDefault()
				e.target.closest('tr').querySelector('[data-action="search-food"]').focus()
				return
			}

			if (action === 'edit-grams' && e.key === 'Enter') {
				e.preventDefault()
				const menuId = e.target.closest('[data-menu-id]').dataset.menuId
				const mealId = e.target.closest('[data-meal-id]').dataset.mealId
				e.target.blur()

				this.container
					.querySelector(`[data-menu-id="${menuId}"] .new-ingredient-row[data-meal-id="${mealId}"] [data-action="search-food"]`)
					?.focus()
				return
			}

			if (action === 'search-food' && this.activeDropdown) {
				const { list, matches } = this.activeDropdown
				const items = list.querySelectorAll('li')

				if (e.key === 'ArrowDown') {
					e.preventDefault()
					items[this.highlightedIndex]?.classList.remove('active')
					this.highlightedIndex = (this.highlightedIndex + 1) % matches.length
					items[this.highlightedIndex]?.classList.add('active')
					items[this.highlightedIndex]?.scrollIntoView({ block: 'nearest' })
				} else if (e.key === 'ArrowUp') {
					e.preventDefault()
					items[this.highlightedIndex]?.classList.remove('active')
					this.highlightedIndex = (this.highlightedIndex - 1 + matches.length) % matches.length
					items[this.highlightedIndex]?.classList.add('active')
					items[this.highlightedIndex]?.scrollIntoView({ block: 'nearest' })
				} else if (e.key === 'Enter') {
					e.preventDefault()
					this.selectFoodForInput(e.target, matches[this.highlightedIndex])
				} else if (e.key === 'Escape') {
					this.closeDropdown()
				}
			}
		})

		document.addEventListener('click', (e) => {
			if (!e.target.closest('.food-dropdown') && e.target.dataset.action !== 'search-food') {
				this.closeDropdown()
			}
		})

		this.container.addEventListener('change', (e) => {
			const action = e.target.dataset.action
			if (!action || action === 'search-food' || action === 'new-ing-grams') return

			const menuEl = e.target.closest('[data-menu-id]')
			const mealEl = e.target.closest('[data-meal-id]')
			const ingEl = e.target.closest('[data-ing-idx]')

			const menu = this.state.menus.find(m => m.id === menuEl?.dataset.menuId)
			const meal = menu?.meals.find(ml => ml.id === mealEl?.dataset.mealId)

			if (action === 'rename-menu') menu.title = e.target.value
			if (action === 'rename-meal') meal.name = e.target.value
			if (action === 'edit-grams') {
				meal.ingredients[ingEl.dataset.ingIdx].grams = parseFloat(e.target.value) || 0
			}

			this.onMutate()
		})

		this.container.addEventListener('click', (e) => {
			const nutrientTh = e.target.closest('th[data-nutrient-key]')
			if (nutrientTh) {
				this.onOpenRank?.(nutrientTh.dataset.nutrientKey)
				return
			}

			const btn = e.target.closest('button[data-action]')
			if (!btn) return

			const action = btn.dataset.action
			if (action === 'prev-group') return this.cycleGroup(-1)
			if (action === 'next-group') return this.cycleGroup(1)

			const menuId = btn.closest('[data-menu-id]')?.dataset.menuId
			const mealId = btn.closest('[data-meal-id]')?.dataset.mealId
			const ingIdx = btn.closest('[data-ing-idx]')?.dataset.ingIdx

			const menuIdx = this.state.menus.findIndex(m => m.id === menuId)
			const menu = this.state.menus[menuIdx]

			if (action === 'delete-menu') {
				this.state.menus.splice(menuIdx, 1)
			} else if (action === 'duplicate-menu') {
				this.state.menus.splice(menuIdx + 1, 0, menu.clone())
			} else if (action === 'add-meal') {
				menu.meals.push(new Meal(`Måltid ${menu.meals.length + 1}`))
			} else if (action === 'duplicate-meal') {
				const mealIdx = menu.meals.findIndex(ml => ml.id === mealId)
				menu.meals.splice(mealIdx + 1, 0, menu.meals[mealIdx].clone())
			} else if (action === 'delete-meal') {
				menu.meals = menu.meals.filter(ml => ml.id !== mealId)
			} else if (action === 'delete-ing') {
				menu.meals.find(ml => ml.id === mealId).ingredients.splice(ingIdx, 1)
			}

			this.onMutate()
		})
	}

	getOmegaLevel(ratio) {
		if (ratio === null) return 'none'
		if (ratio < 1) return 'warn-yellow'
		if (ratio <= 4) return 'ideal-green'
		if (ratio <= 10) return 'warn-orange'
		return 'danger-red'
	}

	getNaKLevel(ratio) {
		if (ratio === null) return 'none'
		if (ratio < 0.2 || ratio > 0.57) return 'warn-yellow'
		return 'ideal-green'
	}
}
