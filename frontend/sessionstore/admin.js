import { defineStore } from "pinia";

export const adminStore= defineStore('admin', {
  state: () => ({
    adminLoggedIn: false,
  }),

  actions: {
    setAdmin(data) {
      this.adminLoggedIn = true;
    },

    logout() {
      this.adminLoggedIn = false;
    }
  },

 persist:true,
});
