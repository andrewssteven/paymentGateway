# Payment Gateway API

This project provides a simple RESTful Payment Gateway API for Small and Medium Enterprises (SMEs) to accept payments via Paystack. Built with Node.js and Express.js, it focuses on minimal customer information and easy integration.

## Features

- Initiate payments via Paystack
- Retrieve payment status
- Minimal customer data required
- Follows RESTful best practices and versioning

## Getting Started

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Set up your `.env` file with your Paystack secret key:
   ```env
   PAYSTACK_SECRET_KEY=your_paystack_secret_key
   ```
3. Start the server:
   ```bash
   node server.js
   ```

## API Endpoints

### 1. Initiate Payment

**POST** `/api/v1/payments`

Initiates a payment request for a customer.

#### Request Body (JSON)

```
{
	"firstName": "John",
	"lastName": "Doe",
	"phone": 8012345678,
	"email": "john@example.com",
	"amount": 50,
	"state": "Lagos",
	"country": "Nigeria"
}
```

#### Response

```
{
	"payment": {
		"id": "PAY-123",
		"customer_name": "John Doe",
		"customer_email": "john@example.com",
		"amount": 50.00,
		"status": "pending",
		"reference": "paystack-ref"
	},
	"status": "success",
	"message": "Payment initiated successfully.",
	"authorization_url": "https://paystack.com/pay/xyz"
}
```

### 2. Get Payment Status

**GET** `/api/v1/payments/{id}`

Retrieves the status of a specific payment transaction.

#### Response

```
{
	"payment": {
		"id": "PAY-123",
		"customer_name": "John Doe",
		"customer_email": "john@example.com",
		"amount": 50.00,
		"status": "completed",
		"reference": "paystack-ref"
	},
	"status": "success",
	"message": "Payment details retrieved successfully."
}
```

## Usage Notes

- Use the `authorization_url` from the POST response to redirect customers to Paystack for payment.
- The payment status will update after the customer completes the payment.

## License

MIT
