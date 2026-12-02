import { authRouter , userRouter , messageRouter } from './Modules/index.js';
import{ globalErrorHandler , BadRequestException } from './utils/response/error.response.js';
import connectDB from './DB/connection.js';
import { redisConnect } from './DB/redis.connection.js';
import cors from "cors"
import {resolve} from "node:path"
import { corsOptions } from './utils/cors/cors.js';
import helmet from 'helmet';
import morgan from 'morgan';
import successResponse from './utils/response/success.response.js';
import { attachMorganLogger } from './utils/loggers/morgan.logger.js';
import { customerRateLimiter } from './Middlewares/rateLimiter.middleware.js';
const bootstrap = async (app, express) => {
  app.use(express.json() ,cors(corsOptions()) , helmet() , customerRateLimiter());

  await connectDB();
  await redisConnect();
  app.get("/" , (req,res)=>{
    successResponse({
      res,
      statusCode:200,
      message:"Hello From Sara7a Application"
    });
  });
  attachMorganLogger(app , "/api/v1/auth" ,authRouter, "auth.log")
  attachMorganLogger(app , "/api/v1/user" ,userRouter, "user.log")
  attachMorganLogger(app , "/api/v1/messages" ,messageRouter, "messages.log")
  app.use('/uploads', express.static(resolve('./src/uploads')));
  app.use('/api/v1/auth' , authRouter);
  app.use('/api/v1/user' , userRouter);
  app.use('/api/v1/messages' , messageRouter);
  app.all('/*dummy', (req, res) => {
    throw BadRequestException({message: "Route Not Found !!" });
  });
  app.use(globalErrorHandler);
}

export default bootstrap;