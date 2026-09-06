<template>
    <button class="button">
        <slot></slot>
    </button>
    
</template>

<style scoped>
.button {
  background-color:   #7700ff;
  color: white; 
  padding: 10px 20px;
  font-size: 16px;
  font-weight: bold;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s, transform 0.2s;
}

.button:hover {
  background-color: rgb(34, 253, 14);
  transform: scale(1.05); 
}

.button:active {
  background-color:  #7700ff;
  transform: scale(0.95); 
}

</style>