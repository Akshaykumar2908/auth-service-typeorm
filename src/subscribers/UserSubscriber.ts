import { Container, Service } from 'typedi';
import { EntitySubscriberInterface, EventSubscriber } from 'typeorm';
import User from '../entities/User';
import { EmailService } from '../services/email.service';

@EventSubscriber()
@Service()
export class UserSubscriber implements EntitySubscriberInterface<User> {
    constructor() { }

    listenTo() {
        return User;
    }

    beforeInsert(event: any) {
        console.log(`BEFORE USER INSERT: `, event.entity);
        // if (event.entity.password) {
        //     event.entity.setPassword();
        // }
    }

    async afterInsert(event: any) {
        const emailService = Container.get(EmailService);
        if (event.entity.emailVerificationToken) {
            await emailService.sendVerificationEmail(
                event.entity.email,
                event.entity.emailVerificationToken
            );
        }
    }

    beforeUpdate(event: any) {
        console.log(`BEFORE USER UPDATED: `, event.entity);
    }

    afterUpdate(event: any) {
        console.log(`AFTER USER UPDATED: `, event.entity);
    }

    beforeRemove(event: any) {
        console.log(`BEFORE USER REMOVED: `, event.entity);
    }

    afterRemove(event: any) {
        console.log(`AFTER USER REMOVED: `, event.entity);
    }
}
