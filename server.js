import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import ordersRouter, { razorpayWebhookHandler } from './routes/orders.js';
import restaurantsRouter from './routes/restaurants.js';
import driversRouter from './routes/drivers.js';
import partnersRouter from './routes/partners.js';

const app = express();

// The Razorpay webhook needs the RAW body to verify its signature, so it must be
// registered BEFORE express.json() and given its own raw parser.
app.post('/webhooks/razorpay', express.raw({ type: 'application/json' }), razorpayWebhookHandler);

app.use(cors());
app.use(express.json());

app.use('/api/orders', ordersRouter);
app.use('/api/restaurants', restaurantsRouter);
app.use('/api/drivers', driversRouter);
app.use('/api/partners', partnersRouter);

app.get('/', (req, res) => res.send('Amritsar Eats API is running.'));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Amritsar Eats backend listening on port ${port}`));
