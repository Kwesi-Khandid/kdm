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
      <button :disabled="!faceDetected" @click="capturePhoto">📸 Take Photo</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import * as faceapi from 'face-api.js'

const router = useRouter()
const video = ref(null)
const canvas = ref(null)
const previewImage = ref(null)
let mediaStream = null
let capturedDataURL = ''
let faceDescriptor = null
const faceDetected = ref(false)

const MODEL_URL = '/models' // Put models in public/models

const loadModels = async () => {
  await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL)
  await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)
  await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
  console.log('FaceAPI models loaded')
}

const startCamera = async () => {
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ video: true })
    if (video.value) {
      video.value.srcObject = mediaStream
    }

    // Start face detection loop
    detectFaceContinuously()
  } catch (err) {
    alert('Camera access denied or unavailable.')
    console.error(err)
  }
}

const stopCamera = () => {
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop())
    console.log('Camera stream stopped.')
  }
}

const detectFaceContinuously = async () => {
  const interval = setInterval(async () => {
    if (!video.value || faceDetected.value) return

    const detection = await faceapi
      .detectSingleFace(video.value, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor()

    if (detection) {
      faceDescriptor = Array.from(detection.descriptor)
      faceDetected.value = true
      console.log('Face detected.')
      clearInterval(interval)
    }
  }, 500)
}

onMounted(async () => {
  await loadModels()
  await startCamera()
})

onUnmounted(() => {
  stopCamera()
})

const capturePhoto = () => {
  const context = canvas.value.getContext('2d')
  canvas.value.width = video.value.videoWidth
  canvas.value.height = video.value.videoHeight
  context.drawImage(video.value, 0, 0)

  capturedDataURL = canvas.value.toDataURL('image/png')
  previewImage.value = capturedDataURL
  stopCamera()
}

const uploadPhoto = async () => {
  if (!capturedDataURL || !faceDescriptor) {
    alert('Missing image or face data')
    return
  }

  try {
    const res = await fetch('http://localhost:3001/sellerauth/selfie', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        image: capturedDataURL,
        descriptor: faceDescriptor
      })
    })

    if (res.ok) {
      alert('✅ Upload success!')
      router.push('/location')
    } else {
      alert('❌ Upload failed.')
    }
  } catch (err) {
    console.error('Upload failed:', err)
    alert('Something went wrong.')
  }
}

const retakePhoto = async () => {
  previewImage.value = null
  faceDetected.value = false
  await startCamera()
}

</script>






