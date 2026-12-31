'use client'
import {
  useEffect,
  useMemo,
  useState
} from 'react'
import { supabase } from '@/lib/supabase'
import { matchesSearch } from '@/lib/portalSearch.mjs'
import Header from '@/components/layout/Header'
import Breadcrumbs from '@/components/shared/Breadcrumbs'
import PageHeader from '@/components/shared/PageHeader'
import SummarySection from './SummarySection'
import Toolbar from './Toolbar'
import DocumentsContent from './DocumentsContent'

export default function DocumentosPageView({ initialQuery = '' }) {
  const [documents, setDocuments] = useState([])
  const [categories, setCategories] = useState([])
  const [query, setQuery] = useState(initialQuery)
  const [error, setError] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('categorias')
          .select('id, nombre');
        if (categoriesError) throw categoriesError;
        const categoryMap = new Map(categoriesData.map(c => [c.id, c.nombre]));

        const { data: joinData, error: joinError } = await supabase
          .from('documento_categorias')
          .select('documento_id, categoria_id');
        if (joinError) throw joinError;

        const { data: documentsData, error: documentsError } = await supabase
          .from('documentos')
          .select('id, nombre, descripcion, version, created_at, url_archivo')
          .eq('estado_publicacion', 'activo')
          .order('created_at', { ascending: false });
        if (documentsError) throw documentsError;

        const formattedDocuments = (documentsData || []).map(doc => {
          const categoryIds = (joinData || [])
            .filter(j => j.documento_id == doc.id)
            .map(j => j.categoria_id);
          const categorias = [...new Set(categoryIds.map(id => categoryMap.get(id)).filter(Boolean))];
          return {
            id: doc.id,
            nombre: doc.nombre,
            descripcion: doc.descripcion,
            version: doc.version,
            fecha: new Date(doc.created_at).toLocaleDateString('es-CO', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            url_archivo: doc.url_archivo,
            categorias,
          };
        });
        setDocuments(formattedDocuments);
        setCategories(categoriesData || []);
      } catch (error) {
        console.error("Error loading documents data:", error);
        setError('No se pudieron cargar los documentos. Intenta de nuevo.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredDocuments = useMemo(() => {
    return documents.filter(document =>
      (selectedCategory === 'all' || document.categorias.includes(selectedCategory)) &&
      matchesSearch(query, document.nombre, document.descripcion, document.version, document.categorias)
    )
  }, [documents, selectedCategory, query]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-sm text-gray-500">Cargando documentos...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <main className="max-w-[1216px] mx-auto px-4 py-8 space-y-8">
        <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Documentos' }]} />
        <PageHeader title="Documentos" description="Consulta procedimientos, instructivos y documentación controlada disponible en el Sistema Integrado de Gestión." />
        {error && <div role="alert" className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-700">
          {error} <button type="button" className="underline font-medium ml-2" onClick={() => window.location.reload()}>Reintentar</button>
        </div>}
        <SummarySection documents={filteredDocuments} />
        <Toolbar
          query={query}
          setQuery={setQuery}
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          viewMode={viewMode}
          setViewMode={setViewMode}
        />
        <DocumentsContent documents={filteredDocuments} viewMode={viewMode} selectedCategory={selectedCategory} />
      </main>
    </div>
  );
}