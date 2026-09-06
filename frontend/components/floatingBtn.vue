<template>
  <div class="delete-container" :style="{ top: buttonPos + 'px' }">
    <button class="fab" id="del-icon-btn">
      <i class="bi bi-trash"></i>
    </button>  
  </div>
</template>

<script setup>
const config = useRuntimeConfig();
import { ref, onMounted, onUnmounted } from 'vue'

const buttonPos = ref(20)
let ticking = false

const handleScroll = () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      buttonPos.value = 20 + window.scrollY * 1
      ticking = false
    })
    ticking = true
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.delete-container {
  position: absolute; 
  top : 5px;
  left: 20px; 
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: top 0.2s ease; 
}

#del-icon-btn {
  background-color: #ffffff;
  color: rgb(255, 21, 21);
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  box-shadow: 0 2px 5px rgba(0,0,0,0.2); 
  transition: background-color 0.2s, transform 0.2s; 
}

#del-icon-btn:hover {
  transform: scale(1.25);
}
</style>
