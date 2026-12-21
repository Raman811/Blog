import { connect } from 'mongoose'
import "dotenv/config"

const connectDB = async() => {
    try {
        await connect(process.env.MONGO_URI)
        console.log("Database connected")
    } catch (error) {
        console.log("Error connecting to database: ", error.message)
    }
}

export default connectDB