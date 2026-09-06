<template>
<div>
<div class="chat-container">
    <div class="chat-input-wrapper">
      <textarea
        id="chatInput"
        ref="chatInput"
        v-model="message"
        class="chat-input-textarea"
        placeholder="comment about shop"
        rows="1"
        @input="handleInput"
        @keydown.enter.prevent="handleEnter"
      ></textarea>
      <button :disabled="isSendDisabled" @click="sendMessage"><i class="bi bi-send-check"></i></button>
    </div>
  </div>
</div>
</template>


<script setup>
const config = useRuntimeConfig();
import axios from "axios";
import "../assets/chat.css"
import { buyerStore } from "~/sessionstore/buyer";
import { shopStore } from "~/sessionstore/shop";
const shop = shopStore();
const buyer = buyerStore();
const message = ref('');

const chatInput = ref(null);
// Computed property to determine if the send button should be disabled
const isSendDisabled = computed(() => message.value.trim() === '');

// Function to automatically resize the textarea based on its content
const autoResizeTextarea = () => {
  if (chatInput.value) {
    chatInput.value.style.height = 'auto'; // Reset height to allow shrinking
    // Ensure height doesn't exceed max-height defined in CSS
    chatInput.value.style.height = chatInput.value.scrollHeight + 'px';
  }
};

// Handler for the 'input' event on the textarea
const handleInput = () => {
  autoResizeTextarea(); // Call auto-resize on every input change
};

// Handler for the 'Enter' key press on the textarea
const handleEnter = (event) => {
  if (event.shiftKey) {
    // If Shift + Enter, allow a new line by letting v-model update
    nextTick(autoResizeTextarea); // Re-adjust height after new line is added
  } else {
    // If just Enter, send the message (unless disabled)
    if (!isSendDisabled.value) {
      sendMessage();
    }
  }
};

// Function to handle sending the message
const sendMessage = async() => {

  if (message.value.trim()) {
 
    // In a real application, you'd typically emit an event to the parent
    // component here, e.g., `emit('sendMessage', message.value.trim());`
    // (If you use emit, you'd need `const emit = defineEmits(['sendMessage']);` at the top)
  try{
    
    const res = await axios.post(`${config.public.API_URL}/buyer/review/`,
    {review : message.value},
    {
      params: {
        email : buyer.email,
        shopid : shop.shopid
      }
    },
    {  
    withCredentials:true }, 
)
  }
  catch(error){
    console.error(error)
  }; 
  message.value = ''; // Clear the input field
  nextTick(() => {
    autoResizeTextarea(); // Reset textarea height after clearing
    if (chatInput.value) {
      chatInput.value.focus(); // Keep focus on the input field
    }
  });
  }
};


// Lifecycle hook: called when the component is mounted to the DOM
onMounted(() => {
  // Ensure the textarea is correctly sized when the component loads
  nextTick(autoResizeTextarea);
});
</script>