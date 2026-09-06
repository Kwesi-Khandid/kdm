<script setup>
const config = useRuntimeConfig();

import { ref } from 'vue';
import axios from 'axios';
const quantity = ref('')
const title = ref('');
const description = ref('');
const price = ref('');
const fileInput = ref(null); // Reference to the file input DOM element
const isDragging = ref(false);
const selectedFiles = ref([]); // Stores the actual File objects
const imagePreviews = ref([]); // Stores objects { id, name, url, file } for display
const MAX_IMAGES = 2;
const fileError = ref('');
const uploadMessage = ref('');
const uploadMessageClass = ref('');
const isSubmitting = ref(false); // To disable button during upload// this powers your progress bar
import { shopStore } from '~/sessionstore/shop';
const shop = shopStore();

const triggerFileInput = () => {
  fileInput.value.click();
};

const handleFileInputChange = (event) => {
  handleFiles(event.target.files);
  event.target.value = ''; // Reset file input value to allow selecting same file again
};

const handleDragOver = () => {
  isDragging.value = true;
};

const handleDragLeave = () => {
  isDragging.value = false;
};

const handleDrop = (event) => {
  isDragging.value = false;
  handleFiles(event.dataTransfer.files);
};

const handleFiles = (files) => {
  fileError.value = ''; 

  const newFiles = Array.from(files).filter(file => file.type.startsWith('image/'));

  if (newFiles.length === 0 && files.length > 0) {
    showError('Only image files are allowed.');
    return;
  }

  const remainingSlots = MAX_IMAGES - selectedFiles.value.length;
  newFiles.slice(0, remainingSlots).forEach(addFileAndPreview);

  if(remainingSlots === 0)
  { showError(`You must upload ${MAX_IMAGES} images.`);}

  if (newFiles.length > remainingSlots) {
    showError(`You can only select up to ${remainingSlots}  image(s).`);
  }

  if (selectedFiles.value.length > MAX_IMAGES) {
    showError(`You can only upload a maximum ${MAX_IMAGES} images.`);
    return;
  }
  
};

const addFileAndPreview = (file) => {
  const isDuplicate = selectedFiles.value.some(
    (existingFile) => existingFile.name === file.name && existingFile.size === file.size
  );

  if (isDuplicate) {
    showError(`File ${file.name} is already selected.`);
    return;
  }

  const fileId = Date.now() + '-' + Math.random().toString(36).substring(2, 9);

  selectedFiles.value.push(file);

  const reader = new FileReader();
  reader.onload = (e) => {
    imagePreviews.value.push({
      id: fileId,
      file: file, 
      name: file.name,
      url: e.target.result, // Data URL for preview
    });
  };
  reader.readAsDataURL(file);
};

const removeImage = (fileId) => {
  // Find the index of the file in imagePreviews array
  const previewIndex = imagePreviews.value.findIndex(item => item.id === fileId);

  if (previewIndex !== -1) {
    // Get the original File object from the preview data
    const fileToRemove = imagePreviews.value[previewIndex].file;

    // Remove from selectedFiles (the actual File objects to be uploaded)
    selectedFiles.value = selectedFiles.value.filter(f => f !== fileToRemove);

    // Remove from imagePreviews (the data for display)
    imagePreviews.value.splice(previewIndex, 1);
  }

  fileError.value = ''; // Clear error if user is now below max
};
// --- Message/Error Handling ---
const showError = (message) => {
  fileError.value = message;
};

// --- Form Submission ---
const handleSubmit = async () => {
  console.log("submission start");
    if (selectedFiles.value.length === 0) {
    showError('Please select two(2) images to continue.');
    return;
  }
  fileError.value = ''; // Clear any previous file errors

  if (selectedFiles.value.length !== MAX_IMAGES) {
    showError('Please select two(2) images to continue.');
    return;
  }
  fileError.value = '';
  // Basic form validation for title
  if (!title.value.trim()) {
    showError('Title is required.');
    return;
  }

  if(!price.value){
    showError("Price is required")
    return
  }

  if (shop.category === 'Goods' && !quantity.value) {
  showError("Quantity is required");
  return;
}

console.log("Start submission");

  const postData = new FormData();
  postData.append('title', title.value);
  postData.append('description',description.value);
  postData.append('price',price.value);
  if (shop.category=='Goods') {
    postData.append('quantity',quantity.value);
  }

 selectedFiles.value.forEach((file) => {
    postData.append('images',file);
  });

  isSubmitting.value = true; // Disable button
  uploadMessage.value = 'Uploading...';
  uploadMessageClass.value = 'message-info';

  try {
    const response = await axios.post(`${config.public.API_URL}/seller/upload`,postData,{
     withCredentials: true,
     headers:{ 
      'Content-Type':'multipart/form-data'
     },
     
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        console.log('Upload Progress:', percentCompleted);
      }
    });

    if(response.data.success){
    uploadMessage.value = 'Upload successful!';
    uploadMessageClass.value = 'message-success';
    console.log('Server response:', response.data);

    // Reset form and previews
    title.value = '';
    price.value='';
    quantity.value='';
    description.value = '';
    selectedFiles.value = [];
    imagePreviews.value = [];
  }
  } catch (error) {
    console.error('Error during upload:', error);
    if (axios.isAxiosError(error) && error.response) {
    
      uploadMessage.value = `Uploadfailed: ${error.response.status} - ${error.response.data.error || 'Network failure re-upload'}`;
    } else {
      
      uploadMessage.value = `Upload failed: ${error.message}`;
    }
    uploadMessageClass.value = 'message-error';
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div v-if="shop.shoplogin">
    <div class="container" >
      <form id="imageUploadForm" @submit.prevent="handleSubmit">
        <div class="form-group">
          
        <label for="title">Name:</label>
        <input type="text" id="title" v-model="title" required pattern="(^[a-zA-Z0-9]{1,20}$)" title="only letters and numbers"/>
        </div>
       
        <div v-if="shop?.category==='Goods'" class="form-group">

          <span> 
             <label for="price">Price:</label>
        <input type="number" id="price" v-model="price" required >
            
            <label for="quantity">Quantity:</label>
        <input type="number" id="quantity" v-model="quantity" required >
        </span>
        </div>  

      <div v-else  class="form-group">
       <label for="price">Price:</label>
        <input type="number" id="price" v-model="price" required >
        </div>
      
        <div class="form-group">
          <label for="description">Description:</label>
          <textarea id="description" name="description" rows="4" v-model="description"></textarea>
        </div>

        <div class="form-group">
          <label>Upload Images (2):</label>
          <div
            id="dropArea"
            class="upload-area"
            :class="{ highlight: isDragging }"
            @dragover.prevent="handleDragOver"
            @dragleave="handleDragLeave"
            @drop.prevent="handleDrop"
            @click="triggerFileInput"
          >
            <input
              type="file"
              ref="fileInput"
              name="images"
              accept="image/*"
              multiple
              @change="handleFileInputChange"
              style="display: none;"
            />
            <p>Drag & Drop images here or click to select files</p>
          </div>
          <div class="error-message" v-show="fileError">{{ fileError }}</div>
        </div>

        <div class="image-previews" id="imagePreviews">
          <div
            v-for="fileData in imagePreviews"
            :key="fileData.id"
            class="image-preview-item"
          >
            <img :src="fileData.url" :alt="fileData.name" />
            <button class="remove-btn" @click="removeImage(fileData.id)">x</button>
          </div>
        </div>

        <button-a type="submit" :disabled="isSubmitting"><svg width="34px" height="34px" viewBox="0 0 1024 1024" class="icon" version="1.1" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M736.68 435.86a173.773 173.773 0 0 1 172.042 172.038c0.578 44.907-18.093 87.822-48.461 119.698-32.761 34.387-76.991 51.744-123.581 52.343-68.202 0.876-68.284 106.718 0 105.841 152.654-1.964 275.918-125.229 277.883-277.883 1.964-152.664-128.188-275.956-277.883-277.879-68.284-0.878-68.202 104.965 0 105.842zM285.262 779.307A173.773 173.773 0 0 1 113.22 607.266c-0.577-44.909 18.09-87.823 48.461-119.705 32.759-34.386 76.988-51.737 123.58-52.337 68.2-0.877 68.284-106.721 0-105.842C132.605 331.344 9.341 454.607 7.379 607.266 5.417 759.929 135.565 883.225 285.262 885.148c68.284 0.876 68.2-104.965 0-105.841z" fill="#ffffff"></path><path d="M339.68 384.204a173.762 173.762 0 0 1 172.037-172.038c44.908-0.577 87.822 18.092 119.698 48.462 34.388 32.759 51.743 76.985 52.343 123.576 0.877 68.199 106.72 68.284 105.843 0-1.964-152.653-125.231-275.917-277.884-277.879-152.664-1.962-275.954 128.182-277.878 277.879-0.88 68.284 104.964 68.199 105.841 0z" fill="#d11f92"></path><path d="M545.039 473.078c16.542 16.542 16.542 43.356 0 59.896l-122.89 122.895c-16.542 16.538-43.357 16.538-59.896 0-16.542-16.546-16.542-43.362 0-59.899l122.892-122.892c16.537-16.542 43.355-16.542 59.894 0z" fill="#F39A2B"></path><path d="M485.17 473.078c16.537-16.539 43.354-16.539 59.892 0l122.896 122.896c16.538 16.533 16.538 43.354 0 59.896-16.541 16.538-43.361 16.538-59.898 0L485.17 532.979c-16.547-16.543-16.547-43.359 0-59.901z" fill="#F39A2B"></path><path d="M514.045 634.097c23.972 0 43.402 19.433 43.402 43.399v178.086c0 23.968-19.432 43.398-43.402 43.398-23.964 0-43.396-19.432-43.396-43.398V677.496c0.001-23.968 19.433-43.399 43.396-43.399z" fill="#E5594F"></path></g>
        {{ uploadMessage }}
        </svg>
          {{ isSubmitting ? 'Uploading...' : 'Upload' }}
        </button-a>
        <small>saving your photos in your google drive causes small delays</small>
      </form>

    <div :class="['message', uploadMessageClass]" v-show="uploadMessage">{{ uploadMessage }}
      </div>
    </div>
  </div><div v-else-if="!shop.shoplogin" class="alert alert-danger" role="alert">You are not logged in</div>
</template>

<style scoped>
span{
  display:flex;
  margin-inline: 5px;
}
.message {
  margin-top: 20px;
  padding: 10px;
  border-radius: 5px;
  display: block; 
}

.message-info {
  background-color: #d1ecf1;
  color: #0c5460;
  border: 1px solid #bee5eb;
}

.message-success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.message-error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.error-message {
  color: red;
  margin-top: 10px;
 
}

body {
  font-family: Arial, sans-serif;
  margin: 20px;
  background-color: #f4f4f4;
  color: #333;
}

.container {
  max-width: 400px;
  margin: 0 auto;
  background-color: #fff;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

h1 {
  text-align: center;
  color: #0056b3;
  margin-bottom: 30px;
}

.upload-area {
  border: 2px dashed #ccc;
  padding: 30px;
  text-align: center;
  cursor: pointer;
  border-radius: 5px;
  transition: border-color 0.3s ease;
  margin-bottom: 20px;
}
.upload-area.highlight {
  border-color: #007bff;
  background-color: #e9f5ff;
}
.upload-area p {
  margin: 0;
  font-size: 1.1em;
  color: #666;
}
.image-previews {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 20px;
  min-height: 100px;
  border: 1px solid #eee;
  padding: 15px;
  border-radius: 5px;
  background-color: #fafafa;
}
.image-preview-item {
  position: relative;
  width: 150px;
  height: 150px;
  border: 1px solid #ddd;
  border-radius: 5px;
  overflow: hidden;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f0f0;
}

.image-preview-item img {
  max-width: 100%;
  max-height: 100%;
  display: block;
  object-fit: contain;
}

.image-preview-item .remove-btn {
  position: absolute;
  top: 5px;
  right: 5px;
  background-color: rgba(255, 0, 0, 0.7);
  color: white;
  border: none;
  border-radius: 50%;
  width: 25px;
  height: 25px;
  font-size: 1.2em;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  padding-bottom: 2px;
}

.image-preview-item .remove-btn:hover {
  background-color: red;
}

.form-group {
  margin-bottom: 15px;
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

input,
textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}

button[type="submit"] {
  background-color: #007BFF;
  color: white;
  padding: 12px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1.1em;
  width: 100%;
  transition: background-color 0.3s ease;
}

button[type="submit"]:hover {
  background-color: #1fb31a;
}
span{
  display: flex;
}
</style>