<template>
  <div class="wrapper">
    <h2>Business Signup</h2>
    <form @submit.prevent="handleSubmit">
      <div class="input-box">
        <label for="shopname">Business Name</label>
        <input
          type='text'
          v-model="shopname"
          id="shopname"
          pattern="^[a-zA-Z0-9_-]{1,30}$"
          title="shopname can contain letters, numbers and these characters _&-/@ only"
          required
        />
      </div>

      <div class="input-box">
        <phoneInput ref="phone"></phoneInput>
      </div>

    <div class="input-box">
  <label for="category">Business Category</label>
  <select
    v-model="category"
    id="category"
    required
    class="form-control"
    style="width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 6px; background-color: white; font-size: 16px;">
    <option disabled value="">Select your business category</option>
    <option v-for="cat in categories" :key="cat" :value="cat">
      {{ cat }}
    </option>
  </select>
  </div>


  <div class="input-box">
  <label for="paymentoption">Delivery & Payment</label>
  <select
    v-model="paymentoption"
    id="paymentoption"
    required
    class="form-control"
   style="width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 6px; background-color: white; font-size: 16px;">
    <option disabled value="">Select payment option
    </option>
    <option v-for="mode in paymentoptions" :key="mode" :value="mode">
      {{ mode }}
    </option>
  </select>
  </div>

  <div class="input-box">
    <label for="accesskey">Access key</label>
    <input type="password" required v-model="accesskey" placeholder="this key gives access to your shop" minlength="6"
     pattern="^.{1,15}$"  title="key should be between 6 to 15 characters">
    </div>

      <div class="input-box button">
        <button type="submit">Create Shop</button>
      </div>

      <div class="text">
        <h3>Already have an account? <router-link to="/storelogin">Login now</router-link></h3>
      </div>
    </form>
  </div>
</template>

<script setup>
const config = useRuntimeConfig();
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import phoneInput from './phoneInput.vue';

const router = useRouter();
const shopname= ref ('');
const phone= ref (null);
const category= ref('');
const paymentoption=ref('');
const accesskey= ref('');

const paymentoptions = [
  'Pay on delivery',
  'Pay after delivery',
  'Pay before delivery',
  'Part payment before delivery'
];

const categories = [
  'Goods',
  'Services',
  'Others'
];

const handleSubmit = async () => {
  const number = phone.value?.phoneNumber;

try{
const res = await fetch(`${config.public.API_URL}/sellerauth/sellersignup`,{
  method : 'POST',
  headers: {"Content-Type": 'application/json'},
  credentials:'include',
  body : JSON.stringify({
    shopname:shopname.value,
    phone:number,
    category:category.value,
    paymentoption:paymentoption.value,
    accesskey:accesskey.value
  })
});
const result = await res.json();

if(result.ok||result.success){
  alert(result.message);
  window.location.href="../storelogin"
  return;
}

alert(result.message||'check your details');
router.push('/sellersignup');

}catch(error){
  console.error(error);
 alert("something went wrong");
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
  background-color: #0056b3;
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
</style>
