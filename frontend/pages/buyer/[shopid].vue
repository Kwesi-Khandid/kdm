<script setup>
const config = useRuntimeConfig();
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import "../../assets/buyer.css";
import "../../components/chat.vue";
import { cartStore } from '~/sessionstore/cart';
import { useToast } from '~/composables/useToast';
import { car, filter, image } from 'ionicons/icons';
import "../components/multi.vue";
import { buyerStore } from '~/sessionstore/buyer';
import Multi from '~/components/multi.vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { wishStore } from '~/sessionstore/wishlist';

const router = useRouter();

const cart = cartStore();
const {toast} = useToast();

const{wishList,addTowishList,deWish} = wishStore();

const loginBuyer = ref(true);   
// fetching items and shop data fron database 
const route = useRoute();
const shopid = route.params.shopid;

//buyer session data
const buyer = buyerStore();
const buyeremail = buyer.email

// user logout
const logout=()=>{
  if(buyeremail){
    buyer.logout();
  }
  navigateTo("../")
}

const {data:response} = await useAsyncData('items',  async()=>{
  try{
    const res = await fetch(`${config.public.API_URL}/buyer/${shopid}`);
   return await res.json();
   
  }catch(error){
    console.error(error)
  }
})
const items = computed(()=>response.value?.items??[]);
const shopinfo = computed(()=>response.value?.shopinfo??[]);



// // order data
const{data:result} = await useAsyncData('orders', async()=>{
try{
  const res = await fetch(`${config.public.API_URL}/buyer/buyerorders/${buyeremail}`);
  return await res.json();

}catch(error){
  console.error(error)
}
})
const orders = computed(()=>result.value?.orders??[]);


//Removing From Orders
const removeFromOrder= (orderid)=>{
  return $fetch(`${config.public.API_URL}/buyer/buyerorders/${orderid}` ,{
    baseURL : config.public.API_URL,
    method : 'DELETE',
  });
}


// generating image links(google drive)
const convertDriveIdToUrl=(fileId)=> {
  return  `https://drive.google.com/thumbnail?id=${fileId}`;
};

// generating image links(google cloudinary)
const cloudinaryLink = (cldiD)=>{
  return `https://res.cloudinary.com/dysmashob/image/upload/${cldiD}.avif`
}


// handnling search logic
const showSearchInput = ref(false);
const searchtext = ref('');
const filteritems =computed(()=>
    items.value.filter(item=>item.itemname.toLowerCase().includes(searchtext.value.toLowerCase()))
)

// handling cart logic from cartStore
  // True if buyer is logged in

const addToCart = (product) => {
  const category = shopinfo[0]?.category
  cart.addToCart(product,category);
}

const removeFromCart =(productID)=>{
  cart.removeFromCart(productID)
} 

const clearCart=()=>{
  cart.clearCart();
}

const filterCart = computed(()=> cart.cartItems.filter(item=>String(item.shopid)===String(shopid)))
const filteredcartTotal = computed(() => {
  return parseFloat(filterCart.value.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0));
});

const placeOrder = async()=>{
  if(!buyer.buyerloggedIn){    
    loginBuyer.value = false    
    return;          
  }

  try{
  const res= await fetch(`${config.public.API_URL}/buyer/placeorder`,{
    method : "POST",
    headers : {'Content-Type':'application/json'},
    credentials : "include",
    body: JSON.stringify({
      filterCart : filterCart.value,
      buyeremail: buyer.email,
    })
  })
 const result = await res.json();
  
  if (res.ok || result.success) {
   clearCart();
  } else {
    console.error("Order failed:", result.message || "Unknown error");
    alert("Order could not be placed. Please try again.");
  }
}catch(error){
  throw new Error(error)
  }
 
}

// handling mobile tabs
const isOrdersOpen = ref(false);
const isChatOpen = ref(false);
const isAboutOpen = ref(false);
const isCartOpen = ref(false);


const toggleOrders = () => {
  isOrdersOpen.value = !isOrdersOpen.value;
};
const toggleChat = () => {
  isChatOpen.value = !isChatOpen.value;
};
const toggleCart=()=>{
    isCartOpen.value = !isCartOpen.value
}
const toggleAbout=()=>{
  isAboutOpen.value=!isAboutOpen.value
}


const isMounted = ref(false);
onMounted(() => {
  isMounted.value = true;
});



// Define layout for the page
definePageMeta({
    layout: "buyerlayout"
});

</script>

<template>
  <div>
  <div v-if="response">
    <!-- <pre>{{ response }}</pre> -->
    <header class="main-header">
      <div class="header-content">
        <div class="search-profile-group">
        </div>
        <div class="home">
        <NuxtLink @click="logout" ><svg height="32px" width="32px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512" xml:space="preserve" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path style="fill:#A9A8AE;" d="M321.628,446.372c-63.339,0-122.346-31.372-157.846-83.917c-7.196-10.651-4.394-25.117,6.256-32.313 c10.654-7.194,25.117-4.394,32.313,6.256c26.832,39.717,71.421,63.429,119.277,63.429c79.306,0,143.827-64.521,143.827-143.827 c0-79.307-64.521-143.827-143.827-143.827c-47.998,0-92.66,23.819-119.471,63.716c-7.173,10.67-21.63,13.504-32.298,6.335 c-10.667-7.17-13.503-21.63-6.335-32.298c35.475-52.784,94.579-84.298,158.104-84.298C426.598,65.628,512,151.028,512,256 C512,360.971,426.598,446.372,321.628,446.372z"></path> <path style="fill:#64C37D;" d="M349.088,232.727H79.458l30.09-30.089c9.089-9.089,9.089-23.824,0-32.912 c-9.087-9.087-23.824-9.087-32.912,0L6.817,239.543c-0.034,0.034-0.062,0.071-0.096,0.105c-0.498,0.504-0.977,1.029-1.429,1.578 c-0.14,0.169-0.258,0.351-0.391,0.523c-0.334,0.428-0.667,0.858-0.97,1.309c-0.099,0.152-0.185,0.313-0.284,0.467 c-0.31,0.489-0.616,0.979-0.892,1.491c-0.061,0.112-0.106,0.231-0.166,0.344c-0.289,0.562-0.568,1.13-0.81,1.716 c-0.033,0.079-0.057,0.163-0.092,0.244c-0.248,0.621-0.483,1.251-0.678,1.898c-0.026,0.087-0.042,0.175-0.067,0.262 c-0.186,0.638-0.355,1.28-0.487,1.939c-0.039,0.199-0.057,0.402-0.092,0.602c-0.096,0.548-0.192,1.095-0.248,1.655 C0.04,254.445,0,255.221,0,256c0,0.779,0.04,1.555,0.116,2.324c0.057,0.568,0.155,1.122,0.251,1.676 c0.034,0.192,0.048,0.389,0.088,0.58c0.133,0.669,0.306,1.322,0.493,1.969c0.023,0.076,0.036,0.157,0.061,0.233 c0.2,0.656,0.436,1.297,0.69,1.93c0.028,0.068,0.048,0.141,0.076,0.209c0.25,0.6,0.534,1.181,0.83,1.753 c0.051,0.101,0.095,0.206,0.147,0.307c0.285,0.529,0.602,1.038,0.923,1.542c0.088,0.137,0.163,0.281,0.251,0.414 c0.321,0.479,0.673,0.936,1.029,1.389c0.113,0.146,0.214,0.299,0.332,0.442c0.483,0.588,0.995,1.153,1.53,1.691l69.815,69.814 c4.544,4.544,10.501,6.817,16.457,6.817s11.913-2.273,16.455-6.817c9.089-9.089,9.089-23.824,0-32.912l-30.089-30.089h269.63 c12.853,0,23.273-10.42,23.273-23.273S361.941,232.727,349.088,232.727z"></path></g></svg></NuxtLink>
        </div>
        <div class="search-container" @mouseenter="showSearchInput = true" @mouseleave="showSearchInput = false">
          <button class="search-icon-btn">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" class="css-i6dzq1">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>
            <input 
            v-if="showSearchInput" 
            type="text" 
            placeholder="Search products..." 
            class="search-input" 
            v-model="searchtext"
            />
        </div>
      </div>
    </header>
    <main class="main-content-wrapper">
      <aside class="left-aside">
        <div class="wallet">
        <!-- <svg width="28px" height="28px" viewBox="0 0 1024 1024" class="icon" version="1.1" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M512 512m-480 0a480 480 0 1 0 960 0 480 480 0 1 0-960 0Z" fill="#FEE8EB"></path><path d="M640 275.2c19.2 0 38.4 19.2 38.4 44.8v384c0 25.6-19.2 44.8-38.4 44.8H288c-19.2 0-38.4-19.2-38.4-44.8V320c0-25.6 19.2-44.8 38.4-44.8H640" fill="#FF8888"></path><path d="M774.4 384v332.8c0 19.2-19.2 38.4-44.8 38.4H294.4c-25.6 0-44.8-19.2-44.8-38.4V345.6h480c25.6 0 44.8 12.8 44.8 38.4z" fill="#FF6B6A"></path><path d="M684.8 480c-38.4 0-70.4 32-70.4 70.4s32 70.4 70.4 70.4h89.6V480h-89.6z m0 89.6c-12.8 0-25.6-12.8-25.6-25.6s12.8-25.6 25.6-25.6 25.6 12.8 25.6 25.6-12.8 25.6-25.6 25.6z" fill="#FFFFFF"></path></g></svg>    -->
        <svg width="40px" height="40px" viewBox="0 0 1024 1024" class="icon" version="1.1" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M732.1 399.3C534.6 356 696.5 82.1 425.9 104.8s-527.2 645.8-46.8 791.7 728-415 353-497.2z" fill="#d84646"></path><path d="M276.8 449.8c0 37 30 66.9 66.9 66.9h319c9.6 0 17.4 7.8 17.4 17.4v234.7c0 9.6-7.8 17.4-17.4 17.4H389.3c-62.2 0-112.5-50.4-112.5-112.5V442.3" fill="#FFFFFF"></path><path d="M662.8 795.5H389.3c-67.2 0-121.8-54.6-121.8-121.8V442.3c0-5.1 4.1-9.3 9.3-9.3s9.3 4.1 9.3 9.3v7.6c0 31.8 25.9 57.7 57.7 57.7h319c14.7 0 26.6 12 26.6 26.6v234.7c0 14.6-11.9 26.6-26.6 26.6zM286.1 499.6v174.1c0 57 46.3 103.3 103.3 103.3h273.4c4.5 0 8.1-3.6 8.1-8.1V534.2c0-4.5-3.6-8.1-8.1-8.1h-319a76.2 76.2 0 0 1-57.7-26.5z" fill="#151B28"></path><path d="M662.8 795.5H389.3c-67.2 0-121.8-54.6-121.8-121.8V447.1c0-40.6 33.1-73.7 73.7-73.7h319.7c5.1 0 9.3 4.1 9.3 9.3s-4.1 9.3-9.3 9.3H341.2c-30.4 0-55.2 24.8-55.2 55.2v2.7c0 31.8 25.9 57.7 57.7 57.7h319c14.7 0 26.6 12 26.6 26.6v234.7a26.5 26.5 0 0 1-26.5 26.6zM286.1 499.6v174.1c0 57 46.3 103.3 103.3 103.3h273.4c4.5 0 8.1-3.6 8.1-8.1V534.2c0-4.5-3.6-8.1-8.1-8.1h-319a76.2 76.2 0 0 1-57.7-26.5z" fill="#151B28"></path><path d="M589.3 517H384.7V320.3c0-10.2 8.3-18.4 18.4-18.4h167.7c10.2 0 18.4 8.3 18.4 18.4V517z" fill="#2AEFC8"></path><path d="M589.3 525.5H384.7a8.5 8.5 0 0 1-8.5-8.5V320.3c0-14.8 12.1-26.9 26.9-26.9h167.7c14.8 0 26.9 12.1 26.9 26.9V517c0.1 4.7-3.7 8.5-8.4 8.5z m-196.1-17h187.7V320.3c0-5.5-4.5-10-10-10H403.1c-5.5 0-10 4.5-10 10v188.2z" fill="#151B28"></path><path d="M422.2 307.7h44.9V511h-44.9z" fill="#FFFFFF"></path><path d="M467.1 515.7h-44.9a4.8 4.8 0 0 1-4.8-4.8V307.7c0-2.6 2.1-4.8 4.8-4.8h44.9c2.6 0 4.8 2.1 4.8 4.8V511c0 2.6-2.2 4.7-4.8 4.7z m-40.1-9.5h35.4V312.4H427v193.8z m74.6-178h15.5v42.5h-15.5zM501.6 386.1h15.5v104.5h-15.5zM542.2 328.2h15.5v162.4h-15.5z" fill="#151B28"></path><path d="M694.1 588.8H521.5c-25.7 0-48.6 18.8-51 44.3-2.8 29.3 20.2 54 48.9 54h174.7c5.8 0 10.4-4.7 10.4-10.4v-77.5c0-5.7-4.6-10.4-10.4-10.4z" fill="#d84646"></path><path d="M694.1 696.1H519.4c-16.3 0-32-6.9-43-19a58.23 58.23 0 0 1-14.8-44.8c2.8-29.4 29.1-52.4 60-52.4h172.6c10.7 0 19.4 8.7 19.4 19.4v77.5c-0.1 10.6-8.8 19.3-19.5 19.3z m-172.6-98.3c-21.7 0-40.2 15.9-42.1 36.2a39.63 39.63 0 0 0 10.3 31 40.3 40.3 0 0 0 29.8 13.2h174.7c0.8 0 1.5-0.7 1.5-1.5v-77.5c0-0.8-0.7-1.5-1.5-1.5l-172.7 0.1z" fill="#151B28"></path><path d="M523.3 638m-22.8 0a22.8 22.8 0 1 0 45.6 0 22.8 22.8 0 1 0-45.6 0Z" fill="#FFFFFF"></path></g></svg>
      <span id="amount">500</span>
       </div>
       <br>

<!-- cart items -->
      <section v-if="filterCart.length > 0">
      <div class="cart-desktop">
      <svg width="35px" height="35px" viewBox="0 0 14 14" role="img" focusable="false" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g transform="translate(.13043484 .04347832) scale(.28986)"> <g fill="#009688"> <path d="M18 32c-1.1 0-2-.9-2-2V20h-4v10c0 3.3 2.7 6 6 6h19v-4H18z"></path> <path d="M12.8 10l-.4-1.3C11.8 7.1 10.3 6 8.6 6H5v4h3.6l5.5 16.6c.3.8 1 1.4 1.9 1.4h19c.8 0 1.5-.5 1.8-1.2L44.4 10H12.8z"></path> </g> <circle cx="5" cy="8" r="2" fill="#00695c"></circle> <g fill="#37474f"> <circle cx="34" cy="39" r="3"></circle> <circle cx="19" cy="39" r="3"></circle> </g> <g fill="#607d8b"> <circle cx="34" cy="39" r="1"></circle> <circle cx="19" cy="39" r="1"></circle> </g> </g> </g></svg>
      <span v-if="filterCart.length > 0" class="cartbadge-desktop" >{{ filterCart.length }}</span>
      <span v-if="filterCart.length > 0" class="cart-total-desktop">Total:{{filteredcartTotal.toFixed(2)}}</span>
      </div>

      <div class="best-sellers-list" v-if="filterCart.length >0">
        <div v-for="cartitem in filterCart" :key="cartitem.id">
        <hr>
        <div class="product-item">
          <NuxtImg :src="cloudinaryLink(cartitem.image)" alt="Botty Fabric Shirt"></NuxtImg>
          <div class="product-info" >
            <div class="name">{{cartitem.name}}</div>
            <div class="price">{{ cartitem.price.toFixed(2) }} &nbsp;&nbsp;&nbsp;<span> <NuxtLink @click="removeFromCart(cartitem.id)"><i class="bi bi-trash-fill"></i></NuxtLink></span> <span>{{ cartitem.quantity }}</span></div>
          </div>
        </div>
      </div>
      <hr>
        <span><button class="btn btn-success btn-sm" @click="placeOrder"> Order <i class="bi bi-check2-circle"></i> </button></span> 
        &nbsp;<span><button class="btn btn-warning btn-sm" @click="clearCart">Clear <i class="bi bi-cart-x"></i></button></span>
        
      </div>
    </section>
    <br>
    <hr>

       <!-- Order items -->
    <div class="best-sellers-list"  id="orders" v-if="buyeremail">
      <!-- <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512" xml:space="preserve" width="30px" height="30px" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <circle style="fill:#F1543F;" cx="256" cy="256" r="256"></circle> <path style="fill:#D83E20;" d="M507.089,306.078l-138.5-138.5L215.919,318.204l-72.507,78.533l115.231,115.231 C381.709,510.721,483.969,422.65,507.089,306.078z"></path> <polygon style="fill:#E9EFF4;" points="316.276,115.264 143.412,115.264 143.412,396.736 368.588,396.736 368.588,167.577 "></polygon> <polygon style="fill:#CFDBE6;" points="368.588,167.577 316.276,115.264 255.426,115.264 255.426,396.736 368.588,396.736 "></polygon> <polygon style="fill:#B8C9D9;" points="316.276,167.577 368.588,167.577 316.276,115.264 "></polygon> <g> <polygon style="fill:#386895;" points="179.922,206.798 167.619,194.494 173.715,188.4 179.922,194.61 200.373,174.159 206.469,180.255 "></polygon> <polygon style="fill:#386895;" points="179.922,253.793 167.619,241.49 173.715,235.396 179.922,241.604 200.373,221.155 206.469,227.249 "></polygon> <polygon style="fill:#386895;" points="179.922,300.787 167.619,288.485 173.715,282.391 179.922,288.599 200.373,268.15 206.469,274.244 "></polygon> <polygon style="fill:#386895;" points="179.922,347.782 167.619,335.479 173.715,329.385 179.922,335.594 200.373,315.145 206.469,321.239 "></polygon> </g> <g> <rect x="227.556" y="199.111" style="fill:#808183;" width="85.333" height="4.198"></rect> <rect x="227.556" y="245.122" style="fill:#808183;" width="85.333" height="4.198"></rect> <rect x="227.556" y="291.133" style="fill:#808183;" width="85.333" height="4.198"></rect> <rect x="227.556" y="337.127" style="fill:#808183;" width="85.333" height="4.198"></rect> </g> <g> <rect x="255.431" y="199.111" style="fill:#59595B;" width="57.458" height="4.198"></rect> <rect x="255.431" y="245.122" style="fill:#59595B;" width="57.458" height="4.198"></rect> <rect x="255.431" y="291.133" style="fill:#59595B;" width="57.458" height="4.198"></rect> <rect x="255.431" y="337.127" style="fill:#59595B;" width="57.458" height="4.198"></rect> </g> </g></svg> -->
    <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512" xml:space="preserve" width="34px" height="34px" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <circle style="fill:#E1EFFA;" cx="256" cy="256" r="256"></circle> <path style="fill:#BCD4E8;" d="M321.062,134.438l-0.73-0.732c-1.06-0.947-2.452-1.495-3.988-1.495h-69.517l-4.756-4.754 c-0.131-0.156-0.307-0.302-0.453-0.453c-0.253-0.287-0.532-0.55-0.814-0.814c-0.084-0.074-0.148-0.159-0.233-0.236 c-0.056-0.049-0.123-0.084-0.182-0.133c-0.435-0.379-0.891-0.724-1.377-1.039c-0.212-0.148-0.422-0.284-0.64-0.415 c-0.407-0.238-0.837-0.443-1.27-0.637c-0.284-0.131-0.566-0.269-0.863-0.374c-0.445-0.161-0.906-0.282-1.364-0.394 c-0.294-0.074-0.581-0.169-0.883-0.225c-0.773-0.136-1.569-0.218-2.381-0.218c-6.108,0-11.3,4.096-12.913,9.692h-71.823 c-3.4,0-6.216,2.813-6.216,6.216v125.837V383.27c0,1.498,0.548,2.888,1.462,3.948l124.511,124.513 c115.351-4.721,210.98-85.724,237.814-193.93L321.062,134.438z"></path> <path style="fill:#0575A5;" d="M146.888,132.227c-3.42,0-6.218,2.796-6.218,6.218v244.82c0,3.42,2.798,6.218,6.218,6.218h169.464 c3.418,0,6.223-2.798,6.223-6.218v-244.82c0-3.423-2.806-6.218-6.223-6.218H146.888z"></path> <polygon style="fill:#FFFFFF;" points="282.383,371.901 153.101,371.901 153.101,149.801 310.141,149.801 310.141,344.148 "></polygon> <polygon style="fill:#CEE2F2;" points="282.383,371.901 282.383,344.148 310.141,344.148 "></polygon> <path style="fill:#5D6D7E;" d="M245.071,135.99c0-7.437-6.019-13.478-13.45-13.478c-7.429,0-13.455,6.039-13.455,13.478h-17.032 v27.622h60.974V135.99H245.071z M231.624,131.412c2.516,0,4.58,2.051,4.58,4.58c0,2.516-2.061,4.554-4.58,4.554 c-2.534,0-4.58-2.038-4.58-4.554C227.044,133.463,229.087,131.412,231.624,131.412z"></path> <path style="fill:#34495E;" d="M245.071,135.99c0-7.437-6.019-13.478-13.45-13.478c-7.429,0-13.455,6.039-13.455,13.478h-17.032 v13.811h60.974V135.99H245.071z M231.624,131.412c2.516,0,4.58,2.051,4.58,4.58c0,2.516-2.061,4.554-4.58,4.554 c-2.534,0-4.58-2.038-4.58-4.554C227.044,133.463,229.087,131.412,231.624,131.412z"></path> <rect x="201.139" y="146.918" style="fill:#5D6D7E;" width="60.974" height="2.883"></rect> <rect x="201.139" y="149.811" style="fill:#34495E;" width="60.974" height="2.883"></rect> <g> <rect x="212.992" y="193.434" style="fill:#CEE2F2;" width="73.157" height="5.737"></rect> <rect x="212.992" y="223.437" style="fill:#CEE2F2;" width="73.157" height="5.737"></rect> <rect x="212.992" y="253.414" style="fill:#CEE2F2;" width="73.157" height="5.737"></rect> <rect x="212.992" y="283.392" style="fill:#CEE2F2;" width="73.157" height="5.737"></rect> </g> <g> <polygon style="fill:#FF8E31;" points="177.088,188.89 179.343,186.642 187.356,194.655 200.236,181.78 202.499,184.033 187.356,199.171 "></polygon> <polygon style="fill:#FF8E31;" points="177.088,218.883 179.343,216.63 187.356,224.658 200.236,211.776 202.499,214.024 187.356,229.164 "></polygon> <polygon style="fill:#FF8E31;" points="177.088,248.876 179.343,246.625 187.356,254.653 200.236,241.769 202.499,244.024 187.356,259.154 "></polygon> <polygon style="fill:#FF8E31;" points="177.088,278.876 179.343,276.621 187.356,284.646 200.236,271.759 202.499,274.015 187.356,289.149 "></polygon> </g> <polygon style="fill:#FFFFFF;" points="344.827,362.982 358.08,389.484 371.336,362.982 "></polygon> <rect x="344.832" y="226.483" style="fill:#FF9D4D;" width="26.506" height="136.499"></rect> <g> <rect x="344.832" y="226.483" style="fill:#F28124;" width="6.63" height="136.499"></rect> <rect x="364.698" y="226.483" style="fill:#F28124;" width="6.628" height="136.499"></rect> </g> <g> <polygon style="fill:#E1EFFA;" points="344.827,362.982 351.457,362.982 358.08,389.484 "></polygon> <polygon style="fill:#E1EFFA;" points="371.336,362.982 364.708,362.982 358.08,389.484 "></polygon> </g> <polygon style="fill:#5D6D7E;" points="352.891,379.1 358.08,389.484 363.274,379.108 "></polygon> <g> <polygon style="fill:#34495E;" points="352.891,379.1 358.08,389.484 355.484,379.1 "></polygon> <polygon style="fill:#34495E;" points="360.681,379.1 358.08,389.484 363.274,379.108 "></polygon> </g> <rect x="344.832" y="222.054" style="fill:#FFFFFF;" width="26.506" height="4.421"></rect> <g> <rect x="344.832" y="222.054" style="fill:#E1EFFA;" width="6.625" height="4.421"></rect> <rect x="364.698" y="222.054" style="fill:#E1EFFA;" width="6.63" height="4.421"></rect> </g> <path style="fill:#34495E;" d="M358.08,208.809c-7.316,0-13.253,5.937-13.253,13.253h26.506 C371.336,214.748,365.394,208.809,358.08,208.809z"></path> <path style="fill:#5E7E99;" d="M349.978,219.988c-0.325,0-0.648-0.072-0.945-0.228c-1.021-0.525-1.423-1.774-0.901-2.788 c1.928-3.753,5.737-6.088,9.948-6.088c1.144,0,2.074,0.927,2.074,2.076c0,1.144-0.927,2.074-2.074,2.074 c-2.647,0-5.048,1.467-6.257,3.835C351.452,219.579,350.728,219.988,349.978,219.988z"></path> </g></svg>
    <span class="order-badge">Orders</span>
    <details v-if="orders">
    <section v-for="order in orders" :key="order.orderid">
     <div  v-if="order.shopid === shopinfo[0]?.shopid">
        <div>
        <hr>
        <div class="product-item">
          <NuxtImg :src="cloudinaryLink(order.cloudinary)" alt="Botty Fabric Shirt"></NuxtImg>
          <div class="product-info" >
            <div class="name">{{order.itemname}}</div>
            <div class="price">{{ order.itemprice.toFixed(2) }} x <span>{{ order.quantity }}</span>&nbsp;&nbsp; &nbsp;<span> <NuxtLink @click="removeFromOrder(order.orderid)"><i class="bi bi-trash-fill"></i></NuxtLink></span></div>
          </div>
        </div>
      </div>
      <hr>
     </div>
    </section>
    </details>
  </div>
   
      <!-- About shop  -->
    <section>
      <hr>
      <b>About Shop</b>
      <summary v-if="shopinfo[0].aboutshop">
      <small><details>{{ shopinfo[0].aboutshop }}</details></small>
      </summary><p v-else class="aler alert-warning" role="alert">No about info</p>
    </section>

    <section>
      <hr>
     <chat v-if="buyeremail"></chat>
    </section>
</aside>
  

 
<section id="product-section" class="product-main-content" v-if="items">
<div id="product-section" class="product-main-content" > 
     <!-- WISH SECTION -->
  <p class="text-center"  style="margin-bottom: 0%;"><svg width="33px" height="33px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fill-rule="evenodd" clip-rule="evenodd" d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22ZM16 14.0455V11.5488C16 9.40445 16 8.3323 15.4142 7.66615C14.8284 7 13.8856 7 12 7C10.1144 7 9.17157 7 8.58579 7.66615C8 8.3323 8 9.40445 8 11.5488V14.0455C8 15.5937 8 16.3679 8.32627 16.7062C8.48187 16.8675 8.67829 16.9688 8.88752 16.9958C9.32623 17.0522 9.83855 16.5425 10.8632 15.5229C11.3161 15.0722 11.5426 14.8469 11.8046 14.7875C11.9336 14.7583 12.0664 14.7583 12.1954 14.7875C12.4574 14.8469 12.6839 15.0722 13.1368 15.5229C14.1615 16.5425 14.6738 17.0522 15.1125 16.9958C15.3217 16.9688 15.5181 16.8675 15.6737 16.7062C16 16.3679 16 15.5937 16 14.0455Z" fill="#bd0a60"></path> </g></svg>WISHLIST</p>
  <div class="product-grid"> 
         <div v-for="item in wishList" :key="item.id">
        <div v-if="item.shopid === shopinfo[0].shopid">
        <div class="showcase" >
          <div class="showcase-banner">
           <NuxtImg v-if="item.image"  :src="cloudinaryLink(item.cloudinary)" width="300" class="product-img default" loading="lazy" decoding="async"></NuxtImg>
          <NuxtImg v-if="item.image2" :src="cloudinaryLink(item.cloudinary2)" width="300" class="product-img hover" loading="lazy" decoding="async"></NuxtImg>
          <div class="showcase-actions">
          <button class="btn-action" @click="addToCart({ id: item.id, name: item.name, price: item.price ,image:item.image,category: shopinfo[0].category,shopid:shopid})">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
          </button>
          <button class="btn-action" @click="deWish(item.id)">
            <i class="bi bi-bookmark-x"></i>
            </button>
          </div>
          </div>
          <div class="showcase-content">
            <p class="showcase-title">{{ item.name }}</p>
            <div class="price-box">
            <p class="price"><svg width="27px" height="27px" viewBox="0 0 24 24" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>Money</title> <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"> <g id="Money"> <rect id="Rectangle" fill-rule="nonzero" x="0" y="0" width="24" height="24"> </rect> <rect id="Rectangle" stroke="#13a02f" stroke-width="2" stroke-linecap="round" x="4" y="6" width="14" height="10" rx="2"> </rect> <path d="M21,9 L21,17 C21,18.1046 20.1046,19 19,19 L7,19" id="Path" stroke="#13a02f" stroke-width="2" stroke-linecap="round"> </path> <circle id="Oval" stroke="#13a02f" stroke-width="2" stroke-linecap="round" cx="11" cy="11" r="2"> </circle> </g> </g> </g></svg>
            {{ item.price}}.00</p>&nbsp;
              <!-- <del>$75.00</del> -->
            <span class="text-right" v-if="shopinfo[0].category ==='Goods'"> Qty <b>{{ item.quantity }}</b></span>
            </div>
          </div>
          </div>
      </div>
    </div>
  </div>

<!-- MAIN PRODUCTS -->
    <P class="text-center"><svg width="20px" height="20px" viewBox="0 -11 1046 1046" class="icon" version="1.1" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M0 2.708871h448.101143v448.101143H0z" fill="#5D9CEC"></path><path d="M605.860608 0h439.65791v439.65791H605.860608z" fill="#ED5564"></path><path d="M1.442386 575.88713h448.101143v448.101143H1.442386zM607.291267 573.17826h439.65791V1012.83617H607.291267z" fill="#5D9CEC"></path></g></svg> ALL PRODUCTS</P>   
    <div class="product-grid"> 
          <div class="showcase" v-for="item in filteritems" :key="item.itemid">
              <div class="showcase-banner">
                <NuxtImg v-if="item.itemimage"  :src="cloudinaryLink(item.cloudinary)" width="300" class="product-img default" loading="lazy" decoding="async"></NuxtImg>
                <NuxtImg v-if="item.itemimage" :src="cloudinaryLink(item.cloudinary2)" width="300" class="product-img hover" loading="lazy" decoding="async"></NuxtImg>
              <div class="showcase-actions">
              <button class="btn-action" @click="addToCart({ id: item.itemid, name: item.itemname, price: item.itemprice ,image:item.cloudinary,category: shopinfo[0].category,shopid:shopinfo[0].shopid})">
                  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
              </button>
              <button class="btn-action" @click="addTowishList({ id: item.itemid, name: item.itemname, price: item.itemprice,quantity:item.quantity,image:item.cloudinary2,image2:item.cloudinary2,category: shopinfo[0].category,shopid:shopinfo[0].shopid})" v-if="buyeremail">
                <i class="bi bi-bookmark-heart"></i>
              </button>
              
              <!-- COMMENT BUTTON -->
              <!-- <button class="btn-action">
              <svg width="20px" height="20px" viewBox="0 0 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns" fill="#706b6b" stroke="#706b6b"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>comment-3</title> <desc>Created with Sketch Beta.</desc> <defs> </defs> <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage"> <g id="Icon-Set" sketch:type="MSLayerGroup" transform="translate(-204.000000, -255.000000)" fill="#494646"> <path d="M228,267 C226.896,267 226,267.896 226,269 C226,270.104 226.896,271 228,271 C229.104,271 230,270.104 230,269 C230,267.896 229.104,267 228,267 L228,267 Z M220,281 C218.832,281 217.704,280.864 216.62,280.633 L211.912,283.463 L211.975,278.824 C208.366,276.654 206,273.066 206,269 C206,262.373 212.268,257 220,257 C227.732,257 234,262.373 234,269 C234,275.628 227.732,281 220,281 L220,281 Z M220,255 C211.164,255 204,261.269 204,269 C204,273.419 206.345,277.354 210,279.919 L210,287 L217.009,282.747 C217.979,282.907 218.977,283 220,283 C228.836,283 236,276.732 236,269 C236,261.269 228.836,255 220,255 L220,255 Z M212,267 C210.896,267 210,267.896 210,269 C210,270.104 210.896,271 212,271 C213.104,271 214,270.104 214,269 C214,267.896 213.104,267 212,267 L212,267 Z M220,267 C218.896,267 218,267.896 218,269 C218,270.104 218.896,271 220,271 C221.104,271 222,270.104 222,269 C222,267.896 221.104,267 220,267 L220,267 Z" id="comment-3" sketch:type="MSShapeGroup"> </path> </g> </g> </g></svg>
              </button> -->

              </div>
              </div>
              <div class="showcase-content">
                <p class="showcase-title">{{ item.itemname }}</p>
                <div class="price-box">
                <p class="price"><svg width="27px" height="27px" viewBox="0 0 24 24" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>Money</title> <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"> <g id="Money"> <rect id="Rectangle" fill-rule="nonzero" x="0" y="0" width="24" height="24"> </rect> <rect id="Rectangle" stroke="#13a02f" stroke-width="2" stroke-linecap="round" x="4" y="6" width="14" height="10" rx="2"> </rect> <path d="M21,9 L21,17 C21,18.1046 20.1046,19 19,19 L7,19" id="Path" stroke="#13a02f" stroke-width="2" stroke-linecap="round"> </path> <circle id="Oval" stroke="#13a02f" stroke-width="2" stroke-linecap="round" cx="11" cy="11" r="2"> </circle> </g> </g> </g></svg>
                {{ item.itemprice}}.00</p>&nbsp;
                  <!-- <del>$75.00</del> -->
                <span class="text-right" v-if="shopinfo[0].category ==='Goods'"> Qty <b>{{ item.quantity }}</b></span>
                </div>
                <div class="showcase-description">
                  <details>
                  <small id="details">{{ item.descriptions }}</small>
                </details>
                </div>
              </div>
          </div>
        </div>

  </div>
 </section>
</main>

<Transition name="fade">
  <div v-if="toast.show" :class="['notification-toast', toast.type]">
    {{ toast.message }}
  </div>
</Transition>

<!-- checking if buyer is loggedIn -->
<Multi v-if="!loginBuyer" @close="closeModal" />

<!-- Slide-in Orders -->
<div v-if="isOrdersOpen" class="mobile-overlay">
  <div class="mobile-panel">
   <h3><svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512" xml:space="preserve" width="34px" height="34px" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <circle style="fill:#E1EFFA;" cx="256" cy="256" r="256"></circle> <path style="fill:#BCD4E8;" d="M321.062,134.438l-0.73-0.732c-1.06-0.947-2.452-1.495-3.988-1.495h-69.517l-4.756-4.754 c-0.131-0.156-0.307-0.302-0.453-0.453c-0.253-0.287-0.532-0.55-0.814-0.814c-0.084-0.074-0.148-0.159-0.233-0.236 c-0.056-0.049-0.123-0.084-0.182-0.133c-0.435-0.379-0.891-0.724-1.377-1.039c-0.212-0.148-0.422-0.284-0.64-0.415 c-0.407-0.238-0.837-0.443-1.27-0.637c-0.284-0.131-0.566-0.269-0.863-0.374c-0.445-0.161-0.906-0.282-1.364-0.394 c-0.294-0.074-0.581-0.169-0.883-0.225c-0.773-0.136-1.569-0.218-2.381-0.218c-6.108,0-11.3,4.096-12.913,9.692h-71.823 c-3.4,0-6.216,2.813-6.216,6.216v125.837V383.27c0,1.498,0.548,2.888,1.462,3.948l124.511,124.513 c115.351-4.721,210.98-85.724,237.814-193.93L321.062,134.438z"></path> <path style="fill:#0575A5;" d="M146.888,132.227c-3.42,0-6.218,2.796-6.218,6.218v244.82c0,3.42,2.798,6.218,6.218,6.218h169.464 c3.418,0,6.223-2.798,6.223-6.218v-244.82c0-3.423-2.806-6.218-6.223-6.218H146.888z"></path> <polygon style="fill:#FFFFFF;" points="282.383,371.901 153.101,371.901 153.101,149.801 310.141,149.801 310.141,344.148 "></polygon> <polygon style="fill:#CEE2F2;" points="282.383,371.901 282.383,344.148 310.141,344.148 "></polygon> <path style="fill:#5D6D7E;" d="M245.071,135.99c0-7.437-6.019-13.478-13.45-13.478c-7.429,0-13.455,6.039-13.455,13.478h-17.032 v27.622h60.974V135.99H245.071z M231.624,131.412c2.516,0,4.58,2.051,4.58,4.58c0,2.516-2.061,4.554-4.58,4.554 c-2.534,0-4.58-2.038-4.58-4.554C227.044,133.463,229.087,131.412,231.624,131.412z"></path> <path style="fill:#34495E;" d="M245.071,135.99c0-7.437-6.019-13.478-13.45-13.478c-7.429,0-13.455,6.039-13.455,13.478h-17.032 v13.811h60.974V135.99H245.071z M231.624,131.412c2.516,0,4.58,2.051,4.58,4.58c0,2.516-2.061,4.554-4.58,4.554 c-2.534,0-4.58-2.038-4.58-4.554C227.044,133.463,229.087,131.412,231.624,131.412z"></path> <rect x="201.139" y="146.918" style="fill:#5D6D7E;" width="60.974" height="2.883"></rect> <rect x="201.139" y="149.811" style="fill:#34495E;" width="60.974" height="2.883"></rect> <g> <rect x="212.992" y="193.434" style="fill:#CEE2F2;" width="73.157" height="5.737"></rect> <rect x="212.992" y="223.437" style="fill:#CEE2F2;" width="73.157" height="5.737"></rect> <rect x="212.992" y="253.414" style="fill:#CEE2F2;" width="73.157" height="5.737"></rect> <rect x="212.992" y="283.392" style="fill:#CEE2F2;" width="73.157" height="5.737"></rect> </g> <g> <polygon style="fill:#FF8E31;" points="177.088,188.89 179.343,186.642 187.356,194.655 200.236,181.78 202.499,184.033 187.356,199.171 "></polygon> <polygon style="fill:#FF8E31;" points="177.088,218.883 179.343,216.63 187.356,224.658 200.236,211.776 202.499,214.024 187.356,229.164 "></polygon> <polygon style="fill:#FF8E31;" points="177.088,248.876 179.343,246.625 187.356,254.653 200.236,241.769 202.499,244.024 187.356,259.154 "></polygon> <polygon style="fill:#FF8E31;" points="177.088,278.876 179.343,276.621 187.356,284.646 200.236,271.759 202.499,274.015 187.356,289.149 "></polygon> </g> <polygon style="fill:#FFFFFF;" points="344.827,362.982 358.08,389.484 371.336,362.982 "></polygon> <rect x="344.832" y="226.483" style="fill:#FF9D4D;" width="26.506" height="136.499"></rect> <g> <rect x="344.832" y="226.483" style="fill:#F28124;" width="6.63" height="136.499"></rect> <rect x="364.698" y="226.483" style="fill:#F28124;" width="6.628" height="136.499"></rect> </g> <g> <polygon style="fill:#E1EFFA;" points="344.827,362.982 351.457,362.982 358.08,389.484 "></polygon> <polygon style="fill:#E1EFFA;" points="371.336,362.982 364.708,362.982 358.08,389.484 "></polygon> </g> <polygon style="fill:#5D6D7E;" points="352.891,379.1 358.08,389.484 363.274,379.108 "></polygon> <g> <polygon style="fill:#34495E;" points="352.891,379.1 358.08,389.484 355.484,379.1 "></polygon> <polygon style="fill:#34495E;" points="360.681,379.1 358.08,389.484 363.274,379.108 "></polygon> </g> <rect x="344.832" y="222.054" style="fill:#FFFFFF;" width="26.506" height="4.421"></rect> <g> <rect x="344.832" y="222.054" style="fill:#E1EFFA;" width="6.625" height="4.421"></rect> <rect x="364.698" y="222.054" style="fill:#E1EFFA;" width="6.63" height="4.421"></rect> </g> <path style="fill:#34495E;" d="M358.08,208.809c-7.316,0-13.253,5.937-13.253,13.253h26.506 C371.336,214.748,365.394,208.809,358.08,208.809z"></path> <path style="fill:#5E7E99;" d="M349.978,219.988c-0.325,0-0.648-0.072-0.945-0.228c-1.021-0.525-1.423-1.774-0.901-2.788 c1.928-3.753,5.737-6.088,9.948-6.088c1.144,0,2.074,0.927,2.074,2.076c0,1.144-0.927,2.074-2.074,2.074 c-2.647,0-5.048,1.467-6.257,3.835C351.452,219.579,350.728,219.988,349.978,219.988z"></path> </g></svg>
      <span class="order-badge">Orders</span>
      </h3>
    <div class="best-sellers-list" v-if="orders">
    <section v-for="order in orders" :key="order.orderid" >
     <div  v-if="order.shopid === shopinfo[0]?.shopid">
        <div>
        <hr>
        <div class="product-item">
          <NuxtImg :src="cloudinaryLink(order.cloudinary)" alt="Botty Fabric Shirt"></NuxtImg>
          <div class="product-info" >
            <div class="name">{{order.itemname}}</div>
             <div class="price">{{ order.itemprice.toFixed(2) }} x <span>{{ order.quantity }}</span>&nbsp;&nbsp; &nbsp;<span> <NuxtLink @click="removeFromOrder(order.orderid)"><i class="bi bi-trash-fill"></i></NuxtLink></span></div>
          </div>
        </div>
      </div>
      <hr>
     </div>
    </section>
  </div>
  </div>
</div>

<!-- Slide-in Categories -->
<div v-if="isChatOpen" class="mobile-overlay">
  <div class="mobile-panel">
   <chat></chat>
  </div>
</div>
<!-- cart -->
<div v-if="isCartOpen" class="mobile-overlay">
<div class="mobile-panel">
<section  class="mobile-cart" v-if="filterCart.length > 0">
  <h3>
  <span class="cart-total">Total:GHS{{filteredcartTotal.toFixed(2)}}</span>
  </h3>
  <div class="best-sellers-list" v-if="filterCart.length !==0">
    <div v-for="cartitem in filterCart" :key="cartitem.id">
      <hr>
    <div class="product-item">
      <NuxtImg :src="cloudinaryLink(cartitem.image)" alt="Botty Fabric Shirt"></NuxtImg>
      <div class="product-info" >
        <div class="name">{{cartitem.name}}</div>
        <div class="price">{{ cartitem.price.toFixed(2) }} &nbsp;&nbsp;&nbsp;<span> <NuxtLink @click="removeFromCart(cartitem.id)"><i class="bi bi-trash-fill"></i></NuxtLink></span> <span>{{ cartitem.quantity }}</span></div>
      </div>
    </div>
  </div>
  <hr>
  <span><button class="btn btn-success btn-sm" @click="placeOrder"> Order <i class="bi bi-check2-circle"></i> </button></span> 
  &nbsp;<span><button class="btn btn-warning btn-sm" @click="clearCart">Clear <i class="bi bi-cart-x"></i></button></span>
  </div>
  <p v-else class="empty-cart-message"> Cart empty</p>
</section>
</div>
</div>

<!--about info-->
<div v-if="isAboutOpen" class="mobile-overlay">
    <div class="mobile-panel">
       <div class="container" v-if="shopinfo[0].aboutshop">
        {{ shopinfo[0].aboutshop }}
       </div><p v-else class="aler alert-warning" role="alert">No about info</p>
    </div>
</div>

    <nav class="bottom-nav">
      <button class="nav-item" @click="toggleOrders" v-if="buyeremail">
        <i class="bi bi-clipboard2-check-fill"></i>
        <!-- <span>Menu</span> -->
      </button>
      <button class="nav-item" @click="toggleCart">
        <i class="bi bi-cart-fill"></i>
        <span class="badge" v-if="filterCart.length > 0">{{ filterCart.length }}</span>
        <!-- <span>Cart</span> -->
      </button>
      <button class="nav-item" @click="toggleChat" v-if="buyeremail">
        <i class="bi bi-chat-square-fill"></i>
        <!-- <span>Report Shop</span> -->
      </button>
      <button class="nav-item" @click="toggleAbout">
        <i class="bi bi-patch-question-fill"></i>
        <!-- <span>About</span> -->
      </button>
    </nav>
  </div><p v-if="!response" class="alert alert-warning" role="alert">Shop is not having nothing available now</p>
  </div>





</template>


<style scoped>
.container{
  max-width: 1400px;
  margin: 0 auto;
  padding: 10px;
}


</style>
