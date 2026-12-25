import { test, expect } from '../../src/fixtures/test-fixtures';
import { AuthManager } from "../../src/api/AuthManager";
import { getEnvironment } from '../../src/config/environment';
import { BaseApiClient } from '../../src/api/BaseApiClient';


const environment = getEnvironment();

test('should generate access and refresh token.', async ({request, logger}) => {

    const authManager = new AuthManager(
        request,
        logger,
        environment.authBaseURL,
        environment.apiUsername,
        environment.apiPassword,
        environment.apiTimeout
    );

    const tokenResponse = await authManager.generateToken();

    expect(tokenResponse.accessToken).toBeTruthy();
    expect(tokenResponse.refreshToken).toBeTruthy();

})



test('should use cached access token', async ({logger}) => {
    let apiCallCount = 0;

    const mockRequest = {
        post: async () => {
            apiCallCount++;

            return {
                ok: () => true,
                status: () => 200,
                json: async () => ({
                    accessToken: 'test-access-token',
                    refreshToken: 'test-refresh-token'
                })
            };
        }
    } as any;

    const authManager = new AuthManager(
        mockRequest, logger, 'https://dummy-auth-server.com', 'test-user', 'test-password', environment.apiTimeout
    );

    const token1 = await authManager.getAccessToken();
    const token2 = await authManager.getAccessToken();

    expect(token1).toBe('test-access-token');
    expect(token2).toBe('test-access-token');

    expect(apiCallCount).toBe(1);
});


test('should generate a new token when existing token is expiring soon', async ({logger}) =>{
    let apiCallCount = 0;
    let mockCurrentTime = new Date('2026-12-14T10:00:00').getTime();

    const originalDateNow = Date.now;

    Date.now = () => mockCurrentTime;

    try{
        const mockRequest = {
            post: async () => {
                apiCallCount ++;

                return {
                    ok: () => true,
                    status: () => 200,
                    json: async () => ({
                        accessToken: `test-access-token-${apiCallCount}`,
                        refreshToken: `test-refresh-token-${apiCallCount}`
                    })
                };
            }
        } as any;

        const authManager = new AuthManager(
            mockRequest, logger, 'https://dummy-auth-server.com', 'test-user', 'test-password', environment.apiTimeout
        );

        //Generate tokenA at 10 AM
        const tokenA = await authManager.getAccessToken();

        expect(tokenA).toBe('test-access-token-1');
        expect(apiCallCount).toBe(1);

        //Advance time to 10:28 AM
        mockCurrentTime += 28 * 60 * 1000

        const tokenAt1028 = await authManager.getAccessToken();

        expect(tokenAt1028).toBe('test-access-token-1');
        expect(apiCallCount).toBe(1);

        //Advance time to 10:29 AM
        mockCurrentTime += 1 * 60 * 1000

        const tokenAt1029 = await authManager.getAccessToken();

        expect(tokenAt1029).toBe('test-access-token-2');
        expect(apiCallCount).toBe(2);

    }finally{
        Date.now = originalDateNow;
    }
})


test('should attach token to outgoing HTTP requests', async ({logger}) =>{
    let authCallCount = 0;
    let apiCallCount = 0;
    let capturedHeaders: any[] = [];
    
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
            capturedHeaders.push(options.headers);

            return {
                status: () => 200,
                ok: () => true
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

    await Promise.all([
        apiClient.get('/users'),
        apiClient.get('/products'),
        apiClient.get('/orders'),
        apiClient.get('/customers'),
        apiClient.get('/payments')
    ]);

    expect(authCallCount).toBe(1);
    expect(apiCallCount).toBe(5);
    expect(capturedHeaders.length).toBe(5);

    expect(capturedHeaders[0].Authorization).toBe('Bearer test-access-token');
    expect(capturedHeaders[1].Authorization).toBe('Bearer test-access-token');
});


test('If token generation fails while five concurrent requests are waiting', async ({logger}) =>{
    let authCallCount = 0;
    let apiCallCount = 0;
    let capturedHeaders: any[] = [];

    const mockRequest = {
        post: async () => {
            authCallCount++;

            return {
                ok: () => false,
                status: () => 500,
                json: async () => ({
                    accessToken: 'test-access-token',
                    refreshToken: 'test-refresh-token'
                })
            }
        },
        fetch: async (url: string, options: any) => {
            apiCallCount++;

            logger.info(`Request URL: ${url}`);
            capturedHeaders.push(options.headers);

            return {
                status: () => 200,
                ok: () => true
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

    const results = await Promise.allSettled([
        apiClient.get('/users'),
        apiClient.get('/products'),
        apiClient.get('/orders'),
        apiClient.get('/customers'),
        apiClient.get('/payments')
    ]);

    expect(authCallCount).toBe(1);
    expect(apiCallCount).toBe(0);
    expect(capturedHeaders.length).toBe(0);

    expect(results).toHaveLength(5);
    expect(results.every(result => result.status === 'rejected')).toBe(true);
});


test('If token generation fails remaining subsequent request attempt the authentication', async ({logger}) =>{
    let authCallCount = 0;
    let apiCallCount = 0;
    let capturedHeaders: any[] = [];

    const mockRequest = {
        post: async () => {
            authCallCount++;

            if(authCallCount === 1){
                return {
                    ok: () => false,
                    status: () => 500,
                    json: async () => ({})
                };
            }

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
            capturedHeaders.push(options.headers);

            return {
                status: () => 200,
                ok: () => true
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

    const results = await Promise.allSettled([
        apiClient.get('/users'),
        apiClient.get('/products'),
        apiClient.get('/orders'),
        apiClient.get('/customers'),
        apiClient.get('/payments')
    ]);

    expect(authCallCount).toBe(1);
    expect(apiCallCount).toBe(0);
    expect(capturedHeaders.length).toBe(0);

    expect(results).toHaveLength(5);
    expect(results.every(result => result.status === 'rejected')).toBe(true);

    //Now trigger another API request
    const response = await apiClient.get('/users');

    expect(authCallCount).toBe(2);
    expect(apiCallCount).toBe(1);
    expect(capturedHeaders).toHaveLength(1);

    expect(capturedHeaders[0].Authorization).toBe('Bearer test-access-token');
})


