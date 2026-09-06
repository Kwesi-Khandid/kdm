<template>
  <div class="wrapper">
    <h2>
    <svg fill="#000000" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="64px" height="64px" viewBox="0 0 256 240" enable-background="new 0 0 256 240" xml:space="preserve"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M84.635,20.256c18.383,0,33.286,14.903,33.286,33.286s-14.903,33.286-33.286,33.286S51.349,71.925,51.349,53.542 S66.251,20.256,84.635,20.256z M31.002,145.011c0-2.499,1.606-4.194,4.194-4.194s4.194,1.606,4.194,4.194v92.986h91.469v-92.986 c0-2.499,1.606-4.194,4.194-4.194c2.499,0,4.194,1.606,4.194,4.194v92.986h29.092V136.623c0-22.934-18.74-41.585-41.585-41.585 h-8.388l-24.451,38.015l-2.945-28.467l4.016-9.638H76.96l4.016,9.638l-3.123,28.645L53.401,95.038h-9.816 C20.651,95.038,2,113.778,2,136.623v101.375h29.092v-92.986H31.002z M254,45.426V112h-72.13V45.426h8.796V29.778 C190.667,14.5,203.167,2,218.444,2s27.778,12.5,27.778,27.778v15.648L254,45.426z M224,82.278c3.056-1.944,5-5.278,5-9.167 C229,67,224,62,217.889,62c-6.111,0-11.111,5-11.111,11.111c0,3.889,1.944,7.222,5,9.167l-2.222,13.056h16.667L224,82.278z M235.204,29.778c0-9.167-7.5-16.667-16.667-16.667c-9.167,0-16.667,7.5-16.667,16.667v15.648H229h6.204V29.778z"></path> </g></svg>

    </h2>
    <form @submit.prevent="handleSubmit">
      <div class="input-box">
        <label for="access_E">Access E</label>
        <input type="text" v-model="access_E" placeholder="enter your unique access E" required  pattern="([a-zA-Z0-9_&-@/])">
      </div>

      <div class="input-box">
        <label for="access_C">Access C</label>
        <input type="password" v-model="access_C" placeholder="key to access you shop" required pattern="([a-zA-Z0-9_&-@/])">
      </div>

      <div class="input-box button">
        <button type="submit">Login</button>
      </div>
      <!-- <p class="separator"><span>or</span></p> -->
    </form>  
     <!-- <button-a @click="openstore" class="btna">Open A Store</button-a> -->
  </div>
</template>

<script setup>
const config = useRuntimeConfig();
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { adminStore } from '~/sessionstore/admin'

const admin = adminStore();
const router = useRouter();
const access_E = ref('');
const access_C = ref('');

const logIncount = ref(0);

const handleSubmit = async () => {
try{
  const res = await fetch(`${config.public.API_URL}/adminauth`,{
  method : "POST",
  headers: {"Content-Type":"application/json"},
  credentials: "include",
  body: JSON.stringify({
    postE : access_E.value,
    postC : access_C.value
  })
  
});
const result = await res.json()
if(res.ok || result.success){
 access_C.value = "";
 access_E.value = "";
 admin.setAdmin(result.adminLoggedIn)
}else{
 access_C.value = "";
 access_E.value = "";
 window.location.href= result.redirecUrl
}
}catch(error){
  console.error(error);
}
}
</script>

<style scoped>
body {
  background-color: aliceblue;
}

.wrapper {
  max-width: 400px;
  margin: 60px auto;
  background: #fff;
  padding: 30px;
  border-radius: 10px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

h2 {
  text-align: center;
  margin-bottom: 20px;
  color: #333;
}

.input-box {
  margin-bottom: 15px;
}

.input-box label {
  display: block;
  margin-bottom: 5px;
  font-weight: 600;
  color: #555;
}

.input-box input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  font-size: 16px;
}

.policy {
  display: flex;
  align-items: center;
  margin: 15px 0;
}

.policy label {
  margin-left: 8px;
  color: #555;
}

.button button {
  width: 100%;
  padding: 10px;
  background-color: #007bff;
  border: none;
  border-radius: 5px;
  color: white;
  font-size: 16px;
  cursor: pointer;
}

.button button:hover {
  background-color: #780ef1;
}

.text {
  text-align: center;
  margin-top: 20px;
}

.text h3 {
  font-size: 14px;
  color: #333;
}

.text a {
  color: #007bff;
  text-decoration: none;
}

.text a:hover {
  text-decoration: underline;
}

.btna{
   transition: 0.3s ease;
   width: 100%;
   
}



.separator {
    position: relative;
    margin-bottom: 24px;
}

/* Login option separator styling */
.separator span {
    background: #fff;
    z-index: 1;
    padding: 0 10px;
    position: relative;
}

.separator::after {
    content: '';
    position: absolute;
    width: 100%;
    top: 50%;
    left: 0;
    height: 1px;
    background: #C2C2C2;
    display: block;
}

p {
    text-align: center;
    font-weight: 500;
}
</style>
