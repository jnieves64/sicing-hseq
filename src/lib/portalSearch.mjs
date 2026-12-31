// Shared, pure helpers: no network access and no dependency on authentication state.
export function normalizeSearch(value = '') {
  return String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('es').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

export function matchesSearch(query, ...values) {
  const terms = normalizeSearch(query).split(' ').filter(Boolean)
  const haystack = normalizeSearch(values.flat().filter(Boolean).join(' '))
  return terms.every(term => haystack.includes(term))
}

export function documentSearchPath(query) {
  const value = String(query ?? '').trim().slice(0, 200)
  return value ? '/documentos?' + new URLSearchParams({ q: value }).toString() : '/documentos'
}

// A module's public metadata is already visible on the homepage; never surface
// inactive modules or non-internal routes in the global suggestions.
export function filterModules(modules, query) {
  if (!normalizeSearch(query)) return []
  return modules.filter(module =>
    module.activo === true &&
    typeof module.ruta === 'string' &&
    safeReturnPath(module.ruta) === module.ruta &&
    matchesSearch(query, module.nombre, module.descripcion, module.ruta)
  ).slice(0, 6)
}

export function safeReturnPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') ||
      /[\\\u0000-\u001f\u007f]/.test(value)) return '/'
  try {
    const url = new URL(value, 'https://portal.invalid')
    const decodedPath = decodeURIComponent(url.pathname)
    if (url.origin !== 'https://portal.invalid' || url.pathname.startsWith('//') ||
        decodedPath.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(decodedPath)) return '/'
    return url.pathname + url.search + url.hash
  } catch {
    return '/'
  }
}

// One card per record. When filtering, group by the selected category even
// when a document or assessment belongs to other categories as well.
export function groupByUniqueCategory(items, selectedCategory = 'all') {
  const groups = new Map()
  const seen = new Set()
  for (const item of items) {
    if (seen.has(item.id)) continue
    seen.add(item.id)
    const categories = [...new Set((item.categorias ?? []).filter(Boolean))]
    const category = selectedCategory !== 'all' && categories.includes(selectedCategory)
      ? selectedCategory : categories[0] || 'Sin categoría'
    if (!groups.has(category)) groups.set(category, [])
    groups.get(category).push(item)
  }
  return [...groups.entries()]
}

export function versionLabel(version) {
  const value = String(version ?? '').trim()
  return value ? 'Versión ' + value : 'Versión no registrada'
}

// Do not generate download or proxy links. Opening an HTTPS viewer preserves
// the provider's own access restrictions.
export function safeDocumentUrl(value) {
  try {
    const url = new URL(String(value ?? '').trim())
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}
