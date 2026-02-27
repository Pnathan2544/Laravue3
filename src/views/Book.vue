<template>
  <div class="page">
    <div class="topbar">
      <RouterLink to="/" class="link">← Back</RouterLink>

      <div class="actions">
        <RouterLink :to="`/books/${id}/edit`" class="link">Edit</RouterLink>
        <button class="danger" :disabled="deleting" @click="onDelete">
          {{ deleting ? 'Deleting…' : 'Delete' }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="muted">Loading…</div>
    <div v-else-if="error" class="error">Failed to load book.</div>

    <div v-else-if="book" class="card">
      <div class="media">
        <img
          v-if="book.image"
          :src="book.image"
          :alt="book.title"
          class="image"
        />
        <div v-else class="image image--placeholder">No image</div>
      </div>

      <div class="meta">
        <h1 class="title">{{ book.title }}</h1>
        <p class="author">{{ book.author }}</p>

        <div class="badges">
          <span v-if="book.featured" class="badge">Featured</span>
          <span v-if="book.category?.name" class="badge badge--muted">
            {{ book.category.name }}
          </span>
        </div>

        <p v-if="book.description" class="desc">{{ book.description }}</p>

        <p v-if="book.link" class="linkout">
          <a :href="book.link" target="_blank" rel="noreferrer">Open link</a>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMutation, useQuery } from '@vue/apollo-composable'

import { BOOK_QUERY } from '../graphql/queries/book'
import { DELETE_BOOK_MUTATION } from '../graphql/mutations/deleteBook'

const route = useRoute()
const router = useRouter()

const id = computed(() => String(route.params.id))

const { result, loading, error, refetch } = useQuery(
  BOOK_QUERY,
  () => ({ id: id.value }),
  { fetchPolicy: 'no-cache' }
)

const book = computed(() => result.value?.book ?? null)

const { mutate: deleteBook, loading: deleting } = useMutation(DELETE_BOOK_MUTATION)

async function onDelete() {
  if (!confirm('Delete this book?')) return

  try {
    await deleteBook({ id: id.value })
    // Go back to home; Home uses no-cache queries so it will load fresh
    router.push('/')
  } catch (e) {
    console.error(e)
    alert('Delete failed.')
    // Optionally refetch in case server state changed
    refetch()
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
  justify-content: space-between;
  align-items: center;
}

.actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.link {
  color: #2563eb;
  text-decoration: underline;
}

.danger {
  border: 1px solid #ef4444;
  background: #fff;
  color: #b91c1c;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
}

.danger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.card {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px;
}

.media {
  width: 100%;
}

.image {
  width: 100%;
  height: 320px;
  object-fit: cover;
  border-radius: 10px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
}

.image--placeholder {
  display: grid;
  place-items: center;
  color: #6b7280;
}

.meta {
  display: grid;
  gap: 10px;
}

.title {
  margin: 0;
  font-size: 26px;
}

.author {
  margin: 0;
  color: #6b7280;
}

.badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.badge {
  border: 1px solid #e5e7eb;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 12px;
}

.badge--muted {
  color: #374151;
  background: #f9fafb;
}

.desc {
  margin: 0;
  line-height: 1.5;
}

.linkout a {
  color: #2563eb;
  text-decoration: underline;
}

.muted {
  color: #6b7280;
}

.error {
  color: #b91c1c;
}
</style>