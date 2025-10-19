import { Service } from 'typedi';
import { AppDataSource } from '../config/data-source';
import Session from '../entities/Session';


@Service()
export class SessionService {
    private sessionRepository = AppDataSource.getRepository(Session);

    findSessionById = async (id: string) => {
        return await this.sessionRepository.findOneByOrFail({ id });
    }

    findSessionByToken = async (token: string) => {
        return await this.sessionRepository.findOneByOrFail({ token });
    }

    createSession = async ({
        userId,
        token,
        expiresAt,
        userAgent,
        ipAddress,
    }: {
        userId: string;
        token: string;
        expiresAt: Date;
        userAgent?: string;
        ipAddress?: string;
    }) => {
        const session = new Session();
        session.userId = userId;
        session.token = token;
        session.expiresAt = expiresAt;
        session.userAgent = userAgent || '';
        session.ipAddress = ipAddress || '';
        return await this.sessionRepository.save(session);
    };

    updateSession = async (session: Session) => {
        return await this.sessionRepository.save(session);
    };

    removeSession = async (id: string) => {
        return await this.sessionRepository.delete({ id });
    };
}
