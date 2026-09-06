<template>
 
   <div>
  <button class="open-sidebar-btn" @click="openSidebar">
    <i class="bi bi-list"></i>
  </button>
    <slot />
  <div class="google-signin-container">
    <div class="info-card">
      <h2 class="info-title">Before You Open Your Shop At KDM </h2>
      <ul class="info-list">
        <li>We'll <b>require your email</b> to send important updates and information about your shop.</li>
        <li>We'll <b>require your location</b> to help customers find your physical shop easily.</li>
        <li>We'll <b> require access to your Google Drive</b> to securely save images you upload for your products.</li>
        <li>We'll <b>require a live photo of your ID</b> to help reduce fraud and ensure secure transactions.</li>
        <li>We'll <b>require a live photo of yourself</b> for identity verification and to further enhance security.</li>
      
      </ul>
      <p class="info-disclaimer">By continuing, you agree to these requirements.</p>
    </div>
    <button @click="signInWithGoogle" class="google-signin-btn">
      <svg class="google-icon" viewBox="0 0 256 262" xmlns="http://www.w3.org/2000/svg">
        <path fill="#4285F4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"></path>
        <path fill="#34A853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"></path>
        <path fill="#FBBC05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782"></path>
        <path fill="#EB4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"></path>
      </svg>
      <span>Continue with Google</span>
    </button>
  <small>We recommend using a dedicated gmail of your business to open a shop</small>
   
  </div>
   <TheSidebar ref="sidebarRef" />

</div>
   
</template>

<script setup>
import { ref } from 'vue';
import TheSidebar from '~/components/sidebar.vue';

const sidebarRef = ref(null);
const openSidebar = () => {
  if (sidebarRef.value) {
    sidebarRef.value.toggleSidebar();
  }
};




definePageMeta({
  layout: "home",
})

</script>

<script>
const config = useRuntimeConfig();

import "../assets/main.css"

import "../assets/mainsidebar.css"

export default {
  methods: {
    signInWithGoogle() {
      window.location.href = `${config.public.API_URL}/sellerauth/google`;
    },
  },
};
</script>

<style scoped>

.google-signin-container {
  display: flex;
  flex-direction: column; 
  justify-content: center; 
  align-items: center;     
  min-height: 100vh;      
  width: 100%;            
  box-sizing: border-box;
  background-color: #f0f2f5;
  padding: 20px;
}


.info-card {
  background-color: #ffffff;
  padding: 30px;
  border-radius: 12px; 
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1); 
  max-width: 500px; 
  text-align: left; 
  margin-bottom: 30px; 
  animation: fadeInScale 0.7s ease-out forwards;
  opacity: 0; 
  transform: scale(0.95); 
}

.info-title {
  font-family: 'Roboto', sans-serif;
  font-size: 24px;
  color: #333;
  margin-bottom: 20px;
  text-align: center;
  font-weight: 700; 
}

.info-list {
  list-style: none; 
  padding: 0;
  margin: 0 0 20px 0; 
  font-family: 'Roboto', sans-serif;
  font-size: 16px;
  color: #555;
  line-height: 1.6;
}

.info-list li {
  margin-bottom: 12px; 
  position: relative;
  padding-left: 25px; 
}

.info-list li::before {
  content: '✔️'; 
  position: absolute;
  left: 0;
  font-size: 18px;
  top: 0;
}

.info-list li strong {
  color: #222; 
}

.info-disclaimer {
  font-family: 'Roboto', sans-serif;
  font-size: 14px;
  color: #777;
  text-align: center;
  margin-top: 20px;
  font-style: italic;
}


@keyframes fadeInScale {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}


.google-signin-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 24px;
  background-color: #ffffff;
  color: #414141;
  border: 1px solid #dadce0;
  border-radius: 8px;
  font-family: 'Roboto', sans-serif;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  user-select: none;
  text-decoration: none;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: background-color 0.3s, box-shadow 0.3s;
}

.google-icon {
  height: 20px;
  width: 20px;
}

.google-signin-btn:hover {
  background-color: #f8f8f8;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.15);
}

.google-signin-btn:active {
  background-color: #f0f0f0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  transform: translateY(1px);
}

.google-signin-btn:disabled {
  pointer-events: none;
  opacity: 0.6;
  background-color: #e0e0e0;
  color: #a0a0a0;
  box-shadow: none;
}
</style>