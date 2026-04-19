import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { expressMiddleware } from '@apollo/server/express4'
import { ApolloServer } from '@apollo/server';
import {connectToDB,models} from './db.js'
import { resolvers } from './resolvers.js';
import { typeDefs } from './schema.js';
import { GraphQLError } from 'graphql';
import jwt from 'jsonwebtoken';


const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    console.error("JWT_SECRET is not defined in .env file");
    process.exit(1);
}

await connectToDB();

const apollo = new ApolloServer({
    typeDefs:typeDefs,
    resolvers:resolvers
})
await apollo.start()


const app = express();

app.use(cors())

app.use(express.json());
app.use(express.urlencoded({extended: true}))

const getUserFromRequest = async (req,models)=>{
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }

    try{
        const token = authHeader.slice(7);
        const Response =  await jwt.verify(token,JWT_SECRET);
        const user = await models.User.findById(Response.user);
        return user
    }catch(err){
        return null
    }

}

app.use('/graphql',expressMiddleware(apollo,{
    context: async({req})=>{
        const user = await getUserFromRequest(req, models)
        return {req,models,user}
    }
}))
app.listen(5000,()=>{
    console.log("Apollo Server connected on http://localhost:5000/graphql")
})