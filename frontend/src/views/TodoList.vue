<template>
  <div class="min-h-screen bg-background">
    <!-- Header -->
    <header class="border-b border-border bg-card px-6 py-4">
      <div class="mx-auto flex max-w-2xl items-center justify-between">
        <h1 class="text-xl font-bold text-foreground">My Todos</h1>
        <button
          @click="handleLogout"
          class="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
        >
          Logout
        </button>
      </div>
    </header>

    <main class="mx-auto max-w-2xl px-6 py-8">
      <!-- Add Todo Row -->
      <div class="mb-8 flex gap-2">
        <input
          v-model="newTodoText"
          type="text"
          placeholder="Add a new todo..."
          class="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
          @keyup.enter="addTodo"
        />
        <button
          @click="addTodo"
          :disabled="addingTodo || !newTodoText.trim()"
          class="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          +
        </button>
      </div>

      <!-- Loading state -->
      <div v-if="loading" class="text-center text-sm text-muted-foreground py-8">
        Loading todos...
      </div>

      <template v-else>
        <!-- Todo Section -->
        <section class="mb-8">
          <h2 class="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Todo ({{ pendingTodos.length }})
          </h2>
          <div v-if="pendingTodos.length === 0" class="rounded-md border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            No pending todos. Add one above!
          </div>
          <ul v-else class="space-y-2">
            <li
              v-for="todo in pendingTodos"
              :key="todo.todoId"
              class="flex items-center justify-between rounded-md border border-border bg-card px-4 py-3"
            >
              <span class="text-sm text-foreground">{{ todo.text }}</span>
              <button
                @click="markDone(todo)"
                class="ml-4 rounded-md border border-border px-3 py-1 text-xs font-medium text-foreground hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
              >
                Done
              </button>
            </li>
          </ul>
        </section>

        <!-- Done Section -->
        <section>
          <h2 class="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Done ({{ doneTodos.length }})
          </h2>
          <div v-if="doneTodos.length === 0" class="rounded-md border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            No completed todos yet.
          </div>
          <ul v-else class="space-y-2">
            <li
              v-for="todo in doneTodos"
              :key="todo.todoId"
              class="flex items-center rounded-md border border-border bg-muted px-4 py-3 opacity-60"
            >
              <span class="text-sm text-muted-foreground line-through">{{ todo.text }}</span>
            </li>
          </ul>
        </section>
      </template>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

const userId = ref(null)
const pendingTodos = ref([])
const doneTodos = ref([])
const newTodoText = ref('')
const loading = ref(true)
const addingTodo = ref(false)

onMounted(async () => {
  const storedUserId = localStorage.getItem('userId')
  if (!storedUserId) {
    router.push('/')
    return
  }
  userId.value = storedUserId
  await fetchTodos()
})

async function fetchTodos() {
  loading.value = true
  try {
    const response = await axios.get(`${import.meta.env.VITE_API_URL}/todos`, {
      params: { userId: userId.value }
    })
    const todos = response.data.todos || response.data || []
    pendingTodos.value = todos.filter(t => t.status === 'todo')
    doneTodos.value = todos.filter(t => t.status === 'done')
  } catch (err) {
    console.error('Failed to fetch todos:', err)
  } finally {
    loading.value = false
  }
}

async function addTodo() {
  const text = newTodoText.value.trim()
  if (!text || addingTodo.value) return

  addingTodo.value = true
  try {
    const response = await axios.post(`${import.meta.env.VITE_API_URL}/todos`, {
      userId: userId.value,
      text
    })
    const newTodo = { todoId: response.data.todoId, userId: userId.value, text, status: 'todo' }
    pendingTodos.value.push(newTodo)
    newTodoText.value = ''
  } catch (err) {
    console.error('Failed to add todo:', err)
  } finally {
    addingTodo.value = false
  }
}

async function markDone(todo) {
  try {
    await axios.put(`${import.meta.env.VITE_API_URL}/todos/${todo.todoId}/done`)
    const index = pendingTodos.value.findIndex(t => t.todoId === todo.todoId)
    if (index !== -1) {
      const [doneTodo] = pendingTodos.value.splice(index, 1)
      doneTodo.status = 'done'
      doneTodos.value.push(doneTodo)
    }
  } catch (err) {
    console.error('Failed to mark todo as done:', err)
  }
}

function handleLogout() {
  localStorage.removeItem('userId')
  router.push('/')
}
</script>
