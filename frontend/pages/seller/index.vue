<script setup>
const config = useRuntimeConfig();
import { onMounted } from 'vue';
import { ref } from 'vue';
import TheSidebar from '~/components/sellersidebar.vue';
import "../../assets/mainsidebar.css"
import { shopStore} from '~/sessionstore/shop';
import sellerchart from '~/components/sellerchart.vue';

const selected = ref([]);
const shop = shopStore();
const sidebarRef = ref(null);

const openSidebar = () => {
  if (sidebarRef.value) {
    sidebarRef.value.toggleSidebar();
  }
};

const{data:shopdata} = await useAsyncData('shopdata', async()=>{
  try{
    const res = await fetch(`${config.public.API_URL}/seller/${shop.shopid}`,{
      credentials:"include"
    });
    const contenttype = res.headers.get('content-type');
    if(res.ok && contenttype?.includes('application/json')){
       const result = await res.json();
       return{
        storeOrders : result.storeOrders,
        shopinfo : result.shopinfo
       };
     
    }else{
      const text = await res.text();
      console.error(text);
      throw new Error("something went wrong fetching shop info");
    }
    
  }catch(error){
    console.error(error);
    throw new Error("something went wrong");
  }
});

const orders = computed(()=>shopdata.value?.storeOrders??[]);
const shopinfo = computed(()=>shopdata.value?.shopinfo??[]);

const filterOrders = computed(()=>{
  const shopid = shopinfo.value?.[0]?.shopid;
  if(!shopid) return []
 return orders.value.filter(order=>order.shopid===shopid)
})


const cloudinaryLink = (cldiD)=>{
  return `https://res.cloudinary.com/dysmashob/image/upload/${cldiD}.avif`
}


const deleteOrders=async()=>{
  if(selected.value.length < 1) {alert("None selected"); return}
if (!confirm(`Are you sure you want to reject ${selected.value.length} order(s)?`)) return;

try{
 const res = await fetch(`${config.public.API_URL}/seller/deleteorders`,{
  method: "POST",
 headers: {
  "Content-Type":"application/json"
 },
  credentials:"include",
  body: JSON.stringify({ids: selected.value}) 
 })
 const result = await res.json();
 if(result.success || res.ok){
window.location.href = result.redirectUrl
 }
 }catch(error){
  console.error(error)
 }

}

//date conversion
const formateDate = (dateStr)=>{
  return new Date(dateStr).toLocaleString()
}


definePageMeta({
  layout: "sellerlayout",
})

</script>


<template>
    <div>
    <button class="open-sidebar-btn" @click="openSidebar">
    <i class="bi bi-list"></i>
  </button>
<TheSidebar ref="sidebarRef" />

<FloatingBtn @click="deleteOrders"></FloatingBtn>

<div v-if="filterOrders">
  <div class="table-responsive">
    <table class="table table-bordered table-striped table-hover">
  <thead class="table-dark">
    <tr>
      <th>SELECT</th>
      <th>ORDER</th>
      <th>NAME</th>
      <th>PRICE</th>
      <th>QTN</th>
      <th>IMAGE</th>
      <th>BUYER</th>
      <th>WHATSAPP</th>
      <th>PHONE</th>
      <th>EMAIL</th>
      <th>DATE</th>
    </tr>
  </thead>
  <tbody>
    <tr v-for="order in filterOrders" :key="order.orderid">
      <td><input type="checkbox" name="" class="select-checkbox"  id="" v-model="selected" :value="order.orderid" ></td>
      <td>{{order.orderid}}</td>
      <td>{{order.itemname}}</td>
       <td>{{order.itemprice}}</td>
       <td>{{ order.quantity }}</td>
      <td>
  <!-- Thumbnail -->
  <NuxtImg
    :src="cloudinaryLink(order.cloudinary)"
    width="50"
    height="50"
    alt="image of item"
    class="img-thumbnail"
    style="cursor: zoom-in;"
    data-bs-toggle="modal"
    :data-bs-target="`#modal-${order.orderid}`"
  ></NuxtImg>

  <!-- Full image modal -->
  <div
    class="modal fade"
    :id="`modal-${order.orderid}`"
    tabindex="-1"
    aria-labelledby="imageModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content bg-dark">
        <div class="modal-body p-0 text-center">
          <NuxtImg
           :src="cloudinaryLink(order.cloudinary)"
            alt="Full idcard"
            class="img-fluid"
          />
        </div>
      </div>
    </div>
  </div>
</td>
  <td>{{ order.buyername }}</td>
  <td><a :href="`https://wa.me/${order.contact}?text= Hello ${order.buyername}, this is a follow up message. You ordered  ${order.itemname} from shop ${shopinfo[0].shopname}.`"><i class="bi bi-whatsapp"></i></a></td>
  <td><a :href="`tel:${order.contact}`"><i class="bi bi-telephone-outbound-fill"></i></a></td>
  <td><a :href="`mailto:${order.email}`"><i class="bi bi-envelope-arrow-up"></i></a></td>
  <td>{{ formateDate(order.dates) }}</td>
  </tr>

  <!-- <tr>
    <td >
    <button @click="deleteOrders" class="btn btn-danger btn-sm" id="disapprove">Delete<i class="bi bi-trash"></i></button></td>
  </tr> -->

  </tbody>
</table>

 </div>

</div>

<div v-else class="alert alert-danger" role="alert">No record found</div>
<sellerchart></sellerchart>
</div>
</template>

<style scoped>
table {
  border: 1px solid #ccc;
  border-collapse: collapse;
  margin: 0;
  padding: 0;
  width: 100%;
  table-layout: auto;
  
}

table caption {
  font-size: 1.5em;
  margin: .5em 0 .75em;
}

table tr {
  background-color: #f8f8f8;
  border: 1px solid #ddd;
  padding: .35em;
}

table th,
table td {
  padding: .625em;
  text-align: center;
}

table th {
  font-size: .85em;
  letter-spacing: .1em;
  text-transform: uppercase;
}
@media screen and (max-width: 600px) {
  table {
    border: 0;
  }

  table caption {
    font-size: 1.3em;
  }

  table thead {
    border: none;
    clip: rect(0 0 0 0);
    height: 1px;
    margin: -1px;
    overflow: hidden;
    padding: 0;
    position: absolute;
    width: 1px;
  }

  table tr {
    border-bottom: 3px solid #ddd;
    display: block;
    margin-bottom: .625em;
  }

 /*Here we are setting each td display to block*/
  table td {
    border-bottom: 1px solid #ddd;
    display: block;
    font-size: .8em;
    text-align: center;
  }

/*
Now the other data-label that we have added on each td comes into play.
*/

  table td::before {
    content: attr(data-label);
    float: left;
    font-weight: bold;
    text-align: center;
    text-transform: uppercase;
  }

  table td:last-child {
    border-bottom: 0;
  }
}

</style>


