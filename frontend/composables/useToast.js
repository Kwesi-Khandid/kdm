import{ref} from 'vue';

const toast = ref({
  show: false,
  message: '',
  type: 'success', // 'success', 'error', 'info'
});


const showToast = (message, type = 'success', duration = 3000) => {
  toast.value.message = message;
  toast.value.type = type;
  toast.value.show = true;
  setTimeout(() => {
    toast.value.show = false;
  }, duration);
};

export const useToast =()=>{
    return{toast,showToast};
}