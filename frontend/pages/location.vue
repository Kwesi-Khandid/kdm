<!-- <script setup>
const config = useRuntimeConfig();
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import TheSidebar from '~/components/sellersidebar.vue';

const router = useRouter();
const sidebarRef = ref(null);
const watchId = ref (null);
const openSidebar = () => {
  if (sidebarRef.value) {
    sidebarRef.value.toggleSidebar();
  }
};

onMounted(() => {
  if (!navigator.geolocation) {
    alert("This functionality is not supported by your browser.");
    router.push('/');
    return;
  }

  watchId = navigator.geolocation.watchPosition(
    async (position) => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;
      // alert(`Latitude: ${latitude}, Longitude: ${longitude}`);

      try {
        const res = await fetch(`${config.public.API_URL}/sellerauth/location`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({ latitude, longitude })
        });

        if (res.ok) {
          alert('Location saved successfully!');
          router.push('/sellersignup');
        } else {
          alert("Failed to save location. Please try again.");
          router.push('/location');
        }
      } catch (err) {
        console.error('Error posting location:', err);
        alert("Something went wrong.");
        router.push('/location');
      }
    },
    (error) => {
      console.error('Location error:',error.code, 'message:',error.message);
      alert(`Could not detect your location. ${error.message}`);
      router.push('/location');
    },{
      enableHighAccuracy : true,
      timeout : 120000,
      maximumAge: 0
    }
  );
});

onBeforeUnmount(()=>{
  if(watchId !== null){
    navigator.geolocation.clearWatch(watchId)
  }
})

definePageMeta({
  layout: "sellerlayout"
});
</script> -->

<!-- <template>
  <div class="d-flex vh-100 justify-content-center align-items-center bg-light">
    <div class="text-center border rounded p-5 shadow bg-white">
      <h1 class="mb-3">
        <!-- Your icon here -->
        <!-- Detecting your location... -->
      <!--</h1>
      <p class="text-muted">This will be the default location of your shop</p> <small>turn your device location on if it is off</small>
    </div>
    <TheSidebar ref="sidebarRef" />
  </div>
</template>--> 

<script setup>
import { ref, onMounted } from 'vue';

const config = useRuntimeConfig();
const router = useRouter();

const loading = ref(true);
const errorMessage = ref("");
const latitude = ref(null);
const longitude = ref(null);
const fakeGpsDetected = ref(false);

let lastLat = null;
let lastLng = null;
let lastTime = null;

// --- FAKE GPS DETECTION ---
function detectFakeGPS(position) {
  const { latitude: latNow, longitude: lngNow, accuracy } = position.coords;
  const now = Date.now();

  if (accuracy <= 3) return true; // too precise
  if (lastLat !== null && lastLng !== null) {
    const distance = getDistance(lastLat, lastLng, latNow, lngNow);
    const timeDiff = (now - lastTime) / 1000;
    if (timeDiff > 0 && distance / timeDiff > 40) return true; // unrealistic movement
  }

  lastLat = latNow;
  lastLng = lngNow;
  lastTime = now;

  return false;
}

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 +
            Math.cos(lat1 * Math.PI/180) *
            Math.cos(lat2 * Math.PI/180) *
            Math.sin(dLon/2)**2;
  return R * 1000 * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// --- GET LOCATION ---
function detectLocation() {
  loading.value = true;
  errorMessage.value = "";
  latitude.value = null;
  longitude.value = null;

  if (!navigator.geolocation) {
    errorMessage.value = "Your browser does not support geolocation.";
    loading.value = false;
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      latitude.value = position.coords.latitude;
      longitude.value = position.coords.longitude;
      fakeGpsDetected.value = detectFakeGPS(position);
      loading.value = false;
    },
    (error) => {
      loading.value = false;
      errorMessage.value = error.message;
    },
    { enableHighAccuracy: true, timeout: 180000, maximumAge: 0 }
  );
}

// --- SAVE LOCATION ---
async function saveLocation() {
 try {
        const res = await fetch(`${config.public.API_URL}/sellerauth/location`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({ latitude:latitude.value,longitude:longitude.value })
        });

        if (res.ok) {
          alert('Location saved successfully!');
          router.push('/sellersignup');
        } else {
          alert("Failed to save location. Please try again.");
          router.push('/location');
        }
      } catch (err) {
        console.error('Error posting location:', err);
        alert("Something went wrong.");
        router.push('/location');
      }
}

onMounted(() => detectLocation());
</script>

<template>
  <div class="vh-100 d-flex justify-content-center align-items-center bg-light">
    <div v-if="loading" class="text-center">
      <div class="spinner-border text-primary mb-3"></div>
      <h4>Detecting your location...</h4>
      <p class="text-muted">This will be the default location of your shop</p>
         <small>Turn on GPS if it's off</small>
    </div>

    <div v-else-if="errorMessage" class="text-center">
      <h4 class="text-danger">{{ errorMessage }}</h4>
      <button class="btn btn-primary mt-3" @click="detectLocation">Retry</button>
    </div>

    <div v-else class="p-3 bg-white shadow rounded" style="width: 380px;">
      <h4 class="mb-3">Confirm your shop location</h4>

      <div v-if="fakeGpsDetected" class="alert alert-danger p-2">
        ⚠️ Fake GPS / Mock Location detected!
      </div>

      <p>
        <strong>Latitude:</strong> {{ latitude }}<br>
        <strong>Longitude:</strong> {{ longitude }}
      </p>

      <button class="btn btn-success w-100" @click="saveLocation" :disabled="fakeGpsDetected">
        Save My Location
      </button>
    </div>
  </div>
</template>
