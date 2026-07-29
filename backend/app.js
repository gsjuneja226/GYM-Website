import express from "express";
import { config } from "dotenv";
import cors from "cors";
import { sendEmail } from "./utils/sendEmail.js";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";

const app = express();
const router = express.Router();

config({ path: "./config.env" });

app.use(
  cors({
    origin: [process.env.FRONTEND_URL],
    methods: ["POST"],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mongoose Connection Setup
const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  currentWeight: { type: Number, required: false },
  goalWeight: { type: Number, required: false },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

let ContactModel;
let isMongoConnected = false;

if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => {
      console.log("Connected to MongoDB successfully!");
      isMongoConnected = true;
      ContactModel = mongoose.model("Contact", contactSchema);
    })
    .catch((err) => {
      console.error("Failed to connect to MongoDB, falling back to local file storage:", err.message);
    });
} else {
  console.log("MONGO_URI not specified in env. Using local file storage for contact messages.");
}

// Helper to save contact submissions
const saveContactMessage = async (name, email, currentWeight, goalWeight, message) => {
  const messageData = { name, email, currentWeight, goalWeight, message, createdAt: new Date() };

  if (isMongoConnected && ContactModel) {
    try {
      await ContactModel.create(messageData);
      console.log("Saved message to MongoDB");
      return;
    } catch (err) {
      console.error("Failed to save to MongoDB, falling back to local file storage:", err.message);
    }
  }

  // Local file database fallback
  const filePath = path.resolve("./submissions.json");
  let submissions = [];
  try {
    if (fs.existsSync(filePath)) {
      const fileData = fs.readFileSync(filePath, "utf-8");
      submissions = JSON.parse(fileData);
    }
  } catch (err) {
    console.error("Error reading submissions.json:", err.message);
  }

  submissions.push(messageData);

  try {
    fs.writeFileSync(filePath, JSON.stringify(submissions, null, 2), "utf-8");
    console.log("Saved message to submissions.json");
  } catch (err) {
    console.error("Error writing to submissions.json:", err.message);
  }
};

router.post("/send/mail", async (req, res, next) => {
  const { name, email, currentWeight, goalWeight, message } = req.body;
  if (!name || !email || !message) {
    return next(
      res.status(400).json({
        success: false,
        message: "Please provide all details",
      })
    );
  }
  
  try {
    // 1. Save to Database / File first
    await saveContactMessage(name, email, currentWeight, goalWeight, message);

    // 2. Try sending email
    const emailMessage = `
Current Weight: ${currentWeight ? currentWeight + 'kg' : 'N/A'}
Goal Weight: ${goalWeight ? goalWeight + 'kg' : 'N/A'}

Message:
${message}
    `;

    try {
      await sendEmail({
        email: process.env.SMTP_MAIL && process.env.SMTP_MAIL !== "your_gmail@gmail.com" ? process.env.SMTP_MAIL : "merndeveloper4@gmail.com",
        subject: "GYM WEBSITE CONTACT",
        message: emailMessage,
        userEmail: email,
      });
      res.status(200).json({
        success: true,
        message: "Message Sent Successfully.",
      });
    } catch (emailError) {
      console.error("SMTP Email sending failed:", emailError.message);
      res.status(200).json({
        success: true,
        message: "Message received! (Note: Email dispatch unconfigured, saved in system database)",
      });
    }
  } catch (error) {
    console.error("Error handling contact route:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});

app.use(router);

app.listen(process.env.PORT, () => {
  console.log(`Server listening at port ${process.env.PORT}`);
});

