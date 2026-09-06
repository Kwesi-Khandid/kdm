const app = require('./app');
const http = require('http');

const port = process.env.PORT || 3001;  //we using any port or 3000

function startServer (app,port=3001) {
    const server = http.createServer(app);
    server.listen(port,"0.0.0.0");
    return server;
}

startServer(app,port);