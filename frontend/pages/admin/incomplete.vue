<script setup>
const config = useRuntimeConfig();
import { onMounted } from 'vue';
import { ref } from 'vue';
import TheSidebar from '../../components/adminsidebar.vue';
import "../../assets/mainsidebar.css"
//import "../../assets/admincss.css"    //this will put everything in middle of admin page
import { adminStore } from '~/sessionstore/admin';


const admin = adminStore();

const sidebarRef = ref(null);
const openSidebar = () => {
  if (sidebarRef.value) {
    sidebarRef.value.toggleSidebar();
  }
};
const {data:response} = await useAsyncData('incomplete',async()=>{
  const res = await fetch(`${config.public.API_URL}/admin/incomplete`)
  const result = await res.json();
  return result;
})

const incomplete= computed(()=>response.value?.incomplete?? []);

const selected = ref([]);
const Delete = async()=>{
  if(selected.value.length ===0){
     alert('Please select at least one');
    return;
  }
  if (!confirm(`Are you sure you want to delete ${selected.value.length}`)) return;

  const res = await fetch(`${config.public.API_URL}/admin/deleteIncomplete`,{
    method : "POST",
    credentials: "include",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({ ids:selected.value})
  });
  const result = await res.json();
  alert(result.message||"delete success");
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
<FloatingBtn @click="Delete"></FloatingBtn>
<div v-if="incomplete && incomplete.length>0">
    <div class="table-responsive">
           <table class="table table-bordered table-striped table-hover">
  <thead class="table-dark">
    <tr>
      <th></th>
      <th>ID</th>
      <th>Email</th>
      <th>Period</th>
    </tr>
  </thead>
  <tbody>
    <tr v-for="seller in incomplete" :key="seller.sellerid">
      <td><input type="checkbox" name="" class="select-checkbox"  id="" v-model="selected" :value="seller.sellerid" ></td>
      <td>{{seller.sellerid}}</td>
      <td>{{seller.email}}</td>
      <td>{{ formatDate(seller.dates) }}</td>
</tr>
</tbody>
</table>
</div>
</div>
<div v-else-if="incomplete?.length" class="alert alert-warning" role="alert">No pending request</div>
<div v-else class="alert alert-danger" role="alert">No record found</div>

</div><div v-else><adminlogin></adminlogin></div>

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
