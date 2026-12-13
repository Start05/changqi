<template>
  <RouterView />
  <Toast />
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { onMounted, onUnmounted } from 'vue'
import emitter from '@/utilities/emitter'
import { useToast } from 'primevue/usetoast'
import type { ToastMessageOptions } from 'primevue'

AOS.init({
  duration: 800, // 动画持续时间
  easing: 'ease', // 缓动函数
  once: true, // 动画是否只触发一次
  offset: 120, // 元素距离底部多少像素时触发
})

const toast = useToast()

onMounted(() => {
  emitter.on('show-toast', (value) => {
    toast.add(value as ToastMessageOptions)
  })
})

onUnmounted(() => {
  emitter.off('show-toast')
})
</script>

<style scoped></style>
