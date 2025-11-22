const jwt = require("jsonwebtoken")
const userModel = require("../models/user.model")

async function authUser(req,res,next) {
    const {token} = req.cookies;
    if(!token){
        return res.status(401).json({
            message:"Unauthorized user , No token found"
        })
    }
    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.id)
        req.user = user;
        console.log("Authenticated user:", user); 
        next();
    }catch(err){
        return res.status(401).json({
            message:"Invalid user "
        })
    }
    
}
module.exports = {authUser}
