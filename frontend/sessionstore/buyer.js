import { defineStore } from "pinia";

export const buyerStore = defineStore('buyer', {
  state: () => ({
    email: '',
    contact: '',
    buyerlocation : '',
    buyername : '',
    buyerloggedIn: false,
  }),

  actions: {
    setBuyer(data) {
      this.email = data.email;
      this.contact = data.contact;
      this.buyerlocation= data.buyerlocation
      this.buyername = data.buyername
      this.buyerloggedIn = true;
    },

    logout() {
      this.email = '';
      this.contact = '';
      this.buyerlocation = '',
      this.buyername = '',
      this.buyerloggedIn = false;
    }
  },

 persist:true,
});
