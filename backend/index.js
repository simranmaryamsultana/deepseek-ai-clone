import cookieParser from 'cookie-parser';
import cors from "cors";
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';

import promptRouters from './routes/prompt.route.js';
import userRoutes from './routes/user.route.js';

dotenv.config()
const app = express();
const port = process.env.PORT || 4001;
const MONGO_URL=process.env.MONGO_URI;

// Middleware
app.use(express.json())
app.use(cookieParser());

app.use(
  cors({
    origin:process.env.FRONTEND_URL,
    credentials:true,
    methods:["GET","POST","PUT","DELETE"],
    allowedHeaders:["Content-Type","Authorization"]
  })
);

// DB Connection Code Goes Here!!!!
mongoose
.connect(MONGO_URL)
.then(()=>console.log("Connected to MongoDB"))
.catch((error)=>console.error("MongoDB Connection Error:",error));

// Routes
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/deepseekai", promptRouters);

app.get('/', (req, res) => {
  res.send('Hello')
})

app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})
