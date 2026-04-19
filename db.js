import mongoose from 'mongoose';
import { Book } from './models/Book.js';
import {User} from './models/User.js'
export const connectToDB = async ()=>{
    await mongoose.connect(process.env.MONGODB_URI);

    console.log(" Mongoose Connected successfully")
}

export const models = {Book,User}