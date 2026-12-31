import { groupByUniqueCategory } from '@/lib/portalSearch.mjs'
import CategorySection from './CategorySection'

export default function GridView({

  documents = [],
  selectedCategory = 'all'

}) {

  const categoryEntries = groupByUniqueCategory(documents, selectedCategory)

  /*
    EMPTY STATE
  */

  if (!categoryEntries.length) {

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

        <p
          className="
            text-sm
            text-gray-500
          "
        >

          No se encontraron documentos.

        </p>

      </div>

    )

  }

  return (

    <section
      className="
        w-full

        flex
        flex-col

        gap-10
      "
    >

      {categoryEntries.map(

        ([category, docs]) => (

          <CategorySection

            key={category}

            title={category}

            documents={docs}

          />

        )

      )}

    </section>

  )

}