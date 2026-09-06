<script setup>
const config = useRuntimeConfig();
import { onMounted } from 'vue';
import { ref } from 'vue';
import TheSidebar from '../../components/adminsidebar.vue';
//import "../../assets/admincss.css"    //this will put everything in middle of admin page
import "../../assets/mainsidebar.css"
import { adminStore } from '~/sessionstore/admin';

const admin = adminStore();

const sidebarRef = ref(null);
const openSidebar = () => {
  if (sidebarRef.value) {
    sidebarRef.value.toggleSidebar();
  }
};

const {data:approved} = await useAsyncData('approved',()=>fetch(`${config.public.API_URL}/admin/approvedstores`).then(res=>res.json()))

const selected = ref([]);

const DeleteSeller = async()=>{
  if(selected.value.length ===0){
     alert('Please select at least one seller');
    return;
  }
  if (!confirm(`Are you sure you want to delete ${selected.value.length}seller(s)?`)) return;

  const res = await fetch(`${config.public.API_URL}/admin/deleteapproved`,{
    method : "POST",
    credentials: "include",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({ ids:selected.value})
  });
  const result = await res.json();
  alert(result.message);
}

const formatDate=(period)=>{
  const date = new Date(period);
  return date.toLocaleString()
}

definePageMeta({
  layout: "adminlayout",
})

</script>

<template>
    <div>
      <div v-if="admin.adminLoggedIn">
    <button class="open-sidebar-btn" @click="openSidebar">
    <i class="bi bi-list"></i>
  </button>
<TheSidebar ref="sidebarRef" />
<FloatingBtn @click="DeleteSeller"></FloatingBtn>
<div v-if="approved && approved.length>0">
    <div class="table-responsive">
           <table class="table table-bordered table-striped table-hover">
  <thead class="table-dark">
    <tr>
      <th></th>
      <th>ID</th>
      <th>Shopname</th>
      <th>ID Photo</th>
      <th>Selfie</th>
      <th>Period</th>
    
    </tr>
  </thead>
  <tbody>
    <tr v-for="seller in approved" :key="seller.sellerid">
      <td><input type="checkbox" name="" class="select-checkbox"  id="" v-model="selected" :value="seller.sellerid" ></td>
      <td>{{seller.sellerid}}</td>
       <td>{{seller.shopname}}</td>
      
      <td>
  <!-- Thumbnail -->
  <NuxtImg
    :src="`${config.public.API_URL}/${seller.idcard}`"
    width="50"
    height="50"
    alt="selfie photo of seller"
    class="img-thumbnail"
    style="cursor: zoom-in;"
    data-bs-toggle="modal"
    :data-bs-target="`#modal-${seller.sellerid}`"
  ></NuxtImg>

  <!-- Full image modal -->
  <div
    class="modal fade"
    :id="`modal-${seller.sellerid}`"
    tabindex="-1"
    aria-labelledby="imageModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content bg-dark">
        <div class="modal-body p-0 text-center">
          <NuxtImg
            :src="`${config.public.API_URL}/${seller.idcard}`"
            alt="Full idcard"
            class="img-fluid"
          />
        </div>
      </div>
    </div>
    
  </div>
</td>

<td><NuxtImg :src="`${config.public.API_URL}/${seller.selfie}`" width="50px" height="50px" alt="selfie photo of seller"  class="img-thumbnail" style="cursor:zoom-in" data-bs-toggle="modal"  :data-bs-target="`#selfie-modal-${seller.sellerid}`"></NuxtImg>
      
       <div
    class="modal fade"
    :id="`selfie-modal-${seller.sellerid}`"
    tabindex="-1"
    aria-labelledby="SelfieModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content bg-dark">
        <div class="modal-body p-0 text-center">
          <NuxtImg
            :src="`${config.public.API_URL}/${seller.selfie}`"
            alt="Full selfie"
            class="img-fluid"
          />
        </div>
      </div>
    </div>
  </div>      
  </td>

  <td>
  {{formatDate( seller.dates) }}
  </td>

</tr>
</tbody>
</table>

</div>

</div>
<div v-else-if="pendings?.length" class="alert alert-warning" role="alert">No pending request</div>
<div v-else class="alert alert-danger" role="alert">No record found</div>

</div><div v-else> <adminlogin></adminlogin> </div>
</div>
</template>

<style scoped>
th{
  text-transform:uppercase;
}

#btn{
 font-size: xx-small;
 margin-top: -10px;
}

.link{
  text-decoration: none;
  color: rgb(255, 255, 255);
}
</style>
