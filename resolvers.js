import bcrypt from 'bcrypt'
import { GraphQLError } from 'graphql';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;
export const resolvers = {
    Query: {
        hello: () => 'Hello World !',
        books: async (parent, { genre, limit = 10, skip = 0 }, { models }) => {
            const filter = genre ? { genre } : {};
            return models.Book.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit);
        },
        book: async (parent, { id }, { models }) => {
            return models.Book.findById(id);
        },
        me: async (parent, args, { user, models }) => {
            if (!user) {
                throw new GraphQLError("You must be logged in", {
                    extensions: { code: 'UNAUTHENTICATED' }
                })
            }
            return user.populate("books")
        },
        myBooks: async (parent, args, { user, models }) => {
            if (!user) {
                throw new GraphQLError("You must be logged in", {
                    extensions: { code: 'UNAUTHENTICATED' }
                });
            }
            return models.Book.find({ author: user._id })
                .sort({ createdAt: -1 });
        },

    },
    Mutation: {
        addBook: async (parent, { input }, { user, models }) => {
            if (!user) {
                throw new GraphQLError("You must be logged in", {
                    extensions: { code: 'UNAUTHENTICATED' }
                });
            }
            const { title, pages } = input;
            return models.Book.create({ title, pages, author: user.id });
        },
        signup: async (parent, { input }, { models }) => {
            try {
                const hashedPassword = await bcrypt.hash(input.password, 8);
                await models.User.create({ name: input.name, email: input.email, password: hashedPassword });
                return "User Signed up successfully";
            } catch (error) {
                if (error.code === 11000) {
                    throw new GraphQLError("Email already is in use", {
                        extensions: { code: 'BAD_USER_INPUT' }
                    });
                }
                throw error;
            }
        },
        login: async (parent, { input }, { models }) => {
            const { email, password } = input;
            const user = await models.User.findOne({ email })
            const isCredentialsOk = user && (await bcrypt.compare(password, user.password));
            if (!isCredentialsOk) {
                throw new GraphQLError('invalid username or password')
            }
            const token = jwt.sign({ user: user.id }, JWT_SECRET);
            return { token }
        },
        updateBook: async (parent, { input }, { user, models }) => {
            if (!user) {
                throw new GraphQLError("You must be logged in", {
                    extensions: { code: 'UNAUTHENTICATED' }
                });
            }

            const { id, ...fields } = input;
            const book = await models.Book.findById(id);
            if (!book) {
                throw new GraphQLError("Book not found", {
                    extensions: { code: 'NOT_FOUND' }
                });
            }

            if (book.author.toString() !== user.id.toString()) {
                throw new GraphQLError("Not authorized", {
                    extensions: { code: 'FORBIDDEN' }
                });
            }

            Object.assign(book, fields);
            await book.save();
            return book;
        },
        deleteBook: async (parent, { id }, { user, models }) => {
            if (!user) {
                throw new GraphQLError("You must be logged in", {
                    extensions: { code: 'UNAUTHENTICATED' }
                });
            }

            const book = await models.Book.findById(id);
            if (!book) {
                throw new GraphQLError("Book not found", {
                    extensions: { code: 'NOT_FOUND' }
                });
            }

            if (book.author.toString() !== user.id.toString()) {
                throw new GraphQLError("Not authorized", {
                    extensions: { code: 'FORBIDDEN' }
                });
            }

            await models.Book.findByIdAndDelete(id);
            return "Book deleted successfully";
        }
    },
     Book: {
        author: async (book, args, { userLoader }) => {
            console.log(`[Book.author] fetching author for book: "${book.title}" (authorId: ${book.author})`);
            return userLoader.load(book.author.toString());
        }
    }
}
