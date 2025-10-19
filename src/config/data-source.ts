import { DataSource } from 'typeorm';
import typeormConfig from './typeorm.config';

const databaseConfig: any = typeormConfig;

export const AppDataSource = new DataSource(databaseConfig);
