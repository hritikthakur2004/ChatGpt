const userChatModel = require("../models/chat.model");


async function createChat(req,res){
    const {title}= req.body;
    const user = req.user;
   try{
    if(!user){
        return res.status(401).json({
            message:"Unauthorized user"
        })  
    }
   }catch(err){
    return res.status(500).json({
        message:"Internal server error"
    })
   }

    const chatuser = await userChatModel.create({
       user:user._id,
       title
    })
    res.status(201).json({
         message: "chat created succesfully",
         user:{userId:user._id, email:user.email},
         chat:{
            _id:chatuser._id,
            title:chatuser.title,
            lastActivity:chatuser.lastActivity,
            user:chatuser.user

         }
    })
}
module.exports={createChat}

