<script setup>
import { useToastStore } from '../../stores/toastStore'

const toastStore = useToastStore()

function iconFor(type) {
  if (type === 'success') return '✓'
  if (type === 'error') return '✕'
  if (type === 'warning') return '⚠'
  return 'ℹ'
}
</script>

<template>
  <Teleport to="body">
    <div class="c-toast-container">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toastStore.toasts"
          :key="toast.id"
          class="c-toast"
          :class="'c-toast-' + toast.type"
          @click="toastStore.dismiss(toast.id)"
        >
          <span class="c-toast-icon">{{ iconFor(toast.type) }}</span>
          <span class="c-toast-message">{{ toast.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.c-toast-container {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}

.c-toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 6px;
  background: rgb(var(--panel) / 0.98);
  border: 1px solid rgb(var(--border) / 0.8);
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.15);
  font-size: 0.9rem;
  cursor: pointer;
  pointer-events: auto;
  max-width: 360px;
}

.c-toast-icon {
  font-size: 1.1rem;
  flex-shrink: 0;
}

.c-toast-message {
  flex: 1;
}

.c-toast-success {
  border-left: 3px solid #22c55e;
}
.c-toast-success .c-toast-icon {
  color: #22c55e;
}

.c-toast-error {
  border-left: 3px solid #ef4444;
}
.c-toast-error .c-toast-icon {
  color: #ef4444;
}

.c-toast-warning {
  border-left: 3px solid #f59e0b;
}
.c-toast-warning .c-toast-icon {
  color: #f59e0b;
}

.c-toast-info {
  border-left: 3px solid rgb(var(--primary) / 1);
}
.c-toast-info .c-toast-icon {
  color: rgb(var(--primary) / 1);
}

.toast-enter-active {
  transition: all 0.3s ease-out;
}
.toast-leave-active {
  transition: all 0.2s ease-in;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
