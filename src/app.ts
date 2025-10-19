import cookieParser from 'cookie-parser';
import express from 'express';
import session from 'express-session';
import path from 'path';
import { createExpressServer, useContainer } from 'routing-controllers';
import { Container } from 'typedi';
import { DataSource } from 'typeorm';
import { AppDataSource } from './config/data-source';
// import errorMiddleware from './middlewares/error.middleware';

useContainer(Container);

const app = createExpressServer({
    routePrefix: '/api',
    controllers: [path.join(__dirname, '/controllers/**/*.{js,ts}')],
    middlewares: [path.join(__dirname, '/middlewares/**/*.{js,ts}')],
    defaultErrorHandler: false,
    validation: true,
    development: true,
});

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cookieParser());
app.use(
    session({
        secret: process.env.SESSION_SECRET as string,
        resave: false,
        saveUninitialized: true,
        cookie: { secure: true },
    })
);

// Initialize Database and Start Server
AppDataSource.initialize()
    .then(() => {
        Container.set(DataSource, AppDataSource);
        console.log('Data Source has been initialized!');
    })
    .catch((err) => {
        console.error('Error during Data Source initialization:', err);
    });

export default app;
