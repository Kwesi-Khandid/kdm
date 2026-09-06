<script setup>
const config = useRuntimeConfig();
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
const router = useRouter();

const{data:response} = await useAsyncData('shops',async()=>{
try{
 const res= await fetch(`${config.public.API_URL}/shops/`);
 const result = await res.json();
 return result;
}catch(err){
  console.error(err);
  return {};
}
});

const showReview = ref(false);
const selectedShop = ref(null);

const shops = computed(()=>response.value?.shops ??[]);
// Ensure reviews defaults to an empty array
const reviews = computed(()=>response.value?.reviews ??[]); 

const showSearchInput = ref(false);
const searchtext = ref('');

const filtershops =computed(()=>
    shops.value.filter(shop=>shop.shopname.toLowerCase().includes(searchtext.value.toLowerCase()))
)  

// This computed property is only for the modal, so it's fine.
const filterReviews = computed(()=>{
  if(!selectedShop.value){
    return [];}
  return reviews.value.filter(review=> String(review.shopid)===String(selectedShop.value.shopid));  
})

// Correct way to count reviews for a specific shop
const ReviewCount= (shopId) => {
  return reviews.value.filter(review => String(review.shopid) === String(shopId)).length;
};
// formatting count to M and K
const formatCount = (count) => {
  if (count >= 1000000) {
    return (count / 1000000).toFixed(1) + 'M';
  }
  if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'K';
  }
  return count;
};
const entershop=(shop)=>{
 router.push({name:"buyer-shopid",params: {shopid:shop.shopid}});
}

const openReviewModal = (shop) => {
  selectedShop.value = shop;
  showReview.value = true;
};

const formatDate=(period)=>{
  const date = new Date(period);
  return date.toLocaleString()
}


</script>

<template>
    <div>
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
              placeholder="Search stores..." 
              class="search-input" 
              v-model="searchtext"
            />
        </div>
    
        <div class="store-grid">
            <div v-for="shop in filtershops" :key="shop.shopid" class="store-card">
                <div class="like-badge">
                  <button id="reviewbtn" @click="openReviewModal(shop)">
                    <span class="heart"><svg height="24px" width="24px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 511.985 511.985" xml:space="preserve" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path style="fill:#000000;" d="M490.111,0H276.773c-5.891,0-10.672,4.765-10.672,10.655v192.011c0,5.89,4.781,10.655,10.672,10.655 h31.999v42.671l85.341-42.671h95.998c5.891,0,10.656-4.766,10.656-10.655V10.655C500.767,4.764,496.002,0,490.111,0z"></path> <path style="fill:#000000;" d="M268.601,434.424H51.389c0,0-56.623-263.741,108.606-263.741 C325.209,170.682,268.601,434.424,268.601,434.424z"></path> <path style="fill:#c617de;" d="M281.898,428.221l-1.203-0.344c-17.641-4.733-23.609-9.296-31.468-12.28 c-27.859-10.608-35.108-18.265-36.968-21.874c-0.062-0.141-0.109-0.281-0.172-0.406l-0.234-32.359l-51.858-0.749l-51.858,0.749 l-0.234,32.359c-0.062,0.125-0.109,0.266-0.172,0.406c-1.859,3.609-9.109,11.266-36.968,21.874 c-7.859,2.984-13.828,7.547-31.468,12.28l-1.219,0.344c-16.062,5.312-26.858,20.203-26.858,37.016v46.748h148.777h148.777v-46.748 C308.772,448.424,297.961,433.533,281.898,428.221z"></path> <path style="fill:#EAC6BB;" d="M251.681,298.021c0,59.577-56.795,114.403-91.685,114.403c-34.905,0-91.701-54.826-91.701-114.403 c0-59.576,41.062-98.887,91.701-98.887S251.681,238.445,251.681,298.021z"></path> <polygon style="fill:#000000;" points="176.761,237.884 94.216,292.71 63.967,299.959 71.107,261.148 91.388,207.524 148.277,187.088 214.947,191.525 242.946,239.523 250.962,274.944 "></polygon> <path style="fill:#000000;" d="M277.211,314.381c-3.047-48.123-16.047-98.372-52.702-124.809l-41.733,34.812l-12.031,17.624 l106.31,72.592L277.211,314.381z"></path> <polygon style="fill:#000000;" points="412.16,120.683 415.441,117.48 440.893,92.684 405.722,87.575 401.191,86.903 399.16,82.794 383.442,50.935 367.709,82.794 365.693,86.903 361.146,87.575 325.99,92.684 351.428,117.48 354.709,120.683 353.943,125.199 347.928,160.214 379.38,143.682 383.442,141.542 387.489,143.682 418.941,160.214 412.941,125.199 "></polygon> <path style="fill:#000000;" d="M42.561,318.178c41.468-7.562,87.294-30.062,136.23-66.92c29.171-21.983,50.499-42.437,58.592-50.498 c-17.718-18.422-42.639-30.077-77.388-30.077C70.842,170.682,46.28,247.461,42.561,318.178z"></path> </g></svg></span> 
                    <span class="count">{{ formatCount(ReviewCount(shop.shopid)) }}</span>
                  </button>
                  </div>
                <div class="store-icon">
                 <svg width="64px" height="64px" viewBox="0 0 1024 1024" class="icon" version="1.1" xmlns="http://www.w3.org/2000/svg" fill="#000000">
<g id="SVGRepo_bgCarrier" stroke-width="0"></g>
<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
<g id="SVGRepo_iconCarrier">
    <path d="M130.6 320.6h764.7V906H130.6z" fill="#FAFCFB"></path>
    <path d="M895.4 919.2H130.6c-7.3 0-13.2-5.9-13.2-13.2V320.6c0-7.3 5.9-13.2 13.2-13.2h764.7c7.3 0 13.2 5.9 13.2 13.2V906c0.1 7.3-5.8 13.2-13.1 13.2z m-751.5-26.4h738.3V333.9H143.9v558.9z" fill="#0F0F0F"></path>
    <path d="M936.8 969.1h-851c-17.1 0-31-14-31-31V937c0-17.1 14-31 31-31h851c17.1 0 31 14 31 31v1.1c0 17-13.9 31-31 31z" fill="#845A3D"></path>
    <path d="M936.3 982.3h-850c-24.7 0-44.8-20.1-44.8-44.8 0-24.7 20.1-44.8 44.8-44.8h849.9c24.7 0 44.8 20.1 44.8 44.8 0 24.7-20 44.8-44.7 44.8z m-850-63.1c-10.1 0-18.3 8.2-18.3 18.3 0 10.1 8.2 18.3 18.3 18.3h849.9c10.1 0 18.3-8.2 18.3-18.3 0-10.1-8.2-18.3-18.3-18.3H86.3z" fill="#141414"></path>
    <path d="M950.2 245.5H75.8l72.1-153.2h730.2z" fill="#9DC6AF"></path>
    <path d="M950.2 258.7H75.8c-4.5 0-8.7-2.3-11.2-6.1-2.4-3.8-2.7-8.6-0.8-12.7L136 86.6c2.2-4.6 6.8-7.6 12-7.6h730.2c5.1 0 9.8 3 12 7.6l72.1 153.2c1.9 4.1 1.6 8.9-0.8 12.7-2.6 3.9-6.8 6.2-11.3 6.2zM96.6 232.3h832.7l-59.7-126.8H156.3L96.6 232.3z" fill="#191919"></path>
    <path d="M264 110.3l-58.6 135.2" fill="#9DC6AF"></path>
    <path d="M205.4 258.7c-1.8 0-3.5-0.4-5.3-1.1-6.7-2.9-9.8-10.7-6.9-17.4L251.8 105c2.9-6.7 10.7-9.8 17.4-6.9 6.7 2.9 9.8 10.7 6.9 17.4l-58.6 135.2c-2.1 5.1-7 8-12.1 8z" fill="#191919"></path>
    <path d="M762 110.3l58.6 135.2" fill="#9DC6AF"></path>
    <path d="M820.6 258.7c-5.1 0-10-3-12.1-8l-58.6-135.2c-2.9-6.7 0.2-14.5 6.9-17.4 6.7-2.9 14.5 0.2 17.4 6.9l58.6 135.2c2.9 6.7-0.2 14.5-6.9 17.4-1.7 0.8-3.5 1.1-5.3 1.1z" fill="#191919"></path>
    <path d="M387.4 110.3l-27.1 135.2" fill="#9DC6AF"></path>
    <path d="M360.3 258.7c-0.9 0-1.7-0.1-2.6-0.3-7.2-1.4-11.8-8.4-10.4-15.6l27-135.2c1.4-7.2 8.4-11.8 15.6-10.4 7.2 1.4 11.8 8.4 10.4 15.6l-27 135.2c-1.3 6.4-6.8 10.7-13 10.7z" fill="#191919"></path>
    <path d="M638.6 110.3l27.1 135.2" fill="#9DC6AF"></path>
    <path d="M665.7 258.7c-6.2 0-11.7-4.3-13-10.6l-27-135.2c-1.4-7.2 3.2-14.1 10.4-15.6 7.2-1.4 14.1 3.2 15.6 10.4l27 135.2c1.4 7.2-3.2 14.1-10.4 15.6-0.9 0.1-1.8 0.2-2.6 0.2z" fill="#191919"></path>
    <path d="M513 110.3v135.2" fill="#9DC6AF"></path>
    <path d="M513 258.7c-7.3 0-13.2-5.9-13.2-13.2V110.3c0-7.3 5.9-13.2 13.2-13.2s13.2 5.9 13.2 13.2v135.2c0 7.3-5.9 13.2-13.2 13.2z" fill="#191919"></path>
    <path d="M918.6 245.5c44.8 0 81.1 36.3 81.1 81.1s-36.3 81.1-81.1 81.1-81.1-36.3-81.1-81.1c0 44.8-36.3 81.1-81.1 81.1s-81.1-36.3-81.1-81.1c0 44.8-36.3 81.1-81.1 81.1S513 371.4 513 326.6c0 44.8-36.3 81.1-81.1 81.1s-81.1-36.3-81.1-81.1c0 44.8-36.3 81.1-81.1 81.1s-81.1-36.3-81.1-81.1c0 44.8-36.3 81.1-81.1 81.1s-81.1-36.3-81.1-81.1 36.3-81.1 81.1-81.1h809" fill="#9DC6AF"></path>
    <path d="M918.6 421c-34.5 0-64.7-18.6-81.1-46.2-16.5 27.6-46.7 46.2-81.1 46.2-34.5 0-64.7-18.6-81.1-46.2-16.5 27.7-46.7 46.2-81.1 46.2s-64.7-18.6-81.1-46.2C496.6 402.5 466.4 421 432 421c-34.5 0-64.7-18.6-81.1-46.2-16.5 27.7-46.7 46.2-81.1 46.2s-64.7-18.6-81.1-46.2C172 402.4 141.8 421 107.3 421c-52 0-94.4-42.3-94.4-94.4 0-52 42.3-94.4 94.4-94.4h811.2c52 0 94.4 42.3 94.4 94.4 0.1 52.1-42.2 94.4-94.3 94.4z m-67.9-94.4c0 37.4 30.5 67.9 67.9 67.9s67.9-30.5 67.9-67.9c0-37.4-30.5-67.9-67.9-67.9H107.4c-37.4 0-67.9 30.5-67.9 67.9 0 37.4 30.5 67.9 67.9 67.9 37.4 0 67.9-30.5 67.9-67.9 0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2 0 37.4 30.5 67.9 67.9 67.9 37.4 0 67.9-30.5 67.9-67.9 0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2 0 37.4 30.5 67.9 67.9 67.9 37.4 0 67.9-30.5 67.9-67.9 0-7.3 5.9-13.2 13.2-13.2s13.2 5.9 13.2 13.2c0 37.4 30.5 67.9 67.9 67.9s67.9-30.5 67.9-67.9c0-7.3 5.9-13.2 13.2-13.2s13.2 5.9 13.2 13.2c0 37.4 30.5 67.9 67.9 67.9 37.4 0 67.9-30.5 67.9-67.9 0-7.3 5.9-13.2 13.2-13.2s13.4 5.9 13.4 13.2z" fill="#191919"></path>
    <path d="M398.7 906H228.3c-11.2 0-20.3-9.1-20.3-20.3V571.6c0-11.2 9.1-20.3 20.3-20.3h170.4c11.2 0 20.3 9.1 20.3 20.3v314.1c-0.1 11.2-9.2 20.3-20.3 20.3z" fill="#D39E33"></path>
    <path d="M398.3 919.2H228.6c-18.7 0-33.8-15.2-33.8-33.8V572c0-18.7 15.2-33.8 33.8-33.8h169.7c18.7 0 33.8 15.2 33.8 33.8v313.4c0 18.6-15.1 33.8-33.8 33.8zM228.6 564.6c-4.1 0-7.4 3.3-7.4 7.4v313.4c0 4.1 3.3 7.4 7.4 7.4h169.7c4.1 0 7.4-3.3 7.4-7.4V572c0-4.1-3.3-7.4-7.4-7.4H228.6z" fill="#111111"></path>
    <path d="M245 733.4m-14.6 0a14.6 14.6 0 1 0 29.2 0 14.6 14.6 0 1 0-29.2 0Z" fill="#0C0C0C"></path>
    <path d="M788.7 700.7H579.1c-5.9 0-10.7-4.8-10.7-10.7v-99.3c0-5.9 4.8-10.7 10.7-10.7h209.7c5.9 0 10.7 4.8 10.7 10.7V690c-0.1 6-4.9 10.7-10.8 10.7z" fill="#FAFCFB"></path>
    <path d="M788.6 714H579.2c-13.3 0-24.1-10.8-24.1-24.1v-99c0-13.3 10.8-24.1 24.1-24.1h209.3c13.3 0 24.1 10.8 24.1 24.1v99c0 13.3-10.8 24.1-24 24.1z m-207-26.5h204.5v-94.2H581.6v94.2z" fill="#0F0F0F"></path>
    <path d="M793.6 750.3H574.2c-13.5 0-24.4-10.9-24.4-24.4v-0.8c0-13.5 10.9-24.4 24.4-24.4h219.4c13.5 0 24.4 10.9 24.4 24.4v0.8c0 13.5-10.9 24.4-24.4 24.4z" fill="#FAFCFB"></path>
    <path d="M793.2 763.5H574.6c-21 0-38-17.1-38-38 0-21 17.1-38 38-38h218.6c21 0 38 17.1 38 38 0 21-17 38-38 38zM574.6 714c-6.4 0-11.6 5.2-11.6 11.6 0 6.4 5.2 11.6 11.6 11.6h218.6c6.4 0 11.6-5.2 11.6-11.6 0-6.4-5.2-11.6-11.6-11.6H574.6z" fill="#0F0F0F"></path>
    <path d="M889.9 110.3H136.1c-17.1 0-31-14-31-31v-1.1c0-17.1 14-31 31-31h753.8c17.1 0 31 14 31 31v1.1c0 17-14 31-31 31z" fill="#845A3D"></path>
    <path d="M889.4 123.5H136.6c-24.7 0-44.8-20.1-44.8-44.8S112 34 136.6 34h752.7c24.7 0 44.8 20.1 44.8 44.8s-20.1 44.7-44.7 44.7zM136.6 60.4c-10.1 0-18.3 8.2-18.3 18.3S126.5 97 136.6 97h752.7c10.1 0 18.3-8.2 18.3-18.3s-8.2-18.3-18.3-18.3H136.6z" fill="#141414"></path>
</g>
</svg>
  </div>
  <div class="store-name">{{ shop.shopname }}</div>
  <button class="enter-btn" @click="entershop(shop)">Enter Store</button>
 <p>
   <small style="font-size: xx-small;">{{ shop.paymentoption }}</small>
 </p>
</div>
</div>



<div v-if="showReview" class="modal-backdrop" @click.self="showReview = false">
  <div class="modal-content">
    <div class="modal-header">
      <h2>{{ selectedShop?.shopname }}</h2>
      <button @click="showReview = false" class="close-btn">
        &times;
      </button>
    </div>
    
    <div v-if="filterReviews.length > 0" class="review-list">
      <div v-for="review in filterReviews" :key="review.reviewId" class="review">
        <div class="header">
          <img :src="review.imagelink" alt="User avatar" class="avatar">
          <div>
            <div class="user">{{ review.buyername }}</div>
            <div class="date">{{ formatDate(review.dates) }}</div>
          </div>
        </div>
        <!-- <div class="stars">{{ review.stars }}</div> -->
        <div class="text">{{ review.review }}</div>
      </div>
    </div>
    <div v-else class="no-reviews">
      No reviews available for this store yet.
    </div>
    
  </div>
</div>
</div>
</template>



<style scoped>
 :root {
    --bg: #f5f7fa;
    --card: #fff;
    --text: #111827;
    --muted: #6b7280;
    --accent: #fbbf24; 
    --shadow: 0 4px 10px rgba(0,0,0,0.08);
  }

  body {
    margin: 0;
    font: 16px/1.5 system-ui, sans-serif;
    background: var(--bg);
    padding: 40px 20px;
  }

.close-btn {
  position: absolute;
  top: 10px;
  right: 14px;
  border: none;
  background: transparent;
  font-size: 20px;
  cursor: pointer;
  color: #6b7280;
}

    #reviewbtn{
      background: none;
      border-style: none;
      padding: 1px;
    
    }
    
    #threejs-background {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: -1; 
    }

    h1 {
      text-align: center;
      color: #333;
      margin-bottom: 40px;
      position: relative; 
      z-index: 1;
      padding-top: 20px; 
    }

    .store-grid {
      display: flex;
      flex-wrap: wrap;
      justify-content: start;
      gap: 30px;
      position: relative; 
      z-index: 1;
      padding: 20px; 
    }

    .store-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.1);
      width: 200px;
      text-align: center;
      padding: 20px;
      transition: transform 0.2s ease-in-out;
      position: relative; 
    }

    .store-card:hover {
      transform: translateY(-5px);
    }

    .store-name {
      font-size: 1.1rem;
      font-weight: bold;
      color: #444;
      margin: 15px 0 10px;
    }

    .store-icon svg {
      width: 64px;
      height: 64px;
    }

    .enter-btn {
      background-color: #007BFF;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .enter-btn:hover {
      background-color: #0056b3;
    }

    .like-badge {
      position: absolute; /* Position relative to .store-card */
      top: 10px;
      right: 10px;
      font-size: 0.9rem;
      background-color: rgba(124, 109, 109, 0.7); /* Red background for visibility */
      color: white;
      border-radius: 20px;
      padding: 1px 8px;
      display: flex;
      align-items: center;
      gap: 5px;
    }

    .like-badge .heart {
      font-size: 1rem;
    }

 .search-container {
        position: fixed; 
        top: 20px; 
        right: 20px; 
        z-index: 10;
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .search-icon-btn {
        background-color: #007BFF;
        color: white;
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

    .search-icon-btn:hover {
        background-color: #0056b3;
        transform: scale(1.05); 
    }

    .search-icon-btn svg {
        width: 24px;
        height: 24px;
    }

    .search-input {
        padding: 8px 12px;
        border: 1px solid #ccc;
        border-radius: 20px;
        outline: none;
        width: 0; 
        transition: width 0.3s ease-in-out, opacity 0.3s ease-in-out;
        opacity: 0;
        box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }

  
    .search-container:hover .search-input,
    .search-input:focus {
        width: 200px; 
        opacity: 1; 
    }

.review {
    background: #ffffff;
    border-radius: 18px;
    padding: 1.5rem 1.25rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05), 0 0 5px rgba(0, 0, 0, 0.02);
    position: relative;
    overflow: hidden; 
    border: 1px solid #e0e0e0; 
    transition: transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out;
  }
 

  .review::after {
    content: "";
    position: absolute;
    left: 20px;
    bottom: -12px;
    width: 20px;
    height: 20px;
    background: var(--card);
    clip-path: polygon(0 100%, 100% 0, 100% 100%);
    box-shadow: -3px 3px 6px rgba(255, 255, 255, 0.05);
  }

  .header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
  }

  .avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    background: #ddd;
  }

  .user {
    font-weight: 600;
    color: var(--text);
  }

  .date {
    font-size: 13px;
    color: var(--muted);
  }

  .stars {
    color: var(--accent);
    font-size: 14px;
    margin-bottom: 10px;
  }

  .text {
    font-size: 15px;
    color: var(--text);
  }

  .modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5); /* Semi-transparent black overlay */
  display: flex; /* Centers the content */
  justify-content: center; /* Centers horizontally */
  align-items: center; /* Centers vertically */
  z-index: 9999; /* Ensures it's on top of everything */
}

/* The actual modal container */
.modal-content {
  background-color: var(--card); /* White background */
  border-radius: 12px;
  padding: 20px 30px;
  max-width: 600px; /* Limits the width for better readability */
  max-height: 80vh; /* Limits the height */
  overflow-y: auto; /* Allows scrolling if content is too long */
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2); /* Stronger shadow to pop out */
  position: relative;
  transform: scale(0.95);
  animation: modal-fade-in 0.3s forwards ease-out;
}

/* Keyframe animation for a smooth entry */
@keyframes modal-fade-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 10px;
}

.modal-header h2 {
  font-size: 1.5rem;
  color: var(--text);
  margin: 0;
}

.close-btn {
  background: rgb(90, 82, 82);
  border: none;
  font-size: 2rem;
  font-weight: 300;
  line-height: 1;
  cursor: pointer;
  color: #ffffff;
  transition: color 0.2s;
  border-radius: 5px;
}

.close-btn:hover {
  color: #111827;
}

.review-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.no-reviews {
  text-align: center;
  color: var(--muted);
  font-style: italic;
  padding: 20px;
}

h2{
  background-color: #fff;
  text-align: center;
 
}
</style>