import { groupByUniqueCategory } from '@/lib/portalSearch.mjs'
import CategorySection from './CategorySection'

export default function GridView({

  evaluaciones = [],
  selectedCategory = 'all'

}) {

  const entradas = groupByUniqueCategory(evaluaciones, selectedCategory)

  /*
    ESTADO VACÍO
  */

  if (!entradas.length) {

    return (

      <div
        className="
          w-full

          bg-white

          border
          border-gray-300

          rounded-2xl

          py-20

          flex
          items-center
          justify-center
        "
      >
        <p className="text-sm text-gray-500">
          No se encontraron evaluaciones.
        </p>
      </div>

    )

  }

  return (

    <section className="w-full flex flex-col gap-10">

      {entradas.map(([categoria, items]) => (
        <CategorySection
          key={categoria}
          title={categoria}
          evaluaciones={items}
        />
      ))}

    </section>

  )

}