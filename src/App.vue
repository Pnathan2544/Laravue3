<template>
  <div>
    <nav class="nav">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/about">About</RouterLink>
      <RouterLink to="/books/add">Add Book</RouterLink>
      <RouterLink to="/books/1">Book Detail</RouterLink>
      <RouterLink to="/books/1/edit">Edit Book</RouterLink>
    </nav>

    <main class="page">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.nav {
  padding: 12px;
  border-bottom: 1px solid #ddd;
  display: flex;
  gap: 12px;
}
.nav a {
  color: #2563eb;
  text-decoration: underline;
}
.page {
  padding: 16px;
}
</style>