import { defineStore } from "pinia";
import { useToast } from '~/composables/useToast';

export const wishStore = defineStore('List',()=>{
const {showToast} = useToast();
const wishList = ref([]);

const addTowishList = (product) => {
  if(product.category==="Goods"){
  const existing = wishList.value.find(item => item.id === product.id);
    if (existing) {
  
      showToast(`${product.name} added already in wishList`,  'error');
    } else {
      wishList.value.push({ ...product, quantity: 1 });
      showToast(`${product.name} added to wishList!`, 'success');
    }
  }else{
     const existing = wishList.value.find(item => item.id === product.id);
     if (existing) {
      showToast(`${product.name} already in wishList`, 'error');
    } else {
      wishList.value.push({ ...product, quantity: 1 });
      showToast(`${product.name} service booked!`, 'success');
    }
  }
}


const deWish = (productId) => {
  const index = wishList.value.findIndex(item => item.id === productId);
  if (index !== -1) {
    const removedItem = wishList.value[index];
    wishList.value.splice(index, 1);
    showToast(`removed`, 'info');
  }
};

return{
    wishList,
    addTowishList,
    deWish
}


},{
    persist:true
})