import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import Login from './views/Login.vue'
import TodoList from './views/TodoList.vue'
import './assets/index.css'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Login },
    { path: '/todos', component: TodoList }
  ]
})

createApp(App).use(router).mount('#app')
