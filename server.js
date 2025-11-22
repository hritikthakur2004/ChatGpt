require('dotenv').config();
const app = require('./src/app')
const connectToDB = require('./src/db/db')
const httpServer = require('http').createServer(app);
const initScoketServer = require('./src/sockets/socket.server')



connectToDB();
initScoketServer( httpServer);

httpServer.listen(3000,()=>{
    console.log("connect to server")
})