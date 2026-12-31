'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { matchesSearch } from '@/lib/portalSearch.mjs'

import {
    getDocumentos,
    eliminarDocumento,
    getCategorias
} from '@/services/documentosAdminService'

import SummaryCards from './SummaryCards'
import FiltersBar from './FiltersBar'
import DocumentosTable from './DocumentosTable'

export default function DocumentosPageView() {

    const [documentos, setDocumentos] = useState([])
    const [categorias, setCategorias] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [categoriaFiltro, setCategoriaFiltro] = useState('')
    const [estadoFiltro, setEstadoFiltro] = useState('')
    const [busqueda, setBusqueda] = useState('')
    const [versionFiltro, setVersionFiltro] = useState('')

    const aplicarDatos = useCallback(([
        { documentos: documentosData, error: documentosError },
        { categorias: categoriasData, error: categoriasError }
    ]) => {
        if (documentosError || categoriasError) {
            setError('No se pudieron cargar los documentos.')
        } else {
            setError('')
            setDocumentos(documentosData)
            setCategorias(categoriasData)
        }
        setLoading(false)
    }, [])

    const reportarError = useCallback(() => {
        setError('No se pudieron cargar los documentos.')
        setLoading(false)
    }, [])

    const cargarDatos = () =>
        Promise.all([getDocumentos(), getCategorias()]).then(aplicarDatos).catch(reportarError)

    useEffect(() => {
        let vigente = true
        Promise.all([getDocumentos(), getCategorias()])
            .then(datos => { if (vigente) aplicarDatos(datos) })
            .catch(() => { if (vigente) reportarError() })
        return () => { vigente = false }
    }, [aplicarDatos, reportarError])

    const documentosFiltrados = useMemo(() => {

        return documentos
            .map((documento) => ({
                ...documento,
                fecha: new Date(documento.created_at).toLocaleDateString('es-CO', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                })
            }))
            .filter((documento) => {
                if (categoriaFiltro && !documento.categorias?.some((c) => String(c.id) === categoriaFiltro)) return false
                if (estadoFiltro && documento.estado_publicacion !== estadoFiltro) return false
                const tieneVersion = Boolean(String(documento.version ?? '').trim())
                if (versionFiltro === 'pendiente' && tieneVersion) return false
                if (versionFiltro === 'registrada' && !tieneVersion) return false
                return matchesSearch(busqueda, documento.nombre, documento.descripcion, documento.version,
                    documento.categorias?.map(c => c.nombre) || [])
            })

    }, [documentos, categoriaFiltro, estadoFiltro, busqueda, versionFiltro])

    const activosCount = documentos.filter((d) => d.estado_publicacion === 'activo').length
    const inactivosCount = documentos.filter((d) => d.estado_publicacion === 'inactivo').length

    const handleEliminar = async (documentoId) => {

        const confirmado = window.confirm(
            '¿Seguro que quieres eliminar este documento? Esta acción no se puede deshacer.'
        )

        if (!confirmado) return

        const { error } = await eliminarDocumento(documentoId)

        if (error) {
            setError('No se pudo eliminar el documento.')
            return
        }

        setLoading(true)
        await cargarDatos()

    }

    if (loading) {
        return (
            <div className="p-8">
                <p className="text-sm text-gray-500">Cargando documentos...</p>
            </div>
        )
    }

    return (
        <div className="p-8 space-y-6">

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-black">Gestión de documentos</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Administra los documentos disponibles en el Sistema Integrado de Gestión.
                    </p>
                </div>

                <Link
                    href="/admin/documentos/nuevo"
                    className="text-sm font-medium px-4 py-2 rounded-lg bg-[#ebbb18] hover:brightness-95"
                >
                    Nuevo documento
                </Link>
            </div>

            {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <SummaryCards
                total={documentos.length}
                activos={activosCount}
                inactivos={inactivosCount}
            />

            <FiltersBar
                busqueda={busqueda}
                onBusquedaChange={setBusqueda}
                versionFiltro={versionFiltro}
                onVersionChange={setVersionFiltro}
                categorias={categorias}
                categoriaFiltro={categoriaFiltro}
                onCategoriaChange={setCategoriaFiltro}
                estadoFiltro={estadoFiltro}
                onEstadoChange={setEstadoFiltro}
            />

            <p className="text-sm text-gray-600" role="status">{documentosFiltrados.length} documentos encontrados</p>
            <DocumentosTable
                documentos={documentosFiltrados}
                onEliminar={handleEliminar}
            />

        </div>
    );

}