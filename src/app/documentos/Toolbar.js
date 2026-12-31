import FilterBar from './FilterBar'
import ViewToggle from './ViewToggle'
import { Search, X } from 'lucide-react'

export default function Toolbar({

  categories = [],
  query,
  setQuery,

  selectedCategory,
  setSelectedCategory,

  viewMode,
  setViewMode

}) {

  return (

    <section
      className="
        w-full

        flex
        flex-col
        md:flex-row

        md:items-center
        md:justify-between

        gap-4
      "
    >

      {setQuery && (
        <div className="w-full md:max-w-sm flex items-center gap-2 border border-gray-300 bg-white rounded-xl px-3 h-11 focus-within:ring-2 focus-within:ring-primary/30">
          <Search size={18} className="text-gray-500 shrink-0" aria-hidden="true" />
          <input type="search" aria-label="Buscar en documentos" placeholder="Nombre, código o categoría"
            value={query} maxLength={200} onChange={event => setQuery(event.target.value)}
            className="w-full min-w-0 bg-transparent outline-none text-sm" />
          {query && <button type="button" aria-label="Limpiar búsqueda" onClick={() => setQuery('')} className="p-1 text-gray-600"><X size={16} aria-hidden="true" /></button>}
        </div>
      )}
      {/* FILTER BAR */}

      <FilterBar

        categories={categories}

        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}

      />

      {/* VIEW TOGGLE */}

      <ViewToggle

        viewMode={viewMode}
        setViewMode={setViewMode}

      />

    </section>

  )

}