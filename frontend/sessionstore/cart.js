import { defineStore } from "pinia";
import { useToast } from '~/composables/useToast';
import Shopid from "~/pages/buyer/[shopid].vue";

export const cartStore= defineStore('cart',()=>{
const {showToast} = useToast();
const cartItems = ref([]);


// const cartTotal = computed(() => {
//   return parseFloat(cartItems.value.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0));
// });

const addToCart = (product) => {
  if(product.category==="Goods"){
  const existing = cartItems.value.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += 1;
      showToast(`${product.name} added to cart again!`, 'success');
    } else {
      cartItems.value.push({ ...product, quantity: 1 });
      showToast(`${product.name} added to cart!`, 'success');
    }
  }else{
     const existing = cartItems.value.find(item => item.id === product.id);
     if (existing) {
      showToast(`${product.name} already booked!`, 'error');
    } else {
      cartItems.value.push({ ...product, quantity: 1 });
      showToast(`${product.name} service booked!`, 'success');
    }
  }
}

const removeFromCart = (productId) => {
  const index = cartItems.value.findIndex(item => item.id === productId);
  
  if (index !== -1) {
    const item = cartItems.value[index];
    if (item.quantity > 1) {
      item.quantity -= 1;
    } else {
      cartItems.value.splice(index, 1);
    }
    showToast(`${item.name} removed from cart.`, 'info');
  }
};

const cartCount = computed(() => {
  return cartItems.value.reduce((count, item) => count + (item.quantity || 1), 0);
});

const clearCart=()=>{
  cartItems.value = [];
  showToast("Cart cleared", 'info')
}



return{
    cartItems,
    // cartTotal,
    cartCount,
    clearCart,
    removeFromCart,
    addToCart,
   
};


},{
  persist:true
});



