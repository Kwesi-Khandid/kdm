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
        <p>We are taking a  picture of your idcard</p>
        <button @click="capturePhoto">📸 Take Photo</button>
      </div>
    </div>
  </template>
  
  <script setup>
  const config = useRuntimeConfig();
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router';

  const router = useRouter();
  const video = ref(null)
  const canvas = ref(null)
  const previewImage = ref(null)
  let capturedDataURL = ''
  
  onMounted(async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } }
    })
    video.value.srcObject = stream
  } catch (err) {
    console.error('Using default camera due to error:', err)
    const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true })
    video.value.srcObject = fallbackStream
  }
})


  const capturePhoto = () => {
    const context = canvas.value.getContext('2d')
    canvas.value.width = video.value.videoWidth
    canvas.value.height = video.value.videoHeight
    context.drawImage(video.value, 0, 0)
  
    capturedDataURL = canvas.value.toDataURL('image/png')
    previewImage.value = capturedDataURL
  }
  
  const image = ref('')

const uploadPhoto = async () => {
  try {
    const res = await fetch(`${config.public.API_URL}/sellerauth/idphoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ image: capturedDataURL })
    });
    const data = await res.json();
    if (res.ok) {
      alert('✅ Upload success!');
      router.push('/selfie');
    } else {
     alert(JSON.stringify(data.message) || "❌ upload failed");
       // alert('❌ Upload failed. Please retake the photo.');
      router.push('/idphoto');
    }
  } catch (err) {
    console.error('Upload failed:', err);
    alert('Something went wrong. Try again.');
    router.push('/idphoto');
  }
};

  
  const retakePhoto = () => {
    previewImage.value = null
  }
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
  