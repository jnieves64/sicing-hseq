import { versionLabel, safeDocumentUrl } from '@/lib/portalSearch.mjs'
import {

    FileText,
    Eye
  
  } from 'lucide-react'
  
  export default function DocumentRow({
  
    document
  
  }) {
  
    const url = safeDocumentUrl(document.url_archivo)

    return (
  
      <article
        className="
          w-full
  
          bg-white
  
          border
          border-gray-300
  
          rounded-2xl
  
          px-4
          py-4
  
          flex
          items-center
          justify-between
  
          gap-4
  
          transition-all
          duration-200
  
          hover:shadow-sm
        "
      >
  
        {/* LEFT */}
  
        <div
          className="
            flex
            items-center
  
            gap-4
  
            min-w-0
          "
        >
  
          {/* ICON */}
  
          <div
            className="
              w-12
              h-12
  
              rounded-xl
  
              bg-primary/10
  
              flex
              items-center
              justify-center
  
              shrink-0
            "
          >
  
            <FileText
              className="
                w-5
                h-5
  
                text-primary
              "
            />
  
          </div>
  
          {/* INFO */}
  
          <div
            className="
              min-w-0
            "
          >
  
            <h3
              className="
                text-base
                font-semibold
  
                text-black
  
                break-words
              "
            >
  
              {document.nombre}
  
            </h3>
  
            <p
              className="
                text-sm
                text-gray-500
  
                mt-1
              "
            >
  
              {versionLabel(document.version)}
              {' · '}
              Registrado {document.fecha}
  
            </p>
  
          </div>
  
        </div>
  
        {/* RIGHT */}
  
        <div
          className="
            flex
            items-center
  
            gap-5
  
            shrink-0
          "
        >
  
          {/* TAGS */}
  
          <div
            className="
              hidden
              md:flex
  
              items-center
  
              gap-2
            "
          >
  
            {document.categorias?.map((category) => (
  
              <span
  
                key={category}
  
                className="
                  px-3
                  py-1
  
                  rounded-lg
  
                  text-xs
                  font-medium
  
                  bg-primary/10
                  text-primary
                "
              >
  
                {category}
  
              </span>
  
            ))}
  
          </div>
  
          {/* ACTIONS */}
  
          <div
            className="
              flex
              items-center
  
              gap-2
            "
          >
  
            {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer"
                aria-label={`Ver ${document.nombre} (se abre en otra pestaña)`}
                className="h-10 px-3 rounded-xl border border-gray-300 flex items-center justify-center gap-2 text-gray-700 text-sm hover:bg-primary/10 focus-visible:outline-primary">
                <Eye size={16} aria-hidden="true" /> Ver
              </a>
            ) : <span className="text-sm text-gray-500">Enlace no disponible</span>}
          </div>
  
        </div>
  
      </article>
  
    )
  
  }