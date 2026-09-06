<template>
    <div class="common-background-wrapper">
      <!-- <button class="open-sidebar-btn" @click="openSidebar">
        <i class="bi bi-list"></i>
      </button>
   -->
      <slot />
  
      <footer class="py-4 text-center">
        <div class="container">
          <p class="mb-0">&copy; 2025 Your Brand Name. All rights reserved.</p>
        </div>
      </footer>
       <TheSidebar ref="sidebarRef" />
    </div>
  
   
  </template>
  
  <script setup>
  import { ref } from 'vue';
  // import TheSidebar from '~/components/buyersidebar.vue';
  
  const sidebarRef = ref(null);
  const openSidebar = () => {
    if (sidebarRef.value) {
      sidebarRef.value.toggleSidebar();
    }
  };
  </script>
  
  <style scoped>
  .open-sidebar-btn {
    position: fixed;
    top: 20px;
    right: 20px;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 50%;
    width: 50px;
    height: 50px;
    font-size: 1.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
    cursor: pointer;
    z-index: 101;
    transition: background-color 0.2s ease;
  }
  
  .open-sidebar-btn:hover {
    background-color: #0056b3;
  }
  </style>