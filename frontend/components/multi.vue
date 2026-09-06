<template>
  <div v-if="isVisible" class="container d-flex justify-content-center align-items-center vh-100" id="modal-backdrop">
    <div class="card w-100 p-4" style="max-width: 500px;"  id="modal-content">
         <button class="close-btn" @click="isVisible = false"></button>
      <div v-if="stage === 1">
        <h4 class="mb-3 text-center">Sign in with Google</h4>
        <div id="googleBtn" class="d-flex justify-content-center mb-3"></div>
      </div>

      <div v-else-if="stage === 2">
        <h4 class="mb-3 text-center">Grant Location Access</h4>
        <p class="text-muted text-center mb-4">We’d like to access your location to personalize your experience.</p>
        <div class="d-flex justify-content-center">
          <button class="btn btn-primary" @click="getLocation">Allow Location Access</button>
        </div>
      </div>

      <div v-else-if="stage === 3">
        <h4 class="mb-3 text-center">Enter Your Phone Number</h4>
         <div class="input-box">
        <phoneInput ref="phone"></phoneInput>
      </div>
        <button-a class="btn btn-success w-100" @click="submitForm">Submit</button-a>
      </div>

      <div v-else-if="stage === 4">
        <h4 class="text-center">🎉 All Done!</h4>
        <p class="text-center text-muted">Welcome! Everything is set.</p>
      </div>

    </div>
  </div>
</template>

<script setup>
const config = useRuntimeConfig();
import { body, cart } from 'ionicons/icons'
import { ref, onMounted,watch} from 'vue'
import phoneInput from './phoneInput.vue';
import { buyerStore } from '~/sessionstore/buyer';
import { useRouter,useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute()

const stage = ref(1)
const phone= ref(null);
const buyer = buyerStore();
const isVisible = ref(true)

watch(()=> stage.value,(val)=>{
  if(val === 4){
    setTimeout(()=>{
      isVisible.value = false
    }, 1500)
  }
})

const handleCredentialResponse=async(response)=> {
  const idToken = response.credential;
 const res= await fetch(`${config.public.API_URL}/buyerauth/googleSignin`,{
    method :'POST',
    headers: {'Content-Type':'application/json'},
    credentials:'include',
    body: JSON.stringify({token: idToken})
  })
  const data = await res.json();
  if(data.buyer){
    buyer.setBuyer(data.buyer);
    stage.value = 4;
    window.location.reload();
  }else if(data.requiresPhone){
    stage.value= 3;
    alert("phone number is required")
  }else{
    stage.value = 2;
  }
 
  
}

const getLocation = async()=> {
    stage.value = 3
    navigator.geolocation.getCurrentPosition(
    async (position) => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;
        await fetch(`${config.public.API_URL}/buyerauth/location`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({ latitude, longitude })
        });
    },
    (error) => {
      console.error('Location error:', error);
    }
  );
}

const submitForm= async()=> {
   const number = phone.value?.phoneNumber;
  const res = await fetch(`${config.public.API_URL}/buyerauth/phone`,{
    method: 'POST',
    headers:{'Content-Type':'application/json'
    },
    credentials : "include",
    body : JSON.stringify({phone:number})
 })
 const data = await res.json();
 if(data.success){
  buyer.setBuyer(data.buyer);
  stage.value = 4;
 }else{
  alert(data.message)
 }

}

onMounted(() => {
  const script = document.createElement('script')
  script.src = 'https://accounts.google.com/gsi/client'
  script.async = true
  script.defer = true
  document.head.appendChild(script)

  script.onload = () => {
    window.google.accounts.id.initialize({
      client_id: '943057139710-d1cjtgc0d1e8tol0bfdipsgu1a6qgkcp.apps.googleusercontent.com',
      callback: handleCredentialResponse
    })

    window.google.accounts.id.renderButton(
      document.getElementById('googleBtn'),
      {
        theme: 'filled_blue',
        size: 'large',
        shape: 'pill',
        text: 'signin_with'
      }
    )
  }
})
</script>

<style scoped>
#modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}
#modal-content {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  max-width: 400px;
  width: 100%;
  position: relative;
  text-align: center;
}

.close-btn {
  position: absolute;
  top: 10px;
  right: 15px;
  background: transparent;
  border: none;
  font-size: 1.5rem;
}

</style>
