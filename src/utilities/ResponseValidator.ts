export interface FieldValidationRule{
    fieldName: string;
    type: string;
    required: boolean;
    expectedValue?: unknown;
}


export class ResponseValidator{

    // Check required fields, including nested fields and array elements.
    private validateRequiredFields(
        response: Record<string, unknown>,
        rules: FieldValidationRule[]
    ): void{
        for(const rule of rules){ 
            const value = this.getNestedValue(response, rule.fieldName);

            if(rule.required){   
                if(value === null || value === undefined || (typeof value === 'string' && value.trim() === '')){
                    throw new Error(`Required field '${rule.fieldName}' is missing or empty.`);
                }
            }
        }
    }

    // Verify that each field matches the configured JavaScript type.
    private validateDataTypes(
        response: Record<string, unknown>,
        rules: FieldValidationRule[]
    ): void{
        for(const rule of rules){

            const value = this.getNestedValue(response, rule.fieldName);

            if(!rule.required && (value === undefined || value === null)){
                continue;
            }                       

            if( typeof value !== rule.type){
                throw new Error(`Expected type '${rule.type}' for field '${rule.fieldName}', but received '${typeof value}'.`);
            }
        }
    }

    // Compare fields with fixed expected values when a rule provides one.
    private validateExpectedValues(
        response: Record<string, unknown>,
        rules: FieldValidationRule[]
    ): void{

        for(const rule of rules){
            if(rule.expectedValue === undefined){
                continue;
            }

            const value = this.getNestedValue(response, rule.fieldName);

            if(value !== rule.expectedValue){
                throw new Error(`For field '${rule.fieldName}', expected value is '${String(rule.expectedValue)}' but received '${String(value)}'.`);
            }
        }
    }

    // Resolve dotted field paths and numeric array indexes.
    private getNestedValue(response: Record<string, unknown>, fieldPath: string): unknown{
        const parts = fieldPath.split('.');
        let value: unknown = response;

        for(const part of parts){
            
           if(value === null || typeof value !== 'object'){
            return undefined;
           }

           if(Array.isArray(value)){
            const index = Number(part);

            if(
                !Number.isInteger(index) ||
                index < 0 ||
                index >= value.length
            ){
                return undefined;
            }

            value = value[index];
           }else{

            if(!(part in value)){
                return undefined;
            }
            value = (value as Record<string, unknown>)[part]; 
           }                      
        }

        return value;
    }


    validateResponse(
        response: Record<string, unknown>,
        rules: FieldValidationRule[]
    ): void{
        // Run required-field, type, and value validations in sequence.
        this.validateRequiredFields(response, rules);
        this.validateDataTypes(response, rules);
        this.validateExpectedValues(response, rules);
    }
}