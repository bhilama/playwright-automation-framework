import { test, expect } from "../../src/fixtures/test-fixtures";
import { ResponseValidator } from "../../src/utilities/ResponseValidator";

test('Should pass when all required fields exist.', async () => {

    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'John',
        email: 'john@gmail.com'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: true}
    ];

    expect(() => validator.validateResponse(response, rules)).not.toThrow();
})


test('Should throw an error when required field is missing.', async () => {

    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'John'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: true}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow();
})


test('Should throw an error when required field is null.', async () => {

    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'John',
        email: null
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: true}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow();
})


test('Should throw an error when required field is undefined.', async () => {

    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'John',
        email: undefined
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: true}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow();
})


test('Should throw an error when required field is empty.', async () => {

    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'John',
        email: ''
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: true}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow();
})


test('Should throw an error when required field has White-Space string only.', async () => {

    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'John',
        email: '   '
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: true}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow();
})


test('Should pass when all fields have the expected data types', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'john',
        email: 'john@gmail.com',
        isActive: true
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: true},
        {fieldName: 'isActive', type: 'boolean', required: true}
    ];

    expect(() => validator.validateResponse(response, rules)).not.toThrow();
})


test('Should throw an error when a field has an incorrect data type', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: '101',
        name: 'john',
        email: 'john@gmail.com',
        isActive: true
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: true},
        {fieldName: 'isActive', type: 'boolean', required: true}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow();
})


test('Should pass when an optional field is missing', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'john'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: false}
    ];

    expect(() => validator.validateResponse(response, rules)).not.toThrow();
})


test('Should throw an error when an optional field has an incorrect data type', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        email: 123
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true},
        {fieldName: 'email', type: 'string', required: false}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow();
})


test('Should pass when expected value matches with actual value', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        email: 'john@gmail.com'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'email', type: 'string', required: false, expectedValue: 'john@gmail.com'}
    ];

    expect(() => validator.validateResponse(response, rules)).not.toThrow();
})


test('Should throw an error when expected value does not match with actual value', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        email: 'john@gmail.com'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 102},
        {fieldName: 'email', type: 'string', required: false, expectedValue: 'john@gmail.com'}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow(`For field 'id', expected value is '102' but received '101'.`);
})


test('Should pass the test when both actual and expected values are null', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        email: null
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'email', type: 'string', required: false, expectedValue: null}
    ];

    expect(() => validator.validateResponse(response, rules)).not.toThrow();
})


test('Should pass the test when expected value is not provided', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        email: 'john@gmail.com'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'email', type: 'string', required: false}
    ];

    expect(() => validator.validateResponse(response, rules)).not.toThrow();
})


test('Should pass the test for nested fields when expected value is present', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'john',
        address: {
            city: 'piscataway',
            country: 'USA'
        },
        email: 'john@gmail.com'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'address.city', type: 'string', required: true},
        {fieldName: 'address.country', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: false}
    ];

    expect(() => validator.validateResponse(response, rules)).not.toThrow();
})


test('Should throw an error if required nested field is missing', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'john',
        address: {
            country: 'USA'
        },
        email: 'john@gmail.com'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'address.city', type: 'string', required: true},
        {fieldName: 'address.country', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: false}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow(`Required field 'address.city' is missing or empty.`);
})


test('Should throw an error if required nested field has null value', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'john',
        address: {
            city: null,
            country: 'USA'
        },
        email: 'john@gmail.com'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'address.city', type: 'string', required: true},
        {fieldName: 'address.country', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: false}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow(`Required field 'address.city' is missing or empty.`);
})


test('Should pass if optional nested field is missing', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'john',
        address: {
            country: 'USA'
        },
        email: 'john@gmail.com'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'address.city', type: 'string', required: false},
        {fieldName: 'address.country', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: false}
    ];

    expect(() => validator.validateResponse(response, rules)).not.toThrow();
})


test('Should pass for nested field if matches with expected value', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'john',
        address: {
            location:{
            city: 'Piscataway',
            country: 'USA'
            }           
        },
        email: 'john@gmail.com'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'address.location.city', type: 'string', required: true, expectedValue: 'Piscataway'},
        {fieldName: 'address.location.country', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: false}
    ];

    expect(() => validator.validateResponse(response, rules)).not.toThrow();
})

test('Should throw an error for nested field if does not match with expected value', async () => {
    const validator = new ResponseValidator();

    const response = {
        id: 101,
        name: 'john',
        address: {
            city: 'Piscataway',
            country: 'USA'
        },
        email: 'john@gmail.com'
    };

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'address.city', type: 'string', required: true, expectedValue: 'Charlotte'},
        {fieldName: 'address.country', type: 'string', required: true},
        {fieldName: 'email', type: 'string', required: false}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow(`For field 'address.city', expected value is 'Charlotte' but received 'Piscataway'.`);
})


test('Should pass if field in the array matches with expected value.', async () => {
    const validator = new ResponseValidator();

    const response =  {
    id: 101,
    name: 'John',
    orders: [
        {
            orderId: 501,
            amount: 250
        },
        {
            orderId: 502,
            amount: 450
        }
    ]
};

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'orders.0.orderId', type: 'number', required: true, expectedValue: 501},
        {fieldName: 'orders.1.amount', type: 'number', required: true, expectedValue: 450}
    ];

    expect(() => validator.validateResponse(response, rules)).not.toThrow();
})


test('Should throw an error if array index is out of bound', async () => {
    const validator = new ResponseValidator();

    const response =  {
    id: 101,
    name: 'John',
    orders: [
        {
            orderId: 501,
            amount: 250
        },
        {
            orderId: 502,
            amount: 450
        }
    ]
};

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'orders.5.orderId', type: 'number', required: true, expectedValue: 501},
        {fieldName: 'orders.1.amount', type: 'number', required: true, expectedValue: 450}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow(`Required field 'orders.5.orderId' is missing or empty.`);
})


test('Should throw an error if array index is not a number', async () => {
    const validator = new ResponseValidator();

    const response =  {
    id: 101,
    name: 'John',
    orders: [
        {
            orderId: 501,
            amount: 250
        },
        {
            orderId: 502,
            amount: 450
        }
    ]
};

    const rules = [
        {fieldName: 'id', type: 'number', required: true, expectedValue: 101},
        {fieldName: 'name', type: 'string', required: true},
        {fieldName: 'orders.abc.orderId', type: 'number', required: true, expectedValue: 501},
        {fieldName: 'orders.1.amount', type: 'number', required: true, expectedValue: 450}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow(`Required field 'orders.abc.orderId' is missing or empty.`);
})


test('Should throw an error as index is beyond the array boundary', async () => {
    const validator = new ResponseValidator();

    const response =  {
    orders: [
        { orderId: 501 },
        { orderId: 502 }
    ]
};

    const rules = [        
        {fieldName: 'orders.5.orderId', type: 'number', required: true, expectedValue: 501}
    ];

    expect(() => validator.validateResponse(response, rules)).toThrow(`Required field 'orders.5.orderId' is missing or empty.`);
})