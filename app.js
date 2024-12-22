import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";
import cors from "cors";
import { dbConnection } from "./database/connection.js";
import { errorMiddleware } from "./middlewares/error.js";
import userRouter from "./routes/userRouter.js";
import timelineRouter from "./routes/timelineRouter.js";
import messageRouter from "./routes/messageRouter.js";
import skillRouter from "./routes/skillRouter.js";
import softwareApplicationRouter from "./routes/softwareApplicationRouter.js";
import projectRouter from "./routes/projectRouter.js";

const app = express();
dotenv.config({ path: "./config/config.env" });

console.log( process.env.DASHBOARD_URL,"this is portfolio")
// CORS configuration
// app.js CORS configuration
app.use(cors({
  origin: [process.env.PORTFOLIO_URL, process.env.DASHBOARD_URL],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Set-Cookie']
}));

// app.use(cors({
//   origin: '*',  // This allows all origins
//   methods: ["GET", "POST", "PUT", "DELETE"],
//   credentials: true,
// }));


app.use(cookieParser());
app.use(express.json());


// app.use(cookieParser());
// app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  fileUpload({
    useTempFiles: true, // Allows temporary storage of files
    tempFileDir: "/tmp/", // Directory for storing temp files
    limits: { fileSize: 10 * 1024 * 1024 }, // Optional: Set file size limit (10 MB in this case)
    safeFileNames: true, // Sanitize file names
    preserveExtension: true, // Preserve file extension
    abortOnLimit: true,
  })
);




app.use("/api/v1/user", userRouter);
app.use("/api/v1/timeline", timelineRouter);
app.use("/api/v1/message", messageRouter);
app.use("/api/v1/skill", skillRouter);
app.use("/api/v1/softwareapplication", softwareApplicationRouter);
app.use("/api/v1/project", projectRouter);



app.get("/api/testing", (req, res) => {
 res.send("My PortFolio is working properly")
});
dbConnection();
app.use(errorMiddleware);

export default app;
