export const typeDefs = `#graphql 
    enum Genre {
        TECH
        PSYCHOLOGY
        COOKING
    }
    type Book {
        id: ID!,
        title: String,
        pages: Int,
        genre: Genre
        author: User
    }
    type User {
        id: ID,
        name: String,
        email: String,
        books: [Book]
    }
    type Query {
        hello:String
        books(genre: Genre, limit: Int, skip: Int): [Book]
        book(id: ID): Book
        me: User
        myBooks: [Book]
    }
    input AddBookInput {
        title: String!
        pages: Int!
    }
    
    input SignupInput {
        name: String!,
        email: String!,
        password: String!
    }
    input loginInput {
        email:String!,
        password:String!
    }
    type AuthPayload{
        token: String,
    }
    input updateBookInput {
        id: ID!
        title: String
        pages: Int
    }
    type Mutation {
        addBook(input: AddBookInput): Book
        signup(input:SignupInput): String
        login(input: loginInput): AuthPayload
        updateBook(input: updateBookInput): Book
        deleteBook(id: ID!): String
    }

`