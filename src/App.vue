<template>
  <div class="app">
    <header class="header">
      <div class="brand">
        <RouterLink to="/" class="brand-link">BookSQL</RouterLink>
      </div>

      <nav class="nav">
        <RouterLink to="/" class="nav-link">Home</RouterLink>
        <RouterLink to="/about" class="nav-link">About</RouterLink>
        <RouterLink to="/books/add" class="nav-link">Add Book</RouterLink>
      </nav>
    </header>

    <main class="main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e7eb;
}

.brand-link {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  text-decoration: none;
}

.nav {
  display: flex;
  gap: 12px;
}

.nav-link {
  color: #2563eb;
  text-decoration: underline;
}

.nav-link.router-link-active {
  font-weight: 700;
}

.main {
  padding: 16px;
}
</style>