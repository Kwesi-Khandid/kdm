<template>
  <div>
    <div class="row mb-4">
      <div class="col-xl-8 col-lg-7">
        <div class="chart-container">
          <canvas id="lineChart"></canvas>
        </div>
      </div>
    
      <div class="col-xl-4 col-lg-5">
        <div class="card h-100">
          <div class="card-body">
            <h5 class="card-title">Quick Stats</h5>
            <p><i class="fas fa-user-friends me-2 text-primary"></i>Total Shops: <strong>{{ countApproved}}</strong></p>
            <p><i class="fas fa-dollar-sign me-2 text-success"></i>Total Buyers: <strong>{{ CountRegbuyers}}</strong></p>
            <p><i class="fas fa-eye me-2 text-info"></i>Disapproved: <strong>{{ countDisapproved}}</strong></p>
            <p><i class="fas fa-box-open me-2 text-warning"></i>RedList: <strong>{{countRedList}}</strong></p>
            <p><i class="fas fa-user-friends me-2 text-primary"></i>Incomplete: <strong>{{IncompletesCount}}</strong></p>
          </div>
        </div>
      </div>
    </div>

    <div class="row mb-4">
      <div class="col-md-6 col-sm-12">
        <div class="chart-container">
          <canvas id="barChart"></canvas>
        </div>
      </div>
      <div class="col-md-6 col-sm-12">
        <div class="chart-container">
          <canvas id="doughnutChart"></canvas>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const config = useRuntimeConfig();

import { onMounted } from 'vue';
import { io } from 'socket.io-client';


const socket = io("http:localhost:3001");

const regSellers = ref([]);
const regBuyers = ref([]);
const countregBuyers = ref(0);
const approved = ref(0);
const pendings = ref(0);
const disapproved = ref(0);
const redlist = ref(0);
const incomplete = ref(0);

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



regSellers.value = response.value?.regSellers??[];
regBuyers.value = response.value?.regBuyers??[];
countregBuyers.value = Number(response.value?.countregBuyers);
approved.value = Number(response.value?.approved);
pendings.value = Number(response.value?.pendings);
disapproved.value = Number(response.value?.disapproved);
redlist.value = Number(response.value?.redlist);
incomplete.value = Number(response.value?.incomplete);

const IncompletesCount = computed(()=>incomplete.value??0);

// data for the linechart from regSellers
const labels = computed(()=>
  regSellers.value.map(item=>{
    const date = new Date(item.month + "-01");
    return date.toLocaleString('default',{month:'short'});
  })
);
const count = computed(()=>regSellers.value.map(item => item.shops))


// data for the barchart from regBuyers
const barLabels = computed(()=>
  regBuyers.value.map(item=>{
    const date = new Date(item.month + "-01");
    return date.toLocaleString('default',{month:'short'});
  })
)

// for chart
const  countBuyers= computed(()=>regBuyers.value.map(item => item.buyers));

//for sheet
const CountRegbuyers = computed(()=>countregBuyers.value?? 0);


//data for piechart
const countApproved = computed(()=>approved.value?? 0);
const countPendings = computed(()=>pendings.value?? 0);
const countDisapproved = computed(()=>disapproved.value?? 0);
const countRedList = computed(() => redlist.value?? 0);


onMounted(() => {

socket.on("stats",(newData)=>{
    {regSellers.value = newData.regSellers;
      regBuyers.value = newData.regBuyers;
      approved.value = newData.approved;
      pendings.value = newData.pendings;
      disapproved.value = newData.disapproved;
      redlist.value = newData.redlist
      incomplete.value = newData.incomplete
    }
  });
  
  const lineCanvas = document.getElementById('lineChart');
  const barCanvas = document.getElementById('barChart');
  const doughnutCanvas = document.getElementById('doughnutChart');

  if (!lineCanvas  || !barCanvas|| !doughnutCanvas) {
    console.error('Canvas elements not found.');
    return;
  }

  const lineCtx = lineCanvas.getContext('2d');
  const barCtx = barCanvas.getContext('2d');
  const doughnutCtx = doughnutCanvas.getContext('2d');

  new Chart(lineCtx, {
    type: 'line',
    data: {
      // labels : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      labels: labels.value,
      datasets: [{
        label: 'Registered Shops',
        // data:[500, 800, 1000, 1300, 900, 1200,500, 800, 1000, 1300, 900, 1200],
        data: count.value,
        borderColor: 'rgba(0, 123, 255, 1)',
        backgroundColor: 'rgba(0, 123, 255, 0.1)',
        tension: 0.3,
        fill: true
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'User Growth Over Time' }
      }
    }
  });

  new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: barLabels.value,
      // labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      datasets: [{
        label: 'Buyers',
        data: countBuyers.value,
        // data: [300, 450, 200, 150, 500],
        backgroundColor: [
          '#007bff', '#28a745', '#ffc107', '#17a2b8', '#6c757d'
        ]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Registered Buyers' }
      }
    }
  });

  new Chart(doughnutCtx, {
    type: 'doughnut',
    data: {
      labels: ['Disapproved', 'Approved', 'Pending', 'Rejected','Incomplete'],
      datasets: [{
        data: [countDisapproved.value,countApproved.value,countPendings.value,countRedList.value,IncompletesCount.value],
        backgroundColor: ['#4263f5', '#2ecc71', '#f1c40f', '#ff0000','#888888']
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Seller Stats' }
      }
    }
  });
});

onBeforeUnmount(()=>{
  if(socket){
    socket.disconnect();
  }
})
</script>
