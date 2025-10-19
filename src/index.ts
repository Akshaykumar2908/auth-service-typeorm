import debug from 'debug';
import dotenv from 'dotenv';
import 'reflect-metadata';
import app from './app';

dotenv.config();

const log = debug("app:routes");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    printRoutes(app);
    console.log(`Server is running on port ${PORT}`);
});

// Function to print the loaded routes
function printRoutes(app: any) {
    // Access the express router and list all the routes
    const router = app._router; // Express router
    const routes = router.stack
        .filter((layer: any) => layer.route)  // Filter layers with routes
        .map((layer: any) => {
            const methods = Object.keys(layer.route.methods).join(", ");
            return `${methods} ${layer.route.path}`; // Format: methods path
        });

    // Print the routes using the debug logger
    log("Loaded Routes:");
    routes.forEach((route: string) => {
        log(route);
    });
}
