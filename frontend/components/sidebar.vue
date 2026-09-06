<template>
  <div>
  <div :class="['sidebar-backdrop', { 'is-open': isOpen }]"></div>

  <aside :class="['sidebar', { 'is-open': isOpen }]">
    <div class="sidebar-header">
      <h3><NuxtLink to="/" @click="toggleSidebar" style="text-decoration: none;">KDMALL</NuxtLink></h3>
      </div>
    <nav class="sidebar-nav">
      <ul>
        <!-- <li><NuxtLink to="/" @click="toggleSidebar">Home</NuxtLink></li> -->
        <!-- <li><NuxtLink to="/products" @click="toggleSidebar">Products</NuxtLink></li> -->
        <li><NuxtLink to="/about" @click="toggleSidebar">About Us</NuxtLink></li>
        <li><NuxtLink to="/contact" @click="toggleSidebar">Contact</NuxtLink></li>
        </ul>
        <feedback></feedback>
    </nav>
  </aside>
</div>
</template>

<script setup>
import { ref } from 'vue';

// Reactive variable to control sidebar visibility
const isOpen = ref(false);

// Function to toggle sidebar (open if closed, close if open)
const toggleSidebar = () => {
  isOpen.value = !isOpen.value; // Toggle the boolean value
  
  // Control body scrolling based on sidebar state
  if (isOpen.value) {
    document.body.style.overflow = 'hidden'; // Prevent scrolling when sidebar is open
  } else {
    document.body.style.overflow = ''; // Restore scrolling
  }
};

// Expose the toggle function so parent components can call it
defineExpose({
  toggleSidebar
});
</script>

<style scoped>
/* -------------------- Sidebar Backdrop -------------------- */
.sidebar-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5); /* Semi-transparent black */
  z-index: 99; /* Below sidebar, above page content */
  opacity: 0;
  visibility: hidden; /* Hide completely when not open */
  transition: opacity 0.3s ease, visibility 0.3s ease; /* Smooth fade in/out */
}

.sidebar-backdrop.is-open {
  opacity: 1;
  visibility: visible;
}

/* -------------------- Sidebar Itself -------------------- */
.sidebar {
  position: fixed;
  top: 0;
  right: -300px; /* Start off-screen to the right */
  width: 300px; /* Adjust sidebar width as needed */
  max-width: 80vw; /* Responsive: max 80% of viewport width */
  height: 100%;
  background-color: #f8f9fa; /* Light background color */
  box-shadow: -2px 0 5px rgba(0, 0, 0, 0.2); /* Subtle shadow */
  z-index: 100; /* Above backdrop */
  transition: right 0.3s ease; /* Smooth slide in/out */
  display: flex;
  flex-direction: column;
}

.sidebar.is-open {
  right: 0; /* Slide into view */
}

/* -------------------- Sidebar Header (removed close button) -------------------- */
.sidebar-header {
  display: flex;
  justify-content: space-between; /* Still good to keep this for layout */
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #eee;
  background-color: #e9ecef; /* Slightly darker header */
}

.sidebar-header h3 {
  margin: 0;
  color: #343a40;
}

/* Close button styles removed */

/* -------------------- Sidebar Navigation -------------------- */
.sidebar-nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.sidebar-nav li a {
  display: block; /* Make links full width */
  padding: 1rem;
  color: #343a40;
  text-decoration: none;
  border-bottom: 1px solid #eee;
}

.sidebar-nav li:last-child a {
  border-bottom: none; /* No border on the last item */
}

.sidebar-nav li a:hover {
  background-color: #e2e6ea; /* Light hover background */
  color: #0056b3; /* Darker blue text on hover */
}
</style>