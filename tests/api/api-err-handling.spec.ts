import { expect, test } from "../../src/fixtures/test-fixtures";
import { AuthManager } from "../../src/api/AuthManager";
import { BaseApiClient } from '../../src/api/BaseApiClient';
import { getEnvironment } from "../../src/config/environment";

const environment = getEnvironment();

test('Should throw an error when API returns an unexpected HTTP status', async ({logger}) =>{
    let authCallCount = 0;
    let apiCallCount = 0;
    
    const mockRequest = {
        post: async () => {
            authCallCount++;

            return {
                ok: () => true,
                status: () => 200,
                json: async () => ({
                    accessToken: 'test-access-token',
                    refreshToken: 'test-refresh-token'
                })
            }
        },
        fetch: async (url: string, options: any) => {
            apiCallCount++;

            logger.info(`Request URL: ${url}`);            

            return {
                status: () => 404,
                ok: () => false
            };
        }
    }as any;

    const authManager = new AuthManager(
        mockRequest,
        logger,
        'https://dummy-auth-server.com',
        'test-user',
        'test-password',
        environment.apiTimeout
    );

    const apiClient = new BaseApiClient(
        mockRequest,
        logger,
        'https://dummy-api-server.com',
        authManager,
        environment.apiTimeout
    );    

    await expect(apiClient.get('/users/99999')).rejects.toThrow();

    expect(authCallCount).toBe(1);
    expect(apiCallCount).toBe(1);    
});



test('Should not throw an error when the expected HTTP status is returned.', async ({logger}) =>{
    let authCallCount = 0;
    let apiCallCount = 0;
    
    const mockRequest = {
        post: async () => {
            authCallCount++;

            return {
                ok: () => true,
                status: () => 200,
                json: async () => ({
                    accessToken: 'test-access-token',
                    refreshToken: 'test-refresh-token'
                })
            }
        },
        fetch: async (url: string, options: any) => {
            apiCallCount++;

            logger.info(`Request URL: ${url}`);            

            return {
                status: () => 404,
                ok: () => false
            };
        }
    }as any;

    const authManager = new AuthManager(
        mockRequest,
        logger,
        'https://dummy-auth-server.com',
        'test-user',
        'test-password',
        environment.apiTimeout
    );

    const apiClient = new BaseApiClient(
        mockRequest,
        logger,
        'https://dummy-api-server.com',
        authManager,
        environment.apiTimeout
    );    

    const response = await apiClient.get('/users/99999', 404);
    expect(response.status()).toBe(404);

    expect(authCallCount).toBe(1);
    expect(apiCallCount).toBe(1);
    
});

test('Should throw an error when the actual HTTP status differs from the expected status.', async ({logger}) =>{
    let authCallCount = 0;
    let apiCallCount = 0;
    
    const mockRequest = {
        post: async () => {
            authCallCount++;

            return {
                ok: () => true,
                status: () => 200,
                json: async () => ({
                    accessToken: 'test-access-token',
                    refreshToken: 'test-refresh-token'
                })
            }
        },
        fetch: async (url: string, options: any) => {
            apiCallCount++;

            logger.info(`Request URL: ${url}`);            

            return {
                status: () => 500,
                ok: () => false
            };
        }
    }as any;

    const authManager = new AuthManager(
        mockRequest,
        logger,
        'https://dummy-auth-server.com',
        'test-user',
        'test-password',
        environment.apiTimeout
    );

    const apiClient = new BaseApiClient(
        mockRequest,
        logger,
        'https://dummy-api-server.com',
        authManager,
        environment.apiTimeout
    );    

    await expect(apiClient.get('/users/99999', 404)).rejects.toThrow('Actual Status: 500')

    expect(authCallCount).toBe(1);
    expect(apiCallCount).toBe(1);
    
})


test('Should propagate an error when a network failure occurs.', async ({logger}) =>{
    let authCallCount = 0;
    let apiCallCount = 0;
    
    const mockRequest = {
        post: async () => {
            authCallCount++;

            return {
                ok: () => true,
                status: () => 200,
                json: async () => ({
                    accessToken: 'test-access-token',
                    refreshToken: 'test-refresh-token'
                })
            }
        },
        fetch: async (url: string, options: any) => {
            apiCallCount++;

            logger.info(`Request URL: ${url}`);            

            throw new Error('Network connection failed');
        }
    }as any;

    const authManager = new AuthManager(
        mockRequest,
        logger,
        'https://dummy-auth-server.com',
        'test-user',
        'test-password',
        environment.apiTimeout
    );

    const apiClient = new BaseApiClient(
        mockRequest,
        logger,
        'https://dummy-api-server.com',
        authManager,
        environment.apiTimeout
    );    

    await expect(apiClient.get('/users')).rejects.toThrow('Network connection failed')

    expect(authCallCount).toBe(1);
    expect(apiCallCount).toBe(1);
    
})


test('Should propagate an error when a network timeout occurs', async ({logger}) =>{
    let authCallCount = 0;
    let apiCallCount = 0;
    let capturedTimeout: number | undefined;

    const mockRequest = {
        post: async () => {
            authCallCount++;

            return {
                ok: () => true,
                status: () => 200,
                json: async () => ({
                    accessToken: 'test-access-token',
                    refreshToken: 'test-refresh-token'
                })
            }
        },
        fetch: async (url: string, options: any) => {
            apiCallCount++;
            capturedTimeout = options.timeout;

            logger.info(`Request URL: ${url}`);            

            throw new Error('Network timed out');            
        }
        
    }as any;    

    const authManager = new AuthManager(
        mockRequest,
        logger,
        'https://dummy-auth-server.com',
        'test-user',
        'test-password',
        environment.apiTimeout
    );

    const apiClient = new BaseApiClient(
        mockRequest,
        logger,
        'https://dummy-api-server.com',
        authManager,
        environment.apiTimeout
    );    

    await expect(apiClient.get('/users'), 'API request should propagate the network timeout error').rejects.toThrow('Network timed out')

    expect(authCallCount,'Authentication should be called exactly once').toBe(1);
    expect(apiCallCount, 'API request should be attempted exactly once').toBe(1);
    expect(capturedTimeout, 'API request should use the configured timeout').toBe(environment.apiTimeout);
})