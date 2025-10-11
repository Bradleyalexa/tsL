import express from 'express';
import {publicRouter} from "../route/public-api";
import {errorMiddleware} from "../middleware/error-middleware";
import { authMiddleware } from '../middleware/auth-middleware';
import { apiRouter } from '../route/api';
const app = express();

app.use(express.json());

app.use(publicRouter);
app.use(apiRouter);
app.use(errorMiddleware);

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});



