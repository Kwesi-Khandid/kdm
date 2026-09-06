import { defineStore } from "pinia";
export const shopStore = defineStore('shop',{
    state:()=>({
        shopname: '',
        category: '',
        shoplogin: true,
        shopid : '',
        sellerid:'',
        paymentoption:'',
    }),

    actions:{
        setShop(data){
            this.shopname = data.shopname,
            this.category = data.category,
            this.shopid = data.shopid,
            this.sellerid = data.sellerid,
            this.paymentoption= data.paymentoption,
            this.shoplogin = true
        },

        logout(){
            this.shopname = '';
            this.category = '';
            this.shopid = ''
            this.sellerid = '';
            this.paymentoption= '';
            this.shoplogin = false;
    }
    },
    persist : true,
}
)