import { versionLabel, safeDocumentUrl } from '@/lib/portalSearch.mjs'
import {

    FileText,
    Eye
  
  } from 'lucide-react'
  
  export default function DocumentCard({ document }) {
  
    const url = safeDocumentUrl(document.url_archivo)

    return (
  
      <article
        className="
          bg-white
  
          border
          border-gray-300
  
          rounded-2xl
  
          p-5
  
          flex
          flex-col
  
          justify-between
  
          gap-5
  
          transition-all
          duration-200
  
          hover:shadow-md
        "
      >
  
        {/* TOP SECTION */}
  
        <div
          className="
            flex
            items-start
            gap-4
          "
        >
  
          {/* ICON */}
  
          <div
            className="
              min-w-12
              h-12
  
              rounded-2xl
  
              bg-primary/10
  
              flex
              items-center
              justify-center
            "
          >
  
            <FileText
              size={22}
              className="text-primary"
            />
  
          </div>
  
          {/* CONTENT */}
  
          <div
            className="
              flex
              flex-col
  
              gap-2
  
              min-w-0
            "
          >
  
            {/* TAGS */}
  
            <div
              className="
                flex
                flex-wrap
                gap-2
              "
            >
  
              {document.categorias?.map((category) => (
  
                <span
  
                  key={category}
  
                  className="
                    px-2.5
                    py-1
  
                    rounded-md
  
                    bg-primary/10
  
                    text-primary
  
                    text-xs
                    font-medium
                  "
                >
  
                  {category}
  
                </span>
  
              ))}
  
            </div>
  
            {/* TITLE */}
  
            <h3
              className="
                text-lg
                font-semibold
                text-gray-900
  
                leading-snug
              "
            >
  
              {document.nombre}
  
            </h3>
  
            {/* META */}
  
            <p
              className="
                text-sm
                text-gray-500
              "
            >
  
              {versionLabel(document.version)}
              {' • '}
              Registrado {document.fecha}
  
            </p>
  
          </div>
  
        </div>
  
        {/* DIVIDER */}
  
        <div
          className="
            border-t
            border-gray-200
          "
        />
  
        {/* ACTIONS */}
  
        <div
          className="
            flex
            items-center
            gap-3
          "
        >
  
          {url ? (
            <a href={url} target="_blank" rel="noopener noreferrer"
              aria-label={`Ver ${document.nombre} (se abre en otra pestaña)`}
              className="flex-1 h-11 rounded-xl border border-gray-300 bg-white flex items-center justify-center gap-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus-visible:outline-primary">
              <Eye size={18} aria-hidden="true" /> Ver documento
            </a>
          ) : <span className="text-sm text-gray-500">Enlace no disponible</span>}
          <span className="text-xs text-gray-500">Solo lectura</span>
        </div>
  
      </article>
  
    )
  
  }