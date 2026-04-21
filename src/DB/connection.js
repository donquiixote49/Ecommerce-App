import mongoose from "mongoose"

export const connectDB = async ()=>{
    mongoose.connect(process.env.MONGO_URI).then(()=>{
        console.log(`Database is connected successfully`)
        
    }).catch((err)=>{
        console.log(`something went wrong ${err.message}`);
        
    })
}