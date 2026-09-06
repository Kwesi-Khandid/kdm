<template>
<div v-if="filteritems">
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

<FloatingBtn @click="deleteSelected"></FloatingBtn>
      
<section id="product-section" class="product-main-content" v-if="filteritems">

<div id="product-section" class="product-main-content" > 
    <P class="text-center"><svg width="20px" height="20px" viewBox="0 -11 1046 1046" class="icon" version="1.1" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M0 2.708871h448.101143v448.101143H0z" fill="#5D9CEC"></path><path d="M605.860608 0h439.65791v439.65791H605.860608z" fill="#ED5564"></path><path d="M1.442386 575.88713h448.101143v448.101143H1.442386zM607.291267 573.17826h439.65791V1012.83617H607.291267z" fill="#5D9CEC"></path></g></svg> ALL PRODUCTS</P>   
    <div class="product-grid"> 
          <div class="showcase" v-for="item in filteritems" :key="item.itemid">
              <div class="showcase-banner">
                <NuxtImg v-if="item.itemimage"  :src="cloudinaryLink(item.cloudinary)" width="300" class="product-img default" loading="lazy" decoding="async"></NuxtImg>
                <NuxtImg v-if="item.itemimage" :src="cloudinaryLink(item.cloudinary2)" width="300" class="product-img hover" loading="lazy" decoding="async"></NuxtImg>
              <div class="showcase-actions">
              <button class="btn-action">
              <input type="checkbox" name="" class="select-checkbox"  id="" v-model="selected" :value="item.itemid" >
              </button>

              <button class="btn-action" @click="updateItems(item)">
                <i class="bi bi-check2-circle"></i>
              </button>
              </div>
              </div>
              <p></p>
              <div class="editform">
                <div  v-if="shopcategory ===`Goods`">
                <p >
                 <input type="text" v-model="item.updatedname" :placeholder="item.itemname">
                </p>
                <p>
                <span><label for="price"><i class="bi bi-tags-fill"></i></label>&nbsp;<input type="number" v-model="item.updatedprice" :placeholder="item.itemprice"> 
                <span ></span> <label for="quantity"><i class="bi bi-server"></i></label> &nbsp; <input type="number" v-model="item.updatedquantity" :placeholder="item.quantity"></span>
                </p>
                </div><div v-else>
                <span>
                 <input type="text" v-model="item.updatedname" :placeholder="item.itemname" ><span> <label for="price"><i class="bi bi-tags-fill"></i></label> <input type="number" v-model="item.updatedprice" :placeholder="item.itemprice"> </span>
                  </span>
                </div>
                <div class="showcase-description">
                  <details>
                  <small id="details"><textarea  v-model="item.newdescription" :placeholder="item.descriptions"></textarea></small>
                </details>
                </div>
              </div>
          </div>
      </div>
  </div>
</section>

</div>
</template>

<script setup>
import buttonA from '~/components/buttonA.vue';
import link from '~/components/nuxtlinkA.vue';
import { shopStore } from '~/sessionstore/shop';
import "../../assets/buyer.css";
import { itemStore } from '~/sessionstore/shopitems';
import{ref, onMounted} from 'vue';
import { body } from 'ionicons/icons';

const config = useRuntimeConfig();
const showSearchInput = ref(false);
const searchtext = ref('');
const shop = shopStore();

const shopcategory = shop.category
const storeid = shop.shopid;
const selected = ref([]);

const updatedname = ref("");
const updatedprice = ref('');
const updatedquantity = ref('');
const newdescription = ref('');


// Update logic
const updateItems =async(item)=>{
  const newName = item.updatedname && item.updatedname.trim() !== "" ? item.updatedname:item.itemname;
  const newPrice = item.updatedprice && item.updatedprice.trim() !== ""? item.updatedprice:item.itemprice;
  const newQuantity = item.updatedquantity && item.updatedquantity.trim() !== "" ? item.updatedquantity:item.quantity;
  const newDescription = item.newdescription && item.newdescription.trim() !== ""? item.newdescription:item.descriptions;

  const res = await fetch(`${config.public.API_URL}/seller/update`,{
    method:"PUT",
    headers :{
      "Content-Type" : "Application/Json"
    },
    credentials : "include",
    body: JSON.stringify({
      id : item.itemid,
      name : newName, price:newPrice, 
      quantity : newQuantity,
      descriptions : newDescription})
  });
  const result = await res.json()
  if(result.success || res.ok){
    window.location.href = result.redirectUrl
  }
}



//delete logic
const deleteSelected=async()=>{
  if(selected.value.length < 1) {alert("None selected"); return}
  if(!confirm(`Are you sure you want to delete  ${selected.value.length} item(s)`)) return
try{
const res = await fetch(`${config.public.API_URL}/seller/deleteSelected`,{
  credentials :"include",
  method : "POST",
  headers:{
    "Content-Type" : "application/json"
  },
  body: JSON.stringify({ids:selected.value})
})
const result = await res.json();
if(result.success || res.ok){
  window.location.href = result.redirectUrl
}

}catch(error){
  console.log(error)
}

}

//getting items from database
const{data:response} = await useAsyncData('items', async()=>{
   try{
    const res = await fetch(`${config.public.API_URL}/seller/items/${storeid}`,{
        credentials:"include"
    });
    const result = await res.json();
    // shopitems.setItems(result.items);
    return result;

   }catch(error){
    console.error(error);
   }
})


const itemData = computed(()=>response.value?.items??[]);

const filteritems =computed(()=>
    itemData.value.filter(item=>item.itemname.toLowerCase().includes(searchtext.value.toLowerCase()))
)

// generating image links(google drive)
const convertDriveIdToUrl=(fileId)=> {
  return  `https://drive.google.com/thumbnail?id=${fileId}`;
};

// generating image links(google cloudinary)
const cloudinaryLink = (cldiD)=>{
  return `https://res.cloudinary.com/dysmashob/image/upload/${cldiD}.avif`
}



definePageMeta({
    title : "manage items",
    layout : "nav"
});

</script>

<style scoped>
.editform input{
border-radius: 10px;
width: 100%;
border: 1px solid #ccc;
border-radius: 4px;
box-sizing: border-box;
}

span{
  display:flex;
  margin-inline: 5px;
}

.editform textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}


</style>
