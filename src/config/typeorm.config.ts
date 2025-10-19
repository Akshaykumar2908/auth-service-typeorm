import dotenv from 'dotenv';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import { PostgresConnectionCredentialsOptions } from 'typeorm/driver/postgres/PostgresConnectionCredentialsOptions';

dotenv.config();

export default {
    type: 'postgres',
    host: process.env.DATABASE_HOST,
    port: +Number(process.env.DATABASE_PORT),
    username: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    synchronize: false,
    logging: true,
    migrationsRun: true,
    entities: ['src/entities/**/*.{ts,js}'],
    migrations: ['src/migrations/**/*.{ts,js}'],
    subscribers: ['src/subscribers/**/*.{ts,js}'],
    seeds: ['src/seeds/**/*{.ts,.js}'],
    factories: ['src/factories/**/*{.ts,.js}'],
    namingStrategy: new SnakeNamingStrategy(),
    applicationName: 'auth-service',
} as PostgresConnectionCredentialsOptions;
