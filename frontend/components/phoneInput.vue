<template>
    <div>
    <input
        type="tel"
        ref="phoneInput"
        id="phone"
        placeholder="+233541234567"
        required
       class="form-control form-control-lg w-100"
    />
    <p v-if="!isvalid && touched" class="alert alert-danger" role="alert">Invalid Phone Number</p>
    </div>
</template>


<script setup>
const config = useRuntimeConfig();
import{ref,onMounted,watch} from 'vue';
import intlTelInput from 'intl-tel-input';
import 'intl-tel-input/build/css/intlTelInput.css';

const phoneInput = ref(null);
const isvalid = ref(false);
const touched = ref(false);
const phoneInstance = ref(null);
const phoneNumber = ref('');

defineExpose({phoneNumber});

onMounted(()=>{

phoneInstance.value = intlTelInput(phoneInput.value,{
    initialCountry: 'auto',
    utilsScript : 'https://cdn.jsdelivr.net/npm/intl-tel-input@18.1.1/build/js/utils.js',
    geoIpLookup: async function(callback){
        try{const res= await fetch('https://ipinfo.io/json')
        const result = await res.json();
        callback(result?.country||'GH');
    }catch(err){
        console.error("IP lookup failed:",err);
        callback('GH');
    }
      
    }
});

phoneInput.value.addEventListener('blur', ()=>{
    touched.value = true;
    isvalid.value = phoneInstance.value.isValidNumber()
    if(isvalid.value){
        phoneNumber.value = phoneInstance.value.getNumber();
    }
})

})

</script>

<style scoped>
:deep(.iti) {
  width: 100% !important;
}

</style>