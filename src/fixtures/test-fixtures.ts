import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { BaseApiClient } from '../api/BaseApiClient';
import { AuthManager } from '../api/AuthManager';
import { Logger } from '../utilities/Logger';
import { getEnvironment } from '../config/environment';
import { ResponseValidator } from '../utilities/ResponseValidator';

const environment = getEnvironment();


// Define the custom fixtures available to tests.
type TestFixtures = {
    loginPage: LoginPage;
    dashboardPage: DashboardPage;
    testLifeCycle: void;
    logger: Logger;
    apiClient: BaseApiClient;
    validator: ResponseValidator;
};

export const test = base.extend<TestFixtures>({
    // Create a login page object for UI tests.
    loginPage: async ({page, logger}, use) =>{
        const loginPage = new LoginPage(page, logger);

        await use(loginPage);
    },

    // Create a dashboard page object for UI tests.
    dashboardPage: async ({page, logger}, use) =>{
        const dashboardPage = new DashboardPage(page, logger);
        
        await use(dashboardPage);
    },

    // Create a shared logger instance for each test.
    logger: async ({}, use) => {
        const logger = new Logger();

        await use(logger);
    },

    // Build an authenticated API client using environment settings.
    apiClient: async ({request, logger}, use) => {
        // Create the authentication manager used to obtain API tokens.
        const authManager = new AuthManager(
            request,
            logger,
            environment.authBaseURL,
            environment.apiUsername,
            environment.apiPassword,
            environment.apiTimeout
        )


        const apiClient = new BaseApiClient(request, logger, environment.apiBaseURL, authManager, environment.apiTimeout);

        await use(apiClient);
    },


    // Provide response validation helpers to tests.
    validator: async ({}, use) => await use(new ResponseValidator()),

    // Automatically log test start and final status.
    testLifeCycle: [async ({logger}, use, testInfo) => {
        const testName = testInfo.title;

        logger.info(`Test execution started: ${testName}`);

        try{
            await use();
        }
        finally{
            if(testInfo.status === 'passed'){
                logger.info(`Test execution passed: ${testName}`);
            }
            else{
                logger.error(`Test execution ${testInfo.status}: ${testName}`);
            }
        }
    }, {auto:true}],

})

export { expect };