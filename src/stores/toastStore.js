import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useToastStore = defineStore('toast', () => {
  const toasts = ref([])
  let nextId = 1

  function show(message, type = 'info', duration = 4000) {
    const id = nextId++
    const toast = { id, message, type, visible: true }
    toasts.value.push(toast)

    if (duration > 0) {
      setTimeout(() => dismiss(id), duration)
    }

    return id
  }

  function dismiss(id) {
    const idx = toasts.value.findIndex(t => t.id === id)
    if (idx !== -1) {
      toasts.value.splice(idx, 1)
    }
  }

  function success(message, duration = 3000) {
    return show(message, 'success', duration)
  }

  function error(message, duration = 6000) {
    return show(message, 'error', duration)
  }

  function warning(message, duration = 5000) {
    return show(message, 'warning', duration)
  }

  function info(message, duration = 4000) {
    return show(message, 'info', duration)
  }

  return {
    toasts,
    show,
    dismiss,
    success,
    error,
    warning,
    info
  }
})
