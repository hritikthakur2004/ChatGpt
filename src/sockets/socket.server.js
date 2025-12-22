const { Server } = require("socket.io");
const cookie = require("cookie")
const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const aiService = require("../service/ai.service")
const messageModel = require("../models/message.model")
const {createMemory , queryMemory } = require("../service/vector.service")



async function initSocketServer(httpServer){
    const io =new Server(httpServer,{})
    

    io.use(async(socket,next)=>{
        const cookies = cookie.parse(socket.handshake.headers?.cookie ||"")

        if(!cookies){
            next(new Error("Authentcation error ! Invalid user "))
        }
        

        try {
            const decoded = jwt.verify(cookies.token,process.env.JWT_SECRET)
            const user = await userModel.findById(decoded.id)
            socket.user = user;
            next()

        } catch (error) {
            next(new Error("Authentication failed ! Invalid Token"))
            
        }
        
    })

    io.on("connection",(socket)=>{
        socket.on("ai-message",async(messagePayload)=>{
            console.log(messagePayload)
            
            
            const message =  await messageModel.create({
              chat:messagePayload.chat,
              user:socket.user._id,
              content:messagePayload.content,
              role:"user"
             })

            const vectors = await aiService.generateVectors(messagePayload.content);
            await createMemory({
            vectors,
            messageId: message._id,
            metadata:{
                chat:messagePayload.chat,
                user:socket.user._id,
                text:messagePayload.content
            }

        })
         const memory = await queryMemory({
            queryVectors: vectors,
            limit : 3 ,
            metadata : {}
         })
         console.log(memory)



           const chatHistory = ( await messageModel.find( {
            chat : messagePayload.chat
           }).sort({createdAt:-1}).limit(20).lean()).reverse()
           
            
            const response = await aiService.generateResponse(chatHistory.map(item =>{
            return  {
                role:item.role,
                parts:[{text:item.content}]
            }
           }))
         
            const responseMessage = await messageModel.create({
            chat:messagePayload.chat,
            user:socket.user._id,
            content:response,
            role:"model"
           })


           const responseVector = await aiService.generateVectors(response);

           await createMemory({
            vectors:responseVector,
            messageId : responseMessage._id,
            metadata: {
                 chat: messagePayload.chat,
                 user: socket.user._id,
                 text:response
            }
           })
            socket.emit("ai-response",{
                contents : response,
                chat :messagePayload.chat
            })
        })
    })
}
module.exports=initSocketServer    