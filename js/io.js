/**
 * @author Niklas Dougherty
 * @module js/io
 * @description In/out routines.
 */

const DB_NAME = 'NutritionAppDB'
const STORE_NAME = 'foods'
const MENUS_STORAGE_KEY = 'nutrition_menus_v1'
const SETTINGS_STORAGE_KEY = 'nutrition_settings_v1'

export class StorageIO {
	static openIDB() {
		return new Promise((resolve, reject) => {
			const req = indexedDB.open(DB_NAME, 1)
			req.onupgradeneeded = () => req.result.createObjectStore(STORE_NAME, { keyPath: 'nr' })
			req.onsuccess = () => resolve(req.result)
			req.onerror = () => reject(req.error)
		})
	}

	static async loadFoods(gzipUrl = './data/foods.json.gz') {
		const db = await this.openIDB()
		const cached = await new Promise((resolve) => {
			const tx = db.transaction(STORE_NAME, 'readonly')
			const req = tx.objectStore(STORE_NAME).getAll()
			req.onsuccess = () => resolve(req.result || [])
		})

		if (cached.length > 0) return cached

		const res = await fetch(gzipUrl)
		const stream = res.body.pipeThrough(new DecompressionStream('gzip'))
		const foods = await new Response(stream).json()

		const tx = db.transaction(STORE_NAME, 'readwrite')
		const store = tx.objectStore(STORE_NAME)
		foods.forEach(item => store.put(item))

		return foods
	}

	static async saveCustomFood(foodObj) {
		const db = await this.openIDB()
		const customItem = {
			...foodObj,
			nr: foodObj.nr ? Number(foodObj.nr) : -Date.now()
		}
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_NAME, 'readwrite')
			const req = tx.objectStore(STORE_NAME).put(customItem)
			req.onsuccess = () => resolve()
			req.onerror = () => reject(req.error)
		})
		return customItem
	}

	static async deleteCustomFood(nr) {
		const db = await this.openIDB()
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_NAME, 'readwrite')
			const req = tx.objectStore(STORE_NAME).delete(Number(nr))
			req.onsuccess = () => resolve()
			req.onerror = () => reject(req.error)
		})
	}

	static saveMenus(menus) {
		localStorage.setItem(MENUS_STORAGE_KEY, JSON.stringify(menus))
	}

	static loadMenus() {
		const raw = localStorage.getItem(MENUS_STORAGE_KEY)
		return raw ? JSON.parse(raw) : []
	}

	static async refetchBaseFoods(gzipUrl = './data/foods.json.gz') {
		const db = await this.openIDB()

		const res = await fetch(gzipUrl, { cache: 'no-store' })
		if (!res.ok) throw new Error(`HTTP ${res.status}`)
		const stream = res.body.pipeThrough(new DecompressionStream('gzip'))
		const freshBaseFoods = await new Response(stream).json()

		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_NAME, 'readwrite')
			const store = tx.objectStore(STORE_NAME)
			const req = store.openCursor()

			req.onsuccess = (e) => {
				const cursor = e.target.result
				if (cursor) {
					if (cursor.value.nr >= 0) cursor.delete()
					cursor.continue()
				} else {
					freshBaseFoods.forEach(item => store.put(item))
				}
			}
			tx.oncomplete = () => resolve()
			tx.onerror = () => reject(tx.error)
		})

		return this.loadFoods(gzipUrl)
	}

	static exportToFile(menus, foodMap) {
		const customFoods = [...foodMap.values()].filter(f => f.nr < 0)
		const payload = {
			version: 2,
			exportedAt: new Date().toISOString(),
			menus,
			customFoods
		}
		const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
		const a = document.createElement('a')
		a.href = URL.createObjectURL(blob)
		a.download = `menyer_${new Date().toISOString().slice(0, 10)}.json`
		a.click()
		URL.revokeObjectURL(a.href)
	}

	static async importFromFile(file) {
		let parsed
		try {
			parsed = JSON.parse(await file.text())
		} catch {
			throw new Error('Filen innehåller ogiltig JSON.')
		}

		const menus = Array.isArray(parsed) ? parsed : parsed?.menus
		const customFoods = Array.isArray(parsed) ? [] : (parsed?.customFoods ?? [])

		if (!Array.isArray(menus) || !Array.isArray(customFoods)) {
			throw new Error('Filformatet känns inte igen (saknar menyer).')
		}

		const validMenus = menus.every(
			m => m && typeof m.title === 'string' && Array.isArray(m.meals)
		)
		if (!validMenus) {
			throw new Error('En eller flera menyer i filen har ogiltig struktur.')
		}

		const validFoods = customFoods.every(
			f => f && typeof f.livsmedel === 'string' && typeof f.nr === 'number'
		)
		if (!validFoods) {
			throw new Error('Egna livsmedel i filen har ogiltig struktur.')
		}

		return { menus, customFoods }
	}

	static saveSettings(settings) {
		localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
	}

	static loadSettings() {
		const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
		return raw ? JSON.parse(raw) : {}
	}
}
