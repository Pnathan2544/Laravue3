<template>
  <div class="page">
    <div class="topbar">
      <RouterLink to="/" class="link">← Back</RouterLink>
      <h1 class="title">Add Book</h1>
    </div>

    <div class="card">
      <div v-if="categoriesLoading" class="muted">Loading categories…</div>
      <div v-else-if="categoriesError" class="error">Failed to load categories.</div>

      <form v-else class="form" @submit.prevent="onSubmit">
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
          <div class="hint">Note: backend expects category as Int.</div>
        </label>

        <div class="actions">
          <button class="btn" type="submit" :disabled="saving">
            {{ saving ? 'Saving…' : 'Create' }}
          </button>
          <button class="btn btn--secondary" type="button" :disabled="saving" @click="reset">
            Reset
          </button>
        </div>

        <div v-if="submitError" class="error">
          {{ submitError }}
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { useMutation, useQuery } from '@vue/apollo-composable'

import { CATEGORIES_QUERY } from '../graphql/queries/categories'
import { ADD_BOOK_MUTATION } from '../graphql/mutations/addBook'

const router = useRouter()

const { result, loading: categoriesLoading, error: categoriesError } = useQuery(
  CATEGORIES_QUERY,
  null,
  { fetchPolicy: 'no-cache' }
)

const categories = computed(() => result.value?.categories ?? [])

const form = reactive({
  title: '',
  author: '',
  image: '',
  link: '',
  description: '',
  featured: false,
  category: '', // keep as string in UI; convert to number on submit
})

watchEffect(() => {
  // default category to first one once loaded (optional convenience)
  if (!form.category && categories.value.length > 0) {
    form.category = String(categories.value[0].id)
  }
})

const submitError = ref('')

const { mutate: addBook, loading: saving } = useMutation(ADD_BOOK_MUTATION)

function reset() {
  form.title = ''
  form.author = ''
  form.image = ''
  form.link = ''
  form.description = ''
  form.featured = false
  form.category = categories.value[0] ? String(categories.value[0].id) : ''
  submitError.value = ''
}

async function onSubmit() {
  submitError.value = ''

  // Required fields sanity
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
    const res = await addBook({
      title: form.title,
      author: form.author,
      image: form.image || null,
      link: form.link || null,
      description: form.description || null,
      featured: form.featured,
      category: categoryInt, // IMPORTANT: Int!
    })

    const newId = res?.data?.createBook?.id
    // Navigate to newly created book if possible, else go home
    if (newId) {
      router.push(`/books/${newId}`)
    } else {
      router.push('/')
    }
  } catch (e) {
    console.error(e)
    submitError.value = 'Create failed.'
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