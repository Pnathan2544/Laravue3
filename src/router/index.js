import { createRouter, createWebHistory } from 'vue-router'
import { h } from 'vue'

function page(title) {
  return {
    name: `${title}Page`,
    render() {
      return h('div', { class: 'p-6' }, [
        h('h1', { style: 'font-size: 24px; margin-bottom: 8px;' }, title),
        h('p', 'Placeholder page (we will replace this next).'),
      ])
    },
  }
}

const routes = [
  { path: '/', name: 'home', component: page('Home') },
  { path: '/about', name: 'about', component: page('About') },
  { path: '/books/add', name: 'addBook', component: page('Add Book') },
  { path: '/books/:id', name: 'book', component: page('Book Detail') },
  // fixed duplicate route name from old app:
  { path: '/books/:id/edit', name: 'editBook', component: page('Edit Book') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router