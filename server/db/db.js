const { default: mongoose } = require("mongoose");

const connectDB = async () => {
    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log("Database connected Successfully")
    } catch(error) {
        console.log("Database Connection error", error);
    }
}

module.exports = connectDB