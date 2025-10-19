import { execSync } from 'child_process';
const subscriberName = process.argv[2];

if (!subscriberName) {
    console.error('Error: You must provide a subscriber name.');
    process.exit(1);
}

const command = `typeorm-ts-node-commonjs subscriber:create src/subscribers/${subscriberName}`;

try {
    execSync(command, { stdio: 'inherit' });
    console.log(`Subscriber ${subscriberName} created successfully.`);
} catch (error) {
    console.error('Error creating subscriber:', error.message);
    process.exit(1);
}
