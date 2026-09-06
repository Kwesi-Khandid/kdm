<template>
  <div>
    <video id="video" width="720" height="560" autoplay muted></video>
    <button @click="captureFace">Capture Face</button>
  </div>
</template>

<script setup>
import * as faceapi from 'face-api.js'
import { onMounted } from 'vue'

const loadModels = async () => {
  const MODEL_URL = '/models'
  await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL)
  await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
  await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)
}

const startVideo = () => {
  const video = document.getElementById('video')
  navigator.mediaDevices.getUserMedia({ video: {} })
    .then((stream) => {
      video.srcObject = stream
    })
}

const captureFace = async () => {
  const video = document.getElementById('video')
  const detections = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor()

  if (detections) {
    const descriptor = Array.from(detections.descriptor) // Float32Array → Array
    await fetch('http://localhost:3001/api/faces', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ descriptor })
    })
    alert('Face captured and sent!')
  } else {
    alert('No face detected')
  }
}

onMounted(async () => {
  await loadModels()
  startVideo()
})
</script>


<script>
//backend

const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
const fs = require('fs')

const app = express()
app.use(cors())
app.use(bodyParser.json())

// Save face descriptor
app.post('/api/faces', (req, res) => {
  const { descriptor } = req.body

  if (!descriptor) {
    return res.status(400).json({ message: 'No descriptor provided' })
  }

  // Save to file or DB
  const filename = `face-${Date.now()}.json`
  fs.writeFileSync(`./faces/${filename}`, JSON.stringify(descriptor))
  res.status(200).json({ message: 'Face data saved' })
})

app.listen(3001, () => {
  console.log('Server running on http://localhost:3001')
})

</script>