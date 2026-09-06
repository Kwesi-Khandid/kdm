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

const{data:feedbacks} = await useAsyncData('feedbacks',async()=>{
  const res = await fetch(`${config.public.API_URL}/admin/feedbacks`)
  const result = await res.json();
  return result;
})

const complains = computed(()=>feedbacks.value?.feedbacks??[]);

const formatDate=(period)=>{
  const date = new Date(period);
  return date.toLocaleString()
}


const selected = ref([]);
const Delete = async()=>{
  if(selected.value.length ===0){
     alert('Please select at least one ');
    return;
  }
  if (!confirm(`Are you sure you want to delete ${selected.value.length}`)) return;

  const res = await fetch(`${config.public.API_URL}/admin/deletefeedback`,{
    method : "POST",
    credentials: "include",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({ ids:selected.value})
  });
  const result = await res.json();
  alert(result.message||"delete success");
}


</script>

<template>
<div>
  <div v-if="admin.adminLoggedIn">
    <div>
    <button class="open-sidebar-btn" @click="openSidebar">
    <i class="bi bi-list"></i>
  </button>
  <TheSidebar ref="sidebarRef" /> 
  <FloatingBtn @click="Delete"></FloatingBtn>
  </div>

   <div v-if="complains && complains.length>0">
    <section class="reviews">
     <div class="review" v-for="complain in complains" :key="complain.fid">
      <div class="header">
        <input type="checkbox" name="" class="select-checkbox"  id="" v-model="selected" :value="complain.fid" >
        <!-- <img src="https://i.pravatar.cc/40?img=1" alt="User avatar" class="avatar"> -->
        <div>
          <!-- <div class="user">Jane Doe</div> -->
          <div class="date">{{ formatDate(complain.dates) }}</div>
        </div>
      </div>
      <!-- <div class="stars">★★★★★</div> -->
      <div class="text">
        {{ complain.feedbackmessage }}
      </div>
    </div>
  </section>

   </div><div v-else class="alert alert-danger" role="alert">No feedbacks</div>

   </div><div v-else><adminlogin></adminlogin></div>
    </div>
</template>
<style>
  :root {
    --bg: #f5f7fa;
    --card: #fff;
    --text: #111827;
    --muted: #6b7280;
    --accent: #fbbf24; /* star color */
    --shadow: 0 4px 10px rgba(0,0,0,0.08);
  }

  body {
    margin: 0;
    font: 16px/1.5 system-ui, sans-serif;
    background: var(--bg);
    padding: 40px 20px;
  }

  .reviews {
    display: grid;
    gap: 20px;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    max-width: 1100px;
    margin: auto;
  }

  .review {
    background: var(--card);
    border-radius: 18px;
    padding: 16px 20px;
    box-shadow: var(--shadow);
    position: relative;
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
    box-shadow: -3px 3px 6px rgba(0,0,0,0.05);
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
</style>