import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Book from '../views/Book.vue'
import AddBook from '../views/AddBook.vue'
import EditBook from '../views/EditBook.vue'
import About from '../views/About.vue'

const routes = [
  { path: '/', name: 'home', component: Home },
  { path: '/about', name: 'about', component: About },
  { path: '/books/add', name: 'addBook', component: AddBook },
  { path: '/books/:id', name: 'book', component: Book, props: true },
  // fixed duplicate route name from old app:
  { path: '/books/:id/edit', name: 'editBook', component: EditBook, props: true },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router