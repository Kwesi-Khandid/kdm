<template>
  <div class="camera-container">
    <video ref="video" autoplay></video>
    <canvas ref="canvas" class="hidden"></canvas>

    <div v-if="previewImage">
      <h3>📷 Preview:</h3>
      <img :src="previewImage" alt="Captured Image" />
      <button @click="uploadPhoto">✅ Upload</button>
      <button @click="retakePhoto">🔁 Retake</button>
    </div>

    <div v-else>
      <p>We are taking a picture of you</p>
      <button @click="capturePhoto">📸 Take Photo</button>
    </div>
  </div>
</template>

<script setup>
const config = useRuntimeConfig();
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const video = ref(null);
const canvas = ref(null);
const previewImage = ref(null);
let capturedDataURL = '';
let mediaStream = null;


const startCamera = async () => {
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
    if (video.value) {
      video.value.srcObject = mediaStream;
    }
  } catch (err) {
    console.error('Error accessing camera:', err);
    alert('Camera access denied or unavailable.');
  }
};

const stopCamera = () => {
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop());
    console.log('Camera stream stopped.');
  }
};

onMounted(() => {
  startCamera();
});


onUnmounted(() => {
  stopCamera();
});


const capturePhoto = () => {
  const context = canvas.value.getContext('2d');
  canvas.value.width = video.value.videoWidth;
  canvas.value.height = video.value.videoHeight;
  context.drawImage(video.value, 0, 0);

  capturedDataURL = canvas.value.toDataURL('image/png');
  previewImage.value = capturedDataURL;

  stopCamera(); 
};


const uploadPhoto = async () => {
  try {
    const res = await fetch(`${config.public.API_URL}/sellerauth/selfie`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ image: capturedDataURL })
    });

    if (res.ok) {
      alert('✅ Upload success!');
      router.push('/location');
    } else {
      alert(JSON.stringify(data.message) || "❌ upload failed");
      router.push('/selfie');
    }
  } catch (err) {
    console.error('Upload failed:', err);
    alert('Something went wrong. Try again.');
    router.push('/selfie');
  }
};


const retakePhoto = async () => {
  previewImage.value = null;
  await startCamera(); 
};
</script>
  
  <style scoped>
  video {
    width: 300px;
    border: 2px solid #ccc;
    border-radius: 8px;
  }
  
  img {
    width: 300px;
    border: 2px solid #4caf50;
    margin-top: 10px;
    border-radius: 8px;
  }
  
  button {
    margin: 10px 5px 0;
    padding: 6px 12px;
    border: none;
    background-color: #1976d2;
    color: white;
    border-radius: 4px;
    cursor: pointer;
  }
  button:hover {
    background-color: #135ba1;
  }
  .hidden {
    display: none;
  }
  </style>
  