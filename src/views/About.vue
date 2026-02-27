<template>
  <div class="page">
    <h1 class="title">About</h1>
    <p class="text">
      BookSQL is a simple Vue + GraphQL demo app: browse books, filter by category,
      and create/update/delete entries.
    </p>

    <p class="text">
      Frontend: Vue 3 + vue-router + Apollo Client.<br />
      Backend: Laravel API (GraphQL endpoint).
    </p>
  </div>
</template>

<style scoped>
.page {
  padding: 16px;
  display: grid;
  gap: 10px;
}

.title {
  margin: 0;
  font-size: 26px;
}

.text {
  margin: 0;
  color: #374151;
  line-height: 1.5;
}
</style>