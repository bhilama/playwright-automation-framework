import type { APIRequestContext } from '@playwright/test';
import type { AuthTokenResponse } from './models/AuthTokenResponse';
import { Logger } from '../utilities/Logger';

export class AuthManager{
    private request: APIRequestContext;
    private logger: Logger;
    private authBaseURL: string;
    private userName: string;
    private password: string;
    private accessToken?: string;
    private refreshToken?: string;
    private tokenExpiresAt?: number;
    private tokenPromise?: Promise<void>;
    private apiTimeout: number;

    constructor(request: APIRequestContext, logger: Logger, authBaseURL: string, userName: string, password: string, apiTimeout: number){
        this.request = request;
        this.logger = logger;
        this.authBaseURL = authBaseURL;
        this.userName = userName;
        this.password = password;
        this.apiTimeout = apiTimeout;
    }

    async generateToken():Promise<AuthTokenResponse>{
        // Request a new access and refresh token from the authentication endpoint.
        const url = new URL('/auth/login', this.authBaseURL).toString();
        this.logger.info('Generating authentication token');

        const response = await this.request.post(url,
            {
                data: {
                    username: this.userName,
                    password: this.password,
                    expiresInMins: 30
                },
                timeout: this.apiTimeout
            }
        );

        if(!response.ok()){
            throw new Error(`Token generation failed. HTTP Status: ${response.status()}`);
        }

        // Verify the response contains both tokens before storing it.
        const tokenResponse: AuthTokenResponse = await response.json();

        if(!tokenResponse.accessToken || !tokenResponse.refreshToken){
            throw new Error('Authentication response is missing required tokens.');
        }

        this.storeToken(tokenResponse);

        this.logger.info(`Authentication token generated successfully.`);

        return tokenResponse;
    }

    async getAccessToken(): Promise<string>{

        // Refresh the token when missing or close to expiration.
        if (!this.accessToken || this.isTokenExpiringSoon()) {
            // Reuse one in-progress request for concurrent token callers.
            if (!this.tokenPromise) {
                this.tokenPromise = this.generateToken()
                    .then(() => undefined)
                    .finally(() => {
                        this.tokenPromise = undefined;
                    });
            }

            await this.tokenPromise;
        }

        if(!this.accessToken){
            throw new Error('Unable to obtain access token.');
        }
        return this.accessToken;
    }

    private isTokenExpiringSoon(): boolean{
        // Refresh one minute before the estimated expiration time.
        return this.tokenExpiresAt === undefined || Date.now() >= this.tokenExpiresAt - (60 * 1000);
    }

    private storeToken(tokenResponse:AuthTokenResponse ): void{        
        // Tokens are issued with a 30-minute lifetime.
        this.accessToken = tokenResponse.accessToken;
        this.refreshToken = tokenResponse.refreshToken;
        this.tokenExpiresAt = Date.now() + (30 * 60 * 1000);
    }
}