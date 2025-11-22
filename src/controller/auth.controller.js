const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const bcrypt = require('bcrypt');

async function registerUser(req,res){
    const {fullName:{firstName,lastName},email,password}= req.body;
    const isuseralreadyExist = await userModel.findOne({email})
    if(isuseralreadyExist){
        res.status(400).send({
            message:"user already exist"
            
        })
    }
    
    const hashedPassword = await bcrypt.hash(password,10);
    const user = await userModel.create({
        fullName:{
            firstName,lastName
        },
        email,
        password:hashedPassword


    })
    
    res.status(201).json({
        message:"user registered succesfully",
        user:{
            email:user.email,
            fullName:user.fullName,
            _id:user._id
        }
    })   
}
async function loginUser(req,res) {
    const{email, password}= req.body;
    const user = await userModel.findOne({
        email
    })
    if(!user){
        res.status(400).json({
            message:"user not found , Invalid email or password"
        })
    }
    const ispassword = await bcrypt.compare(password,user.password);

    const token = jwt.sign({id:user._id},process.env.JWT_SECRET)
    res.cookie("token",token)
    if(ispassword){
       res.status(200).json({  
        message:"login succesfull",
        user:{
            email:user.email,
            fullName:user.fullName,
            _id:user._id
        }
       }) 
    }
    
}
module.exports={registerUser,loginUser}