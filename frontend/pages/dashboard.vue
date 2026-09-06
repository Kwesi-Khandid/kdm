<template>
    <div>
      <h1>Welcome to your Dashboard!</h1>
      <p>You are successfully logged in.</p>
      <p>User Data (from Express if fetched):</p>
      <pre>{{ userData }}</pre>
      <button @click="logout">Logout</button>
    </div>
  </template>
  
  <script>
  const config = useRuntimeConfig();
  export default {
    data() {
      return {
        userData: null,
      };
    },
    async created() {
      // Optionally, fetch user data from your Express backend
      try {
        const response = await fetch(`${config.public.API_URL}/api/current_user`);
        const data = await response.json();
        this.userData = data;
      } catch (error) {
        console.error('Error fetching user data:', error);
        this.userData = { error: 'Could not fetch user data.' };
      }
    },
    methods: {
      logout() {
        // Redirect to your Express.js logout route
        window.location.href = `${config.public.API_URL}/auth/logout`;
      },
    },
  };
  </script>
  
  <style scoped>
  div {
    font-family: sans-serif;
    text-align: center;
    margin-top: 50px;
  }
  button {
    padding: 10px 20px;
    background-color: #dc3545; /* Red for logout */
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 16px;
    margin-top: 20px;
  }
  button:hover {
    background-color: #c82333;
  }
  pre {
    background-color: #f4f4f4;
    padding: 15px;
    border-radius: 8px;
    text-align: left;
    margin: 20px auto;
    max-width: 600px;
    overflow-x: auto;
  }
  </style>