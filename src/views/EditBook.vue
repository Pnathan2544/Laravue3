<template>
  <div class="page">
    <div class="topbar">
      <RouterLink :to="`/books/${id}`" class="link">← Back</RouterLink>
      <h1 class="title">Edit Book</h1>
    </div>

    <div v-if="bookLoading || categoriesLoading" class="muted">Loading…</div>
    <div v-else-if="bookError" class="error">Failed to load book.</div>
    <div v-else-if="categoriesError" class="error">Failed to load categories.</div>

    <div v-else class="card">
      <form class="form" @submit.prevent="onSubmit">
        <label class="field">
          <span class="label">Title *</span>
          <input v-model.trim="form.title" class="input" required />
        </label>

        <label class="field">
          <span class="label">Author *</span>
          <input v-model.trim="form.author" class="input" required />
        </label>

        <label class="field">
          <span class="label">Image URL</span>
          <input v-model.trim="form.image" class="input" placeholder="https://…" />
        </label>

        <label class="field">
          <span class="label">Link</span>
          <input v-model.trim="form.link" class="input" placeholder="https://…" />
        </label>

        <label class="field">
          <span class="label">Description</span>
          <textarea v-model.trim="form.description" class="textarea" rows="5" />
        </label>

        <label class="field row">
          <input v-model="form.featured" type="checkbox" />
          <span class="label">Featured</span>
        </label>

        <label class="field">
          <span class="label">Category *</span>
          <select v-model="form.category" class="input" required>
            <option disabled value="">Select a category</option>
            <option v-for="c in categories" :key="c.id" :value="String(c.id)">
              {{ c.name }}
            </option>
          </select>
          <div class="hint">Backend expects category as Int.</div>
        </label>

        <div class="actions">
          <button class="btn" type="submit" :disabled="saving">
            {{ saving ? 'Saving…' : 'Save changes' }}
          </button>
          <button class="btn btn--secondary" type="button" :disabled="saving" @click="resetToLoaded">
            Reset
          </button>
        </div>

        <div v-if="submitError" class="error">{{ submitError }}</div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMutation, useQuery } from '@vue/apollo-composable'

import { BOOK_QUERY } from '../graphql/queries/book'
import { CATEGORIES_QUERY } from '../graphql/queries/categories'
import { UPDATE_BOOK_MUTATION } from '../graphql/mutations/updateBook'

const route = useRoute()
const router = useRouter()

const id = computed(() => String(route.params.id))

// Load book
const bookQ = useQuery(
  BOOK_QUERY,
  () => ({ id: id.value }),
  { fetchPolicy: 'no-cache' }
)
const bookLoading = bookQ.loading
const bookError = bookQ.error
const book = computed(() => bookQ.result.value?.book ?? null)

// Load categories
const catQ = useQuery(CATEGORIES_QUERY, null, { fetchPolicy: 'no-cache' })
const categoriesLoading = catQ.loading
const categoriesError = catQ.error
const categories = computed(() => catQ.result.value?.categories ?? [])

// Local form state
const form = reactive({
  title: '',
  author: '',
  image: '',
  link: '',
  description: '',
  featured: false,
  category: '', // string for <select>; convert to number for mutation
})

function hydrateFromBook(b) {
  form.title = b?.title ?? ''
  form.author = b?.author ?? ''
  form.image = b?.image ?? ''
  form.link = b?.link ?? ''
  form.description = b?.description ?? ''
  form.featured = !!b?.featured
  // book.category.id may be string or number — store as string for v-model
  form.category = b?.category?.id != null ? String(b.category.id) : ''
}

function resetToLoaded() {
  if (book.value) hydrateFromBook(book.value)
  submitError.value = ''
}

// Hydrate once when book arrives
watch(
  () => book.value,
  (b) => {
    if (!b) return
    hydrateFromBook(b)
    // If no category on book, default to first category (optional)
    if (!form.category && categories.value.length > 0) {
      form.category = String(categories.value[0].id)
    }
  },
  { immediate: true }
)

// If categories arrive and form.category is empty, default (optional)
watch(
  () => categories.value,
  (cats) => {
    if (!form.category && cats.length > 0) {
      form.category = String(cats[0].id)
    }
  },
  { immediate: true }
)

const submitError = ref('')
const { mutate: updateBook, loading: saving } = useMutation(UPDATE_BOOK_MUTATION)

async function onSubmit() {
  submitError.value = ''

  if (!form.title.trim() || !form.author.trim()) {
    submitError.value = 'Title and author are required.'
    return
  }
  if (!form.category) {
    submitError.value = 'Category is required.'
    return
  }

  const categoryInt = Number(form.category)
  if (!Number.isFinite(categoryInt)) {
    submitError.value = 'Category must be a number.'
    return
  }

  try {
    await updateBook({
      id: id.value,
      title: form.title,
      author: form.author,
      image: form.image || null,
      link: form.link || null,
      description: form.description || null,
      featured: form.featured,
      category: categoryInt, // IMPORTANT: Int!
    })

    router.push(`/books/${id.value}`)
  } catch (e) {
    console.error(e)
    submitError.value = 'Update failed.'
  }
}
</script>

<style scoped>
.page {
  display: grid;
  gap: 12px;
}

.topbar {
  display: flex;
  gap: 12px;
  align-items: baseline;
}

.title {
  margin: 0;
  font-size: 24px;
}

.link {
  color: #2563eb;
  text-decoration: underline;
}

.card {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px;
}

.form {
  display: grid;
  gap: 12px;
  max-width: 640px;
}

.field {
  display: grid;
  gap: 6px;
}

.row {
  grid-auto-flow: column;
  justify-content: start;
  align-items: center;
  gap: 10px;
}

.label {
  font-size: 13px;
  color: #374151;
}

.input,
.textarea {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 14px;
}

.actions {
  display: flex;
  gap: 10px;
}

.btn {
  border: 1px solid #2563eb;
  background: #2563eb;
  color: white;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn--secondary {
  background: white;
  color: #2563eb;
}

.hint {
  font-size: 12px;
  color: #6b7280;
}

.muted {
  color: #6b7280;
}

.error {
  color: #b91c1c;
}
</style>