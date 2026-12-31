'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search, FileText, ArrowUpRight, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { documentSearchPath, filterModules, normalizeSearch } from '@/lib/portalSearch.mjs'

export default function SearchBar() {
  const router = useRouter()
  const panelId = useId()
  const container = useRef(null)
  const input = useRef(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [modules, setModules] = useState([])
  const [hasLoaded, setHasLoaded] = useState(false)
  const [moduleError, setModuleError] = useState(false)

  useEffect(() => {
    if (!open || hasLoaded) return
    let active = true
    async function loadModules() {
      try {
        const { data, error } = await supabase.from('modulos')
          .select('id, nombre, descripcion, ruta, activo')
          .eq('activo', true)
          .order('orden', { ascending: true })
        if (!active) return
        if (error) { setModuleError(true); return }
        setModules(data || [])
      } catch {
        if (active) setModuleError(true)
      } finally {
        if (active) setHasLoaded(true)
      }
    }
    loadModules()
    return () => { active = false }
  }, [open, hasLoaded])

  useEffect(() => {
    if (!open) return
    function closeOutside(event) {
      if (!container.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  const results = useMemo(() => filterModules(modules, query), [modules, query])
  const hasQuery = Boolean(normalizeSearch(query))
  function close() {
    setOpen(false)
    setQuery('')
  }
  function submit(event) {
    event.preventDefault()
    if (!hasQuery) return
    const exact = results.find(item => normalizeSearch(item.nombre) === normalizeSearch(query))
    const destination = exact?.ruta || documentSearchPath(query)
    close()
    router.push(destination)
  }

  return (
    <div ref={container} className="relative flex min-w-0 md:w-full md:max-w-[448px]"
      onKeyDown={event => { if (event.key === 'Escape') { setOpen(false); input.current?.blur() } }}
      onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
      <button type="button" aria-label="Abrir buscador" aria-expanded={open} aria-controls={panelId}
        onClick={() => { setOpen(true); requestAnimationFrame(() => input.current?.focus()) }}
        className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-700">
        <Search size={21} aria-hidden="true" />
      </button>
      <div className={`${open ? 'fixed left-3 right-3 top-[64px] bg-white p-3 rounded-xl shadow-lg border border-gray-200' : 'hidden'} md:static md:block md:w-full md:p-0 md:bg-transparent md:shadow-none md:border-0`}>
        <form role="search" onSubmit={submit} className="flex items-center gap-2 w-full h-10 bg-gray-100 rounded-xl px-3 focus-within:ring-2 focus-within:ring-primary/40">
          <Search size={18} className="text-gray-500 shrink-0" aria-hidden="true" />
          <input ref={input} type="search" value={query} maxLength={200}
            onFocus={() => setOpen(true)} onChange={event => { setQuery(event.target.value); setOpen(true) }}
            aria-label="Buscar módulos y documentos" aria-controls={panelId}
            placeholder="Buscar módulos, documentos..."
            className="bg-transparent outline-none text-sm w-full min-w-0 placeholder:text-gray-500" />
          {open && <button type="button" aria-label="Cerrar búsqueda" onClick={close}
            className="p-1 rounded text-gray-600 hover:bg-gray-200"><X size={16} aria-hidden="true" /></button>}
          <button type="submit" className="sr-only">Buscar</button>
        </form>
        {open && hasQuery && (
          <div id={panelId} className="md:absolute md:top-full md:left-0 md:right-0 mt-2 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden">
            <div className="px-3 py-2 text-xs font-semibold text-gray-600 uppercase" aria-live="polite">
              {moduleError ? 'No se pudieron cargar los módulos' : results.length ? 'Módulos' : hasLoaded ? 'Sin módulos coincidentes' : 'Buscando módulos…'}
            </div>
            <ul>
              {results.map(module => (
                <li key={module.id}>
                  <Link href={module.ruta} onClick={close} className="flex gap-2 items-center px-3 py-3 text-sm hover:bg-gray-100 focus-visible:outline-primary">
                    <ArrowUpRight size={16} aria-hidden="true" /><span>{module.nombre}</span>
                  </Link>
                </li>
              ))}
              <li className="border-t border-gray-100">
                <Link href={documentSearchPath(query)} onClick={close} className="flex gap-2 items-center px-3 py-3 text-sm font-medium hover:bg-yellow-50 focus-visible:outline-primary break-all">
                  <FileText size={18} className="shrink-0 text-primary" aria-hidden="true" />
                  Buscar en documentos: “{query.trim()}”
                </Link>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
