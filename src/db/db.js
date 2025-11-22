const mongoose = require('mongoose');

async function connectToDB() {
    try{

        await mongoose.connect(process.env.MONGOOSE_URL)
        console.log("connected to db")
    }catch(err){
        console.log(err,"error in connecting to db")
    }
    
}
module.exports = connectToDB;