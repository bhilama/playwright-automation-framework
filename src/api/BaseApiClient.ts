import type { APIRequestContext, APIResponse } from '@playwright/test';
import { Logger } from '../utilities/Logger';
import { AuthManager } from './AuthManager';
import { error } from 'node:console';

export class BaseApiClient {

    private request: APIRequestContext;
    private logger: Logger;
    private baseURL: string;
    private authManager: AuthManager;
    private apiTimeout: number

    constructor(request: APIRequestContext, logger: Logger, baseURL: string, authManager: AuthManager, apiTimeout: number) {
        this.request = request;
        this.logger = logger;
        this.baseURL = baseURL;
        this.authManager = authManager;
        this.apiTimeout = apiTimeout;
    }

    async get(endpoint: string, expectedStatus?: number): Promise<APIResponse> {
        // Send a GET request with no request body.
        return this.sendRequest('GET', endpoint, undefined, expectedStatus);
    };


    async post<T>(endpoint: string, requestBody: T, expectedStatus?: number): Promise<APIResponse>{        
        // Send a POST request with a JSON-compatible body.
        return this.sendRequest('POST', endpoint, requestBody, expectedStatus);
    };


    async put<T>(endpoint: string, requestBody: T, expectedStatus?: number): Promise<APIResponse>{        
        // Send a PUT request with a JSON-compatible body.
        return this.sendRequest('PUT', endpoint, requestBody, expectedStatus);
    };


    async patch<T>(endpoint: string, requestBody: T, expectedStatus?: number): Promise<APIResponse>{
        // Send a PATCH request with a JSON-compatible body.
        return this.sendRequest('PATCH', endpoint, requestBody, expectedStatus);
    };


    async delete(endpoint: string, expectedStatus?: number): Promise<APIResponse>{
        // Send a DELETE request with no request body.
        return this.sendRequest('DELETE', endpoint, undefined, expectedStatus);
    };

    private async sendRequest(
        method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
        endpoint: string,
        requestBody?: unknown,
        expectedStatus?: number 
    ): Promise<APIResponse>{

        const url = new URL(endpoint, this.baseURL).toString();

        this.logger.info(`Sending ${method} request to ${url}`);

        // Add authentication before sending the API request.
        const token = await this.authManager.getAccessToken();
        const headers = {
            Authorization: `Bearer ${token}`
        };

        let response: APIResponse;

        try{
        // Send the request and surface network failures with the request details.
        response = await this.request.fetch(url, {
            method: method,
            headers: headers,
            data: requestBody,
            timeout: this.apiTimeout
        });

            }catch(err){
            const errorMessage = err instanceof Error
            ? err.message
            : String(err);

            this.logger.error(`Network exception during ${method} ${url}: ${errorMessage}`);
            throw err;     
        }

        this.logger.info(`${method} response status: ${response.status()}`);

        // Validate the exact status or accept any successful status by default.
        if(expectedStatus !== undefined && response.status() !== expectedStatus){            
            throw new Error(`API request failed. Method: ${method}, URL: ${url}, Actual Status: ${response.status()}`);            
        }
        if(expectedStatus === undefined && (response.status() < 200 || response.status() >= 300)){
            throw new Error(`API request failed. Method: ${method}, URL: ${url}, Actual Status: ${response.status()}`);
        }        
        return response;        
    }
}