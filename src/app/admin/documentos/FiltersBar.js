'use client'

export default function FiltersBar({
  categorias = [],
  categoriaFiltro,
  onCategoriaChange,
  estadoFiltro,
  onEstadoChange,
  busqueda,
  onBusquedaChange,
  versionFiltro,
  onVersionChange,
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

      <div className="flex flex-col gap-1">
        <label htmlFor="admin-document-search" className="text-sm font-medium text-gray-700">Buscar documento</label>
        <input id="admin-document-search" type="search" value={busqueda} maxLength={200}
          onChange={event => onBusquedaChange(event.target.value)} placeholder="Nombre o código"
          className="w-full min-w-0 border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50" />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="admin-document-category" className="text-sm font-medium text-gray-700">Categoría</label>
        <select
          id="admin-document-category"
          value={categoriaFiltro}
          onChange={(event) => onCategoriaChange(event.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50"
        >
          <option value="">Todas las categorías</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="admin-document-status" className="text-sm font-medium text-gray-700">Estado</label>
        <select
          id="admin-document-status"
          value={estadoFiltro}
          onChange={(event) => onEstadoChange(event.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50"
        >
          <option value="">Todos los estados</option>
          <option value="activo">Activo</option>
          <option value="inactivo">Inactivo</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="admin-document-version" className="text-sm font-medium text-gray-700">Versión</label>
        <select id="admin-document-version" value={versionFiltro} onChange={event => onVersionChange(event.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50">
          <option value="">Todas las versiones</option>
          <option value="pendiente">Versión no registrada</option>
          <option value="registrada">Versión registrada</option>
        </select>
      </div>
    </div>
  );
}