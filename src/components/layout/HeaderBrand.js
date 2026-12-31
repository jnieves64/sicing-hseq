import Link from 'next/link'

export default function HeaderBrand() {
    return (
        <Link href="/" aria-label="Inicio del Portal SIG" className="flex items-center gap-2 sm:gap-3 h-[40px] shrink-0 rounded focus-visible:outline-primary">
            <img
                src="/LOGOSICING.png"
                alt="SICING"
                className="h-full object-contain"
            />
            <div className="flex flex-col justify-center leading-tight">
                <span className="text-sm font-semibold text-gray-900">
                    SICING
                </span>
                <p className="hidden sm:block text-xs text-gray-500">
                    Sistema Integrado de Gestión
                </p>
            </div>
        </Link>
    )
}