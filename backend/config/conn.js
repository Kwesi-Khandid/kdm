require("dotenv").config({path:"../"})
const {Pool} = require('pg');

const db = new Pool({
    host: process.env.DBHOST,
    user: process.env.DBUSER,
    port:process.env.DBPORT,
    password : process.env.DBPASSWORD,
    database : process.env.DBNAME,
    connectionTimeoutMillis:5000, 
     idleTimeoutMillis: 10000,
    max : 10,
    ssl: {
        rejectUnauthorized: false
    },

});

module.exports={db};
