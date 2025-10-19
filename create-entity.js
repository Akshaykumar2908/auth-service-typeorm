import { execSync } from 'child_process';
const entityName = process.argv[2];

if (!entityName) {
    console.error('Error: You must provide a entity name.');
    process.exit(1);
}

const command = `typeorm-ts-node-commonjs entity:create src/entities/${entityName}`;

try {
    execSync(command, { stdio: 'inherit' });
    console.log(`Entity ${entityName} created successfully.`);
} catch (error) {
    console.error('Error creating entity:', error.message);
    process.exit(1);
}
