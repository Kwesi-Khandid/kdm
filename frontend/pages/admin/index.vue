<script setup>
const config = useRuntimeConfig();
import { onMounted } from 'vue';
import { ref } from 'vue';
import TheSidebar from '~/components/adminsidebar.vue';
// import "../../assets/admincss.css"    //this will put everything in middle of admin page
import "../../assets/mainsidebar.css"
import chart from "../../components/adminchart.vue"
import FloatingBtn from '~/components/floatingBtn.vue';
import { adminStore } from '~/sessionstore/admin';

const admin = adminStore();

const sidebarRef = ref(null);
const openSidebar = () => {
  if (sidebarRef.value) {
    sidebarRef.value.toggleSidebar();
  }
};

const {data:response} = await useAsyncData('data',async()=>{
  try{
    const res =await fetch(`${config.public.API_URL}/admin/pending`,{credentials:"include"});
    const result = await res.json();
    return result;
  }catch(error){
    console.error(error);
    return {};
  };
})

const pendingSellers = computed(()=>response.value?.pending??[]);

const selected = ref([]);
const RejectSeller = async()=>{
  if(selected.value.length ===0){
     alert('Please select at least one seller');
    return;
  }
  if (!confirm(`Are you sure you want to reject ${selected.value.length}seller(s)?`)) return;

  const res = await fetch(`${config.public.API_URL}/admin/rejectseller`,{
    method : "POST",
    headers:{"Content-type":"application/json"},
    credentials:"include",
    body: JSON.stringify({ids:selected.value})
  });
  const result = await res.json()
  alert(result.message||"rejection success");
}

const ApproveSeller= async(id)=>{
  const res = await fetch(`${config.public.API_URL}/admin/approve`,{
    method : "POST",
    headers:{"Content-type":"application/json"},
    credentials:"include",
    body: JSON.stringify({sellerid : id})
  })
  const result = await res.json();
  alert(result.message||"approve success");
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
<FloatingBtn @click="RejectSeller"></FloatingBtn>
<div v-if="pendingSellers && pendingSellers.length>0">
  <div class="table-responsive">
  <table class="table table-bordered table-striped table-hover">
  <thead class="table-dark">
    <tr>
      <th></th>
      <th>ID</th>
      <th>Shopname</th>
      <th>ID Photo</th>
      <th>Selfie</th>
      <th>Actions</th>
    </tr>
  </thead>
  <tbody>
    <tr v-for="seller in pendingSellers" :key="seller.sellerid">
      <td><input type="checkbox" name="" class="select-checkbox"  id="" v-model="selected" :value="seller.sellerid" ></td>
      <td>{{seller.sellerid}}</td>
       <td>{{seller.shopname}}</td>
      
      <td>
  <!-- Thumbnail -->
  <NuxtImg
    :src="seller.idcard"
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
            :src="seller.idcard"
            alt="Full idcard"
            class="img-fluid"
          />
        </div>
      </div>
    </div>
  </div>
</td>

<td><NuxtImg :src="seller.selfie" width="50px" height="50px" alt="selfie photo of seller"  class="img-thumbnail" style="cursor:zoom-in" data-bs-toggle="modal"  :data-bs-target="`#selfie-modal-${seller.sellerid}`"></NuxtImg>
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
            :src="seller.selfie"
            alt="Full selfie"
            class="img-fluid"
          />
        </div>
      </div>
    </div>
  </div>      
  </td>

  <td>
  <span> <button @click="ApproveSeller(seller.sellerid)" class="btn btn-success btn-sm me-1" id="approve">Approve</button></span>
  </td>
  </tr>

  <!-- <tr>
    <td colspan="5">
    <button @click="RejectSeller" class="btn btn-danger btn-sm" id="disapprove">Reject</button></td>
  </tr> -->

  </tbody>
</table>

 </div>

</div>
<div v-else-if="pendingSellers?.length" class="alert alert-warning" role="alert">No pending request</div>
<div v-else class="alert alert-danger" role="alert">No record found</div>

<chart></chart>

</div><div v-else> <adminlogin></adminlogin> </div>
</div>
</template>

<style >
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
