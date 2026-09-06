<template>
  <div class="bg">
    <button class="open-sidebar-btn" @click="openSidebar">
      <i class="bi bi-list"></i>
    </button>

    <section id="hero" class="hero-section">
      <div class="container hero-content-box text-center">
        <div class="row align-items-center justify-content-center g-4">
            <div class="col-md-6 col-lg-5 order-md-2 text-center text-md-start">
                <h1 class="display-3 fw-bold mb-3 animate__animated animate__fadeInDown text-dark">
                    A buyer?
                </h1>
                <p class="lead mb-4 animate__animated animate__fadeInUp animate__delay-1s text-dark">
                    Find the best products at unbeatable prices. Shop now!
                </p>
                <NuxtLink to="/buyer/" class="btn btn-primary btn-lg rounded-pill px-5 py-3 animate__animated animate__zoomIn animate__delay-2s">
                    Start buying
                </NuxtLink>
            </div>
            <div class="col-md-6 col-lg-5 order-md-1 text-center">
            <NuxtImg src="/img/shopping.png" class="img-fluid rounded shadow-lg animate__animated animate__fadeIn animate__delay-1s" alt="Shopping Illustration" />
            </div>
        </div>
      </div>
    </section>

    <section id="features" class="py-5">
      <div class="container">
        <div class="row align-items-center justify-content-center g-4">
          <div class="col-md-6 col-lg-5 order-md-2 text-center text-md-start">
            <h1 class="display-3 fw-bold mb-3 animate__animated animate__fadeInDown text-dark">
                    A seller?
                </h1>
                <p class="lead mb-4 animate__animated animate__fadeInUp animate__delay-1s text-dark">
                    Manage your shop at your comfort
                </p>
            <NuxtLink to="/storelogin" class="btn btn-primary btn-lg rounded-pill mt-3 px-5 py-3 animate__animated animate__zoomIn animate__delay-2s">
              Access shop
            </NuxtLink>
          </div>
          <div class="col-md-6 col-lg-5 order-md-1 text-center">
            <NuxtImg src="/img/stores.png" class="img-fluid rounded shadow-lg" alt="Various Stores" />
          </div>
        </div>
      </div>
    </section>
  <TheSidebar ref="sidebarRef" />
  </div>

</template>

<script setup>
const config = useRuntimeConfig();
import { ref } from 'vue';
import TheSidebar from '~/components/sidebar.vue';

const sidebarRef = ref(null);
const openSidebar = () => {
  if (sidebarRef.value) {
    sidebarRef.value.toggleSidebar();
  }
};
import "../assets/main.css"
import "../assets/mainsidebar.css"

definePageMeta({
  layout: "home",
})
</script>
