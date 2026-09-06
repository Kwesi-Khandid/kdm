import { defineStore } from "pinia";
export const itemStore = defineStore('items',{
    state:()=>({
        itemid : "",
        itemname : "",
        itemprice : "",
        quantity : "",
        shopid : "",
        itemimage : "",
        cloudinary : "",
        itemimage2 : "",
        cloudinary2: "",
        description: ""

    }),

    actions:{ 
        setItems(data){
            this.itemid = data.itemid,
            this.itemname = data.itemname,
            this.itemprice = data.itemprice,
            this.quantity = data.quantity,
            this.shopid = data.shopid,
            this.itemimage = data.itemimage,
            this.cloudinary = data.cloudinary,
            this.itemimage2 = data.itemimage2,
            this.cloudinary2 = data.cloudinary2,
            this.description = data.description
        },

       clearItems(){
        this.itemid= "",
        this.itemname= "",
        this.itemprice = "",
        this.quantity = "",
        this.shopid = "",
        this.itemimage = "",
        this.cloudinary= "",
        this.itemimage2 = "",
        this.cloudinary2 = "",
        this.description = ""
       }
    },
    persist: true,
}


)