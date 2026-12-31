import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

export interface EnvironmentConfig {
    name: string;
    baseURL: string;
    apiBaseURL: string;
    authBaseURL: string;
    username: string;
    password: string;
    apiUsername: string;
    apiPassword: string;
    apiTimeout:number;
}

export function getEnvironment(): EnvironmentConfig {

    // Read TEST_ENV from environment variable
    const environmentName = process.env.TEST_ENV || 'dev';

    // Build path to environment file based on the actual project structure
    const envFilePath = path.resolve(
        __dirname,
        '../environments',
        `${environmentName}.env`
    );

    // Check if environment file exists
    if (!fs.existsSync(envFilePath)) {
        throw new Error(
            `Environment file not found: ${envFilePath}\n` +
            `Valid environments: dev, uat, prod`
        );
    }

    // Load .env file
    const envConfig = dotenv.config({
        path: envFilePath,
        override: true
    });

    if (envConfig.error) {
        throw new Error(
            `Failed to load environment file: ${envFilePath}\n` +
            envConfig.error.message
        );
    }

    // Convert and validate the API timeout before creating the configuration.
    const apiTimeout = Number(getRequiredValue(process.env.API_TIMEOUT, 'API_TIMEOUT'));

    if(!Number.isFinite(apiTimeout) || apiTimeout <=0){
        throw new Error('API_TIMEOUT must be a valid positive number');
    }

    // Return the loaded environment settings for use across the framework.
    return {
        name: environmentName,
        baseURL: getRequiredValue(process.env.BASE_URL, 'BASE_URL'),
        apiBaseURL: getRequiredValue(process.env.API_BASE_URL, 'API_BASE_URL'),
        authBaseURL: getRequiredValue(process.env.AUTH_BASE_URL, 'AUTH_BASE_URL'),
        username: getRequiredValue(process.env.USER_NAME, 'USER_NAME'),
        password: getRequiredValue(process.env.PASSWORD, 'PASSWORD'),
        apiUsername: getRequiredValue(process.env.API_USER_NAME, 'API_USER_NAME'),
        apiPassword: getRequiredValue(process.env.API_PASSWORD, 'API_PASSWORD'),
        apiTimeout
    };
}

function getRequiredValue(value: string | undefined, variableName: string): string {
if(!value) {
    throw new Error(`Required configuration '${variableName}' is missing.`);
}
return value;
}