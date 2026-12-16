import type { APIRequestContext, APIResponse } from '@playwright/test';
import { Logger } from '../utilities/Logger';
import { AuthManager } from './AuthManager';

export class BaseApiClient {

    private request: APIRequestContext;
    private logger: Logger;
    private baseURL: string;
    private authManager: AuthManager;

    constructor(request: APIRequestContext, logger: Logger, baseURL: string, authManager: AuthManager) {
        this.request = request;
        this.logger = logger;
        this.baseURL = baseURL;
        this.authManager = authManager;
    }

    async get(endpoint: string): Promise<APIResponse> {
        return this.sendRequest('GET', endpoint);
    };


    async post<T>(endpoint: string, requestBody: T ): Promise<APIResponse>{        
        return this.sendRequest('POST', endpoint, requestBody);
    };


    async put<T>(endpoint: string, requestBody: T): Promise<APIResponse>{        
        return this.sendRequest('PUT', endpoint, requestBody);
    };


    async patch<T>(endpoint: string, requestBody: T): Promise<APIResponse>{
        return this.sendRequest('PATCH', endpoint, requestBody);
    };


    async delete(endpoint: string): Promise<APIResponse>{
        return this.sendRequest('DELETE', endpoint);
    };

    private async sendRequest(
        method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
        endpoint: string,
        requestBody?: unknown 
    ): Promise<APIResponse>{

        const url = new URL(endpoint, this.baseURL).toString();

        this.logger.info(`Sending ${method} request to ${url}`);

        //Get Access token
        const token = await this.authManager.getAccessToken();
        const headers = {
            Authorization: `Bearer ${token}`
        };

        const response = await this.request.fetch(url, {
            method: method,
            headers: headers,
            data: requestBody
        });

        this.logger.info(`${method} response status: ${response.status()}`);

        return response;
    };
}