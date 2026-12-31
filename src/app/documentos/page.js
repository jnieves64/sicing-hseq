import DocumentosPageView from "./DocumentosPageView";
import AuthGuard from "@/components/auth/AuthGuard";
import { documentSearchPath } from "@/lib/portalSearch.mjs";

export default async function DocumentosPage({ searchParams }) {
  const params = await searchParams;
  const query = typeof params?.q === 'string' ? params.q.trim().slice(0, 200) : '';
  return (
    <AuthGuard ruta="/documentos" redirectTo={documentSearchPath(query)}>
      <DocumentosPageView key={query} initialQuery={query} />
    </AuthGuard>
  );
}
