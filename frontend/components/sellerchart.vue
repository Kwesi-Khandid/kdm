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
            <p><i class="fas fa-user-friends me-2 text-primary"></i>Total Orders: <strong>{{totalOrders}}</strong></p>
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
import { shopStore} from '~/sessionstore/shop';
import Shopid from '~/pages/buyer/[shopid].vue';

const shop = shopStore();
const socket = io("http:localhost:3001");
const chartUpdate = ref([]);


const{data:response} = await useAsyncData('data', async()=>{
  try{
    const res = await fetch(`${config.public.API_URL}/seller/${shop.shopid}`,{
      credentials:"include"
    });
    const contenttype = res.headers.get('content-type');
    if(res.ok && contenttype?.includes('application/json')){
       const result = await res.json();
       return result
     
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

chartUpdate.value =response.value?.OrderChart??[]

// const OrderChart = computed(()=>response.value?.OrderChart??[])
// // data for the linechart from OrderChart
// const labels = computed(()=>
//   OrderChart.value.map(item=>{
//     const date = new Date(item.month + "-01");
//     return date.toLocaleString('default',{month:'short'});
//   })
// );
// const count = computed(()=>OrderChart.value.map(item => item.shopOrders))

// const totalOrders= computed(()=>OrderChart.value.reduce((sum,item)=> sum + item.shopOrders,0))


const labels = computed(()=>
  chartUpdate.value.map(item=>{
    const date = new Date(item.month + "-01");
    return date.toLocaleString('default',{month:'short'});
  })
);

const count = computed(()=>chartUpdate.value.map(item => item.shopOrders))

const totalOrders= computed(()=>chartUpdate.value.reduce((sum,item)=> sum + item.shopOrders,0))


onMounted(() => {
  
  socket.on("OrderChartUpdate",(newData)=>{
    chartUpdate.value =  newData;
  });
  
  const lineCanvas = document.getElementById('lineChart');

  if (!lineCanvas) {
    console.error('Canvas elements not found.');
    return;
  }

  const lineCtx = lineCanvas.getContext('2d');


  new Chart(lineCtx, {
    type: 'line',
    data: {
      // labels : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      labels: labels.value,
      datasets: [{
        label: 'Orders Chart',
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


});

onUnmounted(()=>{
  socket.off("OrderChartUpdate")
})
</script>
