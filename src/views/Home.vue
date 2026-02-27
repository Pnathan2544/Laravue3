<template>
  <div class="layout">
    <section class="hero">
      <h1 class="hero-title">BookSQL</h1>
      <p class="hero-subtitle">Browse books, filter by category, and manage featured picks.</p>
    </section>

    <div class="content">
      <aside class="sidebar">
        <h2 class="sidebar-title">Browse</h2>

        <div class="filters">
          <button
            class="filter"
            :class="{ active: mode === 'all' }"
            @click="setAll()"
          >
            All
          </button>

          <button
            class="filter"
            :class="{ active: mode === 'featured' }"
            @click="setFeatured()"
          >
            Featured
          </button>

          <div class="category-block">
            <div class="category-title">Categories</div>

            <div v-if="categoriesLoading" class="muted">Loading…</div>
            <div v-else-if="categoriesError" class="error">
              Failed to load categories.
            </div>

            <button
              v-for="c in categories"
              :key="c.id"
              class="filter filter--category"
              :class="{ active: mode === 'category' && selectedCategoryId === String(c.id) }"
              @click="setCategory(String(c.id))"
            >
              {{ c.name }}
            </button>
          </div>
        </div>

        <RouterLink class="add-link" to="/books/add">+ Add a book</RouterLink>
      </aside>

      <main class="main">
        <div v-if="booksLoading" class="muted">Loading books…</div>
        <div v-else-if="booksError" class="error">
          Failed to load books.
        </div>

        <div v-else class="grid">
          <BookListing
            v-for="b in books"
            :key="b.id"
            :book="b"
          />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watchEffect } from 'vue'
import { useQuery } from '@vue/apollo-composable'

import BookListing from '../components/BookListing.vue'

import { BOOKS_QUERY } from '../graphql/queries/books'
import { BOOKS_FEATURED_QUERY } from '../graphql/queries/booksFeatured'
import { CATEGORIES_QUERY } from '../graphql/queries/categories'
import { CATEGORY_QUERY } from '../graphql/queries/category'

/**
 * Modes:
 * - all:        BOOKS_QUERY
 * - featured:   BOOKS_FEATURED_QUERY (featured=true)
 * - category:   CATEGORY_QUERY (category(id).books)
 */
const mode = ref('all') // 'all' | 'featured' | 'category'
const selectedCategoryId = ref(null) // string | null

// Categories sidebar
const {
  result: categoriesResult,
  loading: categoriesLoading,
  error: categoriesError,
} = useQuery(CATEGORIES_QUERY)

const categories = computed(() => categoriesResult.value?.categories ?? [])

// Books queries (we keep 3 queries and toggle via `enabled` to avoid hacks)
const allEnabled = computed(() => mode.value === 'all')
const featuredEnabled = computed(() => mode.value === 'featured')
const categoryEnabled = computed(() => mode.value === 'category' && !!selectedCategoryId.value)

const allQ = useQuery(BOOKS_QUERY, null, () => ({ enabled: allEnabled.value }))
const featuredQ = useQuery(
  BOOKS_FEATURED_QUERY,
  () => ({ featured: true }),
  () => ({ enabled: featuredEnabled.value })
)
const categoryQ = useQuery(
  CATEGORY_QUERY,
  () => ({ id: selectedCategoryId.value }),
  () => ({ enabled: categoryEnabled.value })
)

const booksLoading = computed(
  () => allQ.loading.value || featuredQ.loading.value || categoryQ.loading.value
)

const booksError = computed(
  () => allQ.error.value || featuredQ.error.value || categoryQ.error.value
)

const books = computed(() => {
  if (mode.value === 'all') return allQ.result.value?.books ?? []
  if (mode.value === 'featured') return featuredQ.result.value?.booksByFeatured ?? []
  if (mode.value === 'category') return categoryQ.result.value?.category?.books ?? []
  return []
})

// Actions
function setAll() {
  mode.value = 'all'
  selectedCategoryId.value = null
}
function setFeatured() {
  mode.value = 'featured'
  selectedCategoryId.value = null
}
function setCategory(id) {
  mode.value = 'category'
  selectedCategoryId.value = String(id)
}

// Optional: when switching to category mode without a selected category, default to first category
watchEffect(() => {
  if (mode.value !== 'category') return
  if (selectedCategoryId.value) return
  const first = categories.value[0]
  if (first) selectedCategoryId.value = String(first.id)
})
</script>

<style scoped>
.layout {
  display: grid;
  gap: 16px;
}

.hero {
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
}

.hero-title {
  margin: 0 0 6px 0;
  font-size: 28px;
}

.hero-subtitle {
  margin: 0;
  color: #6b7280;
}

.content {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 16px;
}

.sidebar {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px;
  height: fit-content;
}

.sidebar-title {
  margin: 0 0 10px 0;
  font-size: 16px;
}

.filters {
  display: grid;
  gap: 8px;
}

.filter {
  text-align: left;
  padding: 8px 10px;
  border: 1px solid #e5e7eb;
  background: white;
  border-radius: 8px;
  cursor: pointer;
}

.filter.active {
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);
}

.filter--category {
  font-size: 0.95rem;
}

.category-block {
  display: grid;
  gap: 8px;
  margin-top: 6px;
}

.category-title {
  font-size: 12px;
  color: #6b7280;
}

.add-link {
  display: block;
  margin-top: 12px;
  color: #2563eb;
  text-decoration: underline;
}

.main {
  min-height: 200px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 14px;
}

.muted {
  color: #6b7280;
}

.error {
  color: #b91c1c;
}
</style>