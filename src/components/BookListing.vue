<template>
  <article class="book-card">
    <RouterLink :to="`/books/${book.id}`" class="image-link">
      <img
        v-if="book.image"
        :src="book.image"
        :alt="book.title"
        class="book-image"
      />
      <div v-else class="book-image book-image--placeholder">
        No image
      </div>
    </RouterLink>

    <div class="book-meta">
      <h3 class="book-title">
        <RouterLink :to="`/books/${book.id}`">{{ book.title }}</RouterLink>
      </h3>
      <p class="book-author">{{ book.author }}</p>
    </div>
  </article>
</template>

<script setup>
defineProps({
  book: {
    type: Object,
    required: true,
  },
})
</script>

<style scoped>
.book-card {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.image-link {
  display: block;
  text-decoration: none;
}

.book-image {
  width: 100%;
  height: 260px;
  object-fit: cover;
  border-radius: 8px;
  display: block;
  background: #f3f4f6;
}

.book-image--placeholder {
  display: grid;
  place-items: center;
  color: #6b7280;
  font-size: 0.9rem;
  border: 1px solid #e5e7eb;
}

.book-meta {
  display: grid;
  gap: 0.25rem;
}

.book-title {
  margin: 0;
  font-size: 1rem;
  line-height: 1.25rem;
}

.book-title a {
  color: #111827;
  text-decoration: none;
}

.book-title a:hover {
  text-decoration: underline;
}

.book-author {
  margin: 0;
  color: #6b7280;
  font-size: 0.9rem;
}
</style>