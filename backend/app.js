import express from "express";
import { config } from "dotenv";
import cors from "cors";
import { sendEmail } from "./utils/sendEmail.js";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const router = express.Router();

config({ path: path.resolve(__dirname, "./config.env") });

app.use(
  cors({
    origin: process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "x-owner-token"],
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
  status: {
    type: String,
    enum: ["new", "contacted", "resolved"],
    default: "new",
  },
  createdAt: { type: Date, default: Date.now },
});

const memberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, default: "" },
  plan: {
    type: String,
    enum: ["Quarterly", "Half Yearly", "Yearly"],
    default: "Quarterly",
  },
  tenureMonths: { type: Number, required: true, default: 3 },
  startDate: { type: Date, required: true, default: Date.now },
  endDate: { type: Date, required: true },
  trainer: { type: String, default: "Unassigned" },
  membershipStatus: {
    type: String,
    enum: ["active", "expiring", "expired", "frozen"],
    default: "active",
  },
  amountPaid: { type: Number, default: 18000 },
  notes: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

const PLAN_DEFAULTS = {
  Quarterly: { tenureMonths: 3, price: 18000 },
  "Half Yearly": { tenureMonths: 6, price: 34000 },
  Yearly: { tenureMonths: 12, price: 67000 },
};

const addMonthsToDate = (dateInput, months) => {
  const d = new Date(dateInput);
  d.setMonth(d.getMonth() + Number(months || 0));
  return d;
};

const computeMemberStatus = (endDate, currentStatus) => {
  if (currentStatus === "frozen") return "frozen";
  const now = new Date();
  const end = new Date(endDate);
  const diffDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "expired";
  if (diffDays <= 15) return "expiring";
  return "active";
};

const buildDummyMembers = () => {
  const now = new Date();
  const daysFromNow = (days) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    return d;
  };
  const monthsAgo = (months, extraDays = 0) => {
    const d = new Date(now);
    d.setMonth(d.getMonth() - months);
    d.setDate(d.getDate() + extraDays);
    return d;
  };

  const samples = [
    {
      name: "Aarav Sharma",
      email: "aarav.sharma@example.com",
      phone: "+91 98765 43210",
      plan: "Yearly",
      tenureMonths: 12,
      startDate: monthsAgo(4),
      endDate: addMonthsToDate(monthsAgo(4), 12),
      trainer: "Vikram Singh",
      membershipStatus: "active",
      amountPaid: 67000,
      notes: "Focused on strength & hypertrophy.",
    },
    {
      name: "Priya Nair",
      email: "priya.nair@example.com",
      phone: "+91 98201 11223",
      plan: "Half Yearly",
      tenureMonths: 6,
      startDate: monthsAgo(5, -20),
      endDate: daysFromNow(10),
      trainer: "Ananya Rao",
      membershipStatus: "expiring",
      amountPaid: 34000,
      notes: "Interested in renewing for Yearly plan.",
    },
    {
      name: "Kabir Verma",
      email: "kabir.verma@example.com",
      phone: "+91 99100 55443",
      plan: "Quarterly",
      tenureMonths: 3,
      startDate: monthsAgo(1),
      endDate: addMonthsToDate(monthsAgo(1), 3),
      trainer: "Rohan Mehta",
      membershipStatus: "active",
      amountPaid: 18000,
      notes: "HIIT Bootcamp morning batch.",
    },
    {
      name: "Sneha Kulkarni",
      email: "sneha.k@example.com",
      phone: "+91 97654 22119",
      plan: "Yearly",
      tenureMonths: 24,
      startDate: monthsAgo(8),
      endDate: addMonthsToDate(monthsAgo(8), 24),
      trainer: "Vikram Singh",
      membershipStatus: "active",
      amountPaid: 130000,
      notes: "2-year loyalty tenure package.",
    },
    {
      name: "Devansh Patel",
      email: "devansh.patel@example.com",
      phone: "+91 98980 77889",
      plan: "Half Yearly",
      tenureMonths: 6,
      startDate: monthsAgo(7),
      endDate: daysFromNow(-12),
      trainer: "Rohan Mehta",
      membershipStatus: "expired",
      amountPaid: 34000,
      notes: "Follow up for renewal discount.",
    },
    {
      name: "Meera Joshi",
      email: "meera.joshi@example.com",
      phone: "+91 98112 33445",
      plan: "Half Yearly",
      tenureMonths: 6,
      startDate: monthsAgo(2),
      endDate: addMonthsToDate(monthsAgo(2), 6),
      trainer: "Ananya Rao",
      membershipStatus: "frozen",
      amountPaid: 34000,
      notes: "20-day travel freeze active.",
    },
    {
      name: "Siddharth Iyer",
      email: "siddharth.iyer@example.com",
      phone: "+91 98450 66778",
      plan: "Quarterly",
      tenureMonths: 3,
      startDate: monthsAgo(2, -22),
      endDate: daysFromNow(7),
      trainer: "Vikram Singh",
      membershipStatus: "expiring",
      amountPaid: 18000,
      notes: "Powerlifting fundamentals.",
    },
    {
      name: "Riya Kapoor",
      email: "riya.kapoor@example.com",
      phone: "+91 98330 99001",
      plan: "Yearly",
      tenureMonths: 12,
      startDate: monthsAgo(2),
      endDate: addMonthsToDate(monthsAgo(2), 12),
      trainer: "Ananya Rao",
      membershipStatus: "active",
      amountPaid: 67000,
      notes: "Endurance & mobility coaching.",
    },
    {
      name: "Arjun Malhotra",
      email: "arjun.malhotra@example.com",
      phone: "+91 98105 44221",
      plan: "Yearly",
      tenureMonths: 18,
      startDate: monthsAgo(5),
      endDate: addMonthsToDate(monthsAgo(5), 18),
      trainer: "Vikram Singh",
      membershipStatus: "active",
      amountPaid: 98000,
      notes: "18-month transformation & competition prep.",
    },
    {
      name: "Neha Deshmukh",
      email: "neha.deshmukh@example.com",
      phone: "+91 97690 33112",
      plan: "Half Yearly",
      tenureMonths: 6,
      startDate: monthsAgo(1),
      endDate: addMonthsToDate(monthsAgo(1), 6),
      trainer: "Ananya Rao",
      membershipStatus: "active",
      amountPaid: 34000,
      notes: "Evening HIIT & core conditioning.",
    },
    {
      name: "Raghavendra Rao",
      email: "raghav.rao@example.com",
      phone: "+91 99001 88776",
      plan: "Quarterly",
      tenureMonths: 3,
      startDate: monthsAgo(4),
      endDate: daysFromNow(-20),
      trainer: "Rohan Mehta",
      membershipStatus: "expired",
      amountPaid: 18000,
      notes: "Paused after relocation; check back.",
    },
    {
      name: "Tanvi Bansal",
      email: "tanvi.bansal@example.com",
      phone: "+91 98711 22990",
      plan: "Yearly",
      tenureMonths: 12,
      startDate: monthsAgo(11, -18),
      endDate: daysFromNow(12),
      trainer: "Vikram Singh",
      membershipStatus: "expiring",
      amountPaid: 67000,
      notes: "Eligible for loyalty renewal bonus.",
    },
    {
      name: "Karanveer Gill",
      email: "karan.gill@example.com",
      phone: "+91 98220 77441",
      plan: "Half Yearly",
      tenureMonths: 6,
      startDate: monthsAgo(3),
      endDate: addMonthsToDate(monthsAgo(3), 6),
      trainer: "Rohan Mehta",
      membershipStatus: "active",
      amountPaid: 34000,
      notes: "Athletic endurance & sprint drills.",
    },
    {
      name: "Ishita Chatterjee",
      email: "ishita.c@example.com",
      phone: "+91 98300 66554",
      plan: "Quarterly",
      tenureMonths: 3,
      startDate: monthsAgo(1),
      endDate: addMonthsToDate(monthsAgo(1), 3),
      trainer: "Ananya Rao",
      membershipStatus: "frozen",
      amountPaid: 18000,
      notes: "Medical recovery freeze (14 days).",
    },
    {
      name: "Vikramaditya Menon",
      email: "vikram.menon@example.com",
      phone: "+91 98400 55119",
      plan: "Yearly",
      tenureMonths: 24,
      startDate: monthsAgo(6),
      endDate: addMonthsToDate(monthsAgo(6), 24),
      trainer: "Vikram Singh",
      membershipStatus: "active",
      amountPaid: 130000,
      notes: "VIP 24-month tenure & personal coaching.",
    },
    {
      name: "Zoya Khan",
      email: "zoya.khan@example.com",
      phone: "+91 98990 12345",
      plan: "Half Yearly",
      tenureMonths: 6,
      startDate: monthsAgo(5, -25),
      endDate: daysFromNow(5),
      trainer: "Rohan Mehta",
      membershipStatus: "expiring",
      amountPaid: 34000,
      notes: "Wants to upgrade to Yearly plan.",
    },
  ];

  return samples.map((m) => ({
    ...m,
    _id: crypto.randomUUID(),
    startDate: m.startDate.toISOString(),
    endDate: m.endDate.toISOString(),
    membershipStatus: computeMemberStatus(m.endDate, m.membershipStatus),
    createdAt: m.startDate.toISOString(),
  }));
};

const buildDummyInquiries = () => {
  const daysAgo = (days) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString();
  };

  return [
    {
      _id: crypto.randomUUID(),
      name: "Aditya Kulkarni",
      email: "aditya.k@example.com",
      currentWeight: 86,
      goalWeight: 74,
      message: "Looking for a 6-month fat loss & HIIT program with morning trainer slots.",
      status: "new",
      createdAt: daysAgo(1),
    },
    {
      _id: crypto.randomUUID(),
      name: "Simran Kaur",
      email: "simran.kaur@example.com",
      currentWeight: 62,
      goalWeight: 56,
      message: "Interested in the Half Yearly membership. Do you offer a trial session?",
      status: "new",
      createdAt: daysAgo(2),
    },
    {
      _id: crypto.randomUUID(),
      name: "Nikhil Reddy",
      email: "nikhil.reddy@example.com",
      currentWeight: 70,
      goalWeight: 78,
      message: "Want to start lean muscle gain & strength coaching with Vikram Singh.",
      status: "contacted",
      createdAt: daysAgo(4),
    },
    {
      _id: crypto.randomUUID(),
      name: "Pooja Hegde",
      email: "pooja.h@example.com",
      currentWeight: 68,
      goalWeight: 60,
      message: "Asking about weekend mobility & recovery classes and locker availability.",
      status: "contacted",
      createdAt: daysAgo(6),
    },
    {
      _id: crypto.randomUUID(),
      name: "Harshvardhan Joshi",
      email: "harsh.joshi@example.com",
      currentWeight: 92,
      goalWeight: 80,
      message: "Joined the Yearly plan after consultation—great facility!",
      status: "resolved",
      createdAt: daysAgo(9),
    },
    {
      _id: crypto.randomUUID(),
      name: "Anjali Mishra",
      email: "anjali.mishra@example.com",
      currentWeight: 58,
      goalWeight: 55,
      message: "Wanted details on Quarterly pricing and 20-day freeze policy.",
      status: "resolved",
      createdAt: daysAgo(12),
    },
  ];
};

let ContactModel;
let MemberModel;
let isMongoConnected = false;

const membersFilePath = path.resolve("./members.json");

const readLocalMembers = () => {
  try {
    if (!fs.existsSync(membersFilePath)) {
      const seeded = buildDummyMembers();
      fs.writeFileSync(membersFilePath, JSON.stringify(seeded, null, 2), "utf-8");
      return seeded;
    }
    const fileData = fs.readFileSync(membersFilePath, "utf-8");
    const parsed = JSON.parse(fileData);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = buildDummyMembers();
      fs.writeFileSync(membersFilePath, JSON.stringify(seeded, null, 2), "utf-8");
      return seeded;
    }
    return parsed.map((m) => ({
      ...m,
      membershipStatus: computeMemberStatus(m.endDate, m.membershipStatus),
    }));
  } catch (err) {
    console.error("Error reading members.json:", err.message);
    return buildDummyMembers();
  }
};

const writeLocalMembers = (members) => {
  try {
    fs.writeFileSync(membersFilePath, JSON.stringify(members, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing to members.json:", err.message);
  }
};

if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
      console.log("Connected to MongoDB successfully!");
      isMongoConnected = true;
      ContactModel = mongoose.model("Contact", contactSchema);
      MemberModel = mongoose.model("Member", memberSchema);

      const existingMembers = await MemberModel.find({}, "email").lean();
      const existingMemberEmails = new Set(existingMembers.map((m) => m.email));
      const newDummyMembers = buildDummyMembers()
        .filter((m) => !existingMemberEmails.has(m.email))
        .map(({ _id, ...rest }) => rest);

      if (newDummyMembers.length > 0) {
        await MemberModel.insertMany(newDummyMembers);
        console.log(`Seeded ${newDummyMembers.length} dummy gym members into MongoDB.`);
      }

      const existingInquiriesCount = await ContactModel.countDocuments();
      if (existingInquiriesCount === 0) {
        const dummyInquiries = buildDummyInquiries().map(({ _id, ...rest }) => rest);
        await ContactModel.insertMany(dummyInquiries);
        console.log(`Seeded ${dummyInquiries.length} dummy inquiries into MongoDB.`);
      }
    })
    .catch((err) => {
      console.error("Failed to connect to MongoDB, falling back to local file storage:", err.message);
    });
} else {
  console.log("MONGO_URI not specified in env. Using local file storage for contact messages.");
}

// Local file helpers for fallback storage
const submissionsFilePath = path.resolve("./submissions.json");

const readLocalSubmissions = () => {
  try {
    if (!fs.existsSync(submissionsFilePath)) {
      const seeded = buildDummyInquiries();
      fs.writeFileSync(submissionsFilePath, JSON.stringify(seeded, null, 2), "utf-8");
      return seeded;
    }
    const fileData = fs.readFileSync(submissionsFilePath, "utf-8");
    const parsed = JSON.parse(fileData);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = buildDummyInquiries();
      fs.writeFileSync(submissionsFilePath, JSON.stringify(seeded, null, 2), "utf-8");
      return seeded;
    }
    return parsed;
  } catch (err) {
    console.error("Error reading submissions.json:", err.message);
    return buildDummyInquiries();
  }
};

const writeLocalSubmissions = (submissions) => {
  try {
    fs.writeFileSync(submissionsFilePath, JSON.stringify(submissions, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing to submissions.json:", err.message);
  }
};

// Helper to save contact submissions
const saveContactMessage = async (name, email, currentWeight, goalWeight, message) => {
  const messageData = {
    _id: crypto.randomUUID(),
    name,
    email,
    currentWeight,
    goalWeight,
    message,
    status: "new",
    createdAt: new Date().toISOString(),
  };

  if (isMongoConnected && ContactModel) {
    try {
      await ContactModel.create({
        name,
        email,
        currentWeight,
        goalWeight,
        message,
        status: "new",
      });
      console.log("Saved message to MongoDB");
      return;
    } catch (err) {
      console.error("Failed to save to MongoDB, falling back to local file storage:", err.message);
    }
  }

  const submissions = readLocalSubmissions();
  submissions.push(messageData);
  writeLocalSubmissions(submissions);
  console.log("Saved message to submissions.json");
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

// Google AI Studio (Gemini) Chatbot Endpoint
const GYM_SYSTEM_PROMPT = `You are Elite Edge AI Coach, the friendly and knowledgeable virtual assistant for Elite Edge Fitness.
Keep answers concise, encouraging, and practical.
Club details you know:
- Brand: Elite Edge Fitness (24/7 access, 50+ expert trainers, 10k+ members).
- Plans (all include premium equipment, free fitness consultation, lockers, 24/7 support, 20-day freeze):
  * Quarterly: ₹18,000 for 3 months
  * Half Yearly (Most Popular): ₹34,000 for 6 months
  * Yearly: ₹67,000 for 12 months
- Programs: Strength & Conditioning, HIIT Bootcamps, Mobility & Recovery, Endurance Training.
- Website pages: Home (/), Workouts (/workouts), Gallery (/gallery), Pricing (/pricing), BMI Calculator (/bmi), Contact (/contact).
- Contact: +91 12345 67890, support@eliteedge.com, 123 Fitness Street, Gym City, IN.
If asked for medical diagnosis, advise consulting a healthcare professional.`;

router.post("/api/chat", async (req, res) => {
  const { message, history = [] } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please enter a message.",
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_google_ai_studio_api_key") {
    return res.status(503).json({
      success: false,
      message: "Google AI Studio API key is not configured. Set GEMINI_API_KEY in backend/config.env.",
    });
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [
    ...history
      .filter((item) => item && (item.role === "user" || item.role === "model") && typeof item.text === "string")
      .slice(-10)
      .map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      })),
    {
      role: "user",
      parts: [{ text: message.trim() }],
    },
  ];

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: GYM_SYSTEM_PROMPT }],
        },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 512,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      const apiError = data?.error?.message || "Failed to get response from Google AI Studio.";
      return res.status(response.status).json({
        success: false,
        message: apiError,
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("")
        .trim() || "Sorry, I couldn't generate a response. Please try again.";

    return res.status(200).json({
      success: true,
      reply,
    });
  } catch (error) {
    console.error("Google AI Studio chat error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to reach Google AI Studio right now.",
    });
  }
});

// Owner Dashboard Auth & Inquiries Management
const activeOwnerTokens = new Set();

const requireOwnerAuth = (req, res, next) => {
  const token = req.headers["x-owner-token"];
  if (!token || !activeOwnerTokens.has(token)) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized. Please log in as owner.",
    });
  }
  next();
};

router.post("/api/owner/login", (req, res) => {
  const { password } = req.body;
  const expectedPassword = process.env.OWNER_PASSWORD || "eliteedge_owner";

  if (!password || password !== expectedPassword) {
    return res.status(401).json({
      success: false,
      message: "Invalid owner password.",
    });
  }

  const token = crypto.randomBytes(24).toString("hex");
  activeOwnerTokens.add(token);

  return res.status(200).json({
    success: true,
    token,
  });
});

router.get("/api/owner/inquiries", requireOwnerAuth, async (req, res) => {
  try {
    if (isMongoConnected && ContactModel) {
      const inquiries = await ContactModel.find().sort({ createdAt: -1 }).lean();
      return res.status(200).json({
        success: true,
        source: "mongodb",
        inquiries,
      });
    }

    const submissions = readLocalSubmissions()
      .map((item, index) => ({
        ...item,
        _id: item._id || `local-${index}`,
        status: item.status || "new",
      }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json({
      success: true,
      source: "local",
      inquiries: submissions,
    });
  } catch (error) {
    console.error("Error fetching inquiries:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch inquiries.",
    });
  }
});

router.patch("/api/owner/inquiries/:id", requireOwnerAuth, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!["new", "contacted", "resolved"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid status value.",
    });
  }

  try {
    if (isMongoConnected && ContactModel) {
      const updated = await ContactModel.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      ).lean();

      if (!updated) {
        return res.status(404).json({ success: false, message: "Inquiry not found." });
      }
      return res.status(200).json({ success: true, inquiry: updated });
    }

    const submissions = readLocalSubmissions();
    const index = submissions.findIndex((item, idx) => (item._id || `local-${idx}`) === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: "Inquiry not found." });
    }

    submissions[index] = { ...submissions[index], _id: submissions[index]._id || id, status };
    writeLocalSubmissions(submissions);
    return res.status(200).json({ success: true, inquiry: submissions[index] });
  } catch (error) {
    console.error("Error updating inquiry:", error);
    return res.status(500).json({ success: false, message: "Failed to update inquiry." });
  }
});

router.delete("/api/owner/inquiries/:id", requireOwnerAuth, async (req, res) => {
  const { id } = req.params;

  try {
    if (isMongoConnected && ContactModel) {
      const deleted = await ContactModel.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Inquiry not found." });
      }
      return res.status(200).json({ success: true, message: "Inquiry deleted." });
    }

    const submissions = readLocalSubmissions();
    const filtered = submissions.filter((item, idx) => (item._id || `local-${idx}`) !== id);
    if (filtered.length === submissions.length) {
      return res.status(404).json({ success: false, message: "Inquiry not found." });
    }

    writeLocalSubmissions(filtered);
    return res.status(200).json({ success: true, message: "Inquiry deleted." });
  } catch (error) {
    console.error("Error deleting inquiry:", error);
    return res.status(500).json({ success: false, message: "Failed to delete inquiry." });
  }
});

// Convert inquiry to gym member
router.post("/api/owner/inquiries/:id/convert", requireOwnerAuth, async (req, res) => {
  const { id } = req.params;
  const { plan = "Quarterly", tenureMonths, trainer = "Unassigned" } = req.body || {};

  try {
    let inquiry = null;
    if (isMongoConnected && ContactModel) {
      inquiry = await ContactModel.findById(id).lean();
    } else {
      const submissions = readLocalSubmissions();
      inquiry = submissions.find((item, idx) => (item._id || `local-${idx}`) === id);
    }

    if (!inquiry) {
      return res.status(404).json({ success: false, message: "Inquiry not found." });
    }

    const planMeta = PLAN_DEFAULTS[plan] || PLAN_DEFAULTS.Quarterly;
    const months = Number(tenureMonths || planMeta.tenureMonths);
    const startDate = new Date();
    const endDate = addMonthsToDate(startDate, months);

    const newMemberPayload = {
      name: inquiry.name,
      email: inquiry.email,
      phone: "",
      plan,
      tenureMonths: months,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      trainer,
      membershipStatus: "active",
      amountPaid: planMeta.price,
      notes: `Converted from inquiry: ${inquiry.message}`,
      createdAt: startDate.toISOString(),
    };

    let createdMember;
    if (isMongoConnected && MemberModel) {
      createdMember = await MemberModel.create(newMemberPayload);
      await ContactModel.findByIdAndUpdate(id, { status: "resolved" });
    } else {
      const members = readLocalMembers();
      createdMember = { _id: crypto.randomUUID(), ...newMemberPayload };
      members.unshift(createdMember);
      writeLocalMembers(members);

      const submissions = readLocalSubmissions();
      const idx = submissions.findIndex((item, i) => (item._id || `local-${i}`) === id);
      if (idx !== -1) {
        submissions[idx] = { ...submissions[idx], _id: submissions[idx]._id || id, status: "resolved" };
        writeLocalSubmissions(submissions);
      }
    }

    return res.status(201).json({
      success: true,
      message: "Inquiry converted to gym member!",
      member: createdMember,
    });
  } catch (error) {
    console.error("Error converting inquiry:", error);
    return res.status(500).json({ success: false, message: "Failed to convert inquiry." });
  }
});

// Gym Members & Tenure Management
router.get("/api/owner/members", requireOwnerAuth, async (req, res) => {
  try {
    if (isMongoConnected && MemberModel) {
      const members = await MemberModel.find().sort({ createdAt: -1 }).lean();
      const hydrated = members.map((m) => ({
        ...m,
        membershipStatus: computeMemberStatus(m.endDate, m.membershipStatus),
      }));
      return res.status(200).json({ success: true, source: "mongodb", members: hydrated });
    }

    const members = readLocalMembers().sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    return res.status(200).json({ success: true, source: "local", members });
  } catch (error) {
    console.error("Error fetching members:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch members." });
  }
});

router.post("/api/owner/members", requireOwnerAuth, async (req, res) => {
  const { name, email, phone = "", plan = "Quarterly", tenureMonths, startDate, trainer = "Unassigned", amountPaid, notes = "" } = req.body;

  if (!name || !email) {
    return res.status(400).json({ success: false, message: "Name and email are required." });
  }

  const planMeta = PLAN_DEFAULTS[plan] || PLAN_DEFAULTS.Quarterly;
  const months = Math.max(1, Number(tenureMonths || planMeta.tenureMonths));
  const start = startDate ? new Date(startDate) : new Date();
  const end = addMonthsToDate(start, months);
  const status = computeMemberStatus(end, "active");

  const payload = {
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    plan,
    tenureMonths: months,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    trainer: trainer.trim() || "Unassigned",
    membershipStatus: status,
    amountPaid: Number(amountPaid ?? planMeta.price),
    notes: notes.trim(),
    createdAt: new Date().toISOString(),
  };

  try {
    if (isMongoConnected && MemberModel) {
      const created = await MemberModel.create(payload);
      return res.status(201).json({ success: true, member: created });
    }

    const members = readLocalMembers();
    const created = { _id: crypto.randomUUID(), ...payload };
    members.unshift(created);
    writeLocalMembers(members);
    return res.status(201).json({ success: true, member: created });
  } catch (error) {
    console.error("Error creating member:", error);
    return res.status(500).json({ success: false, message: "Failed to create member." });
  }
});

router.patch("/api/owner/members/:id", requireOwnerAuth, async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, plan, tenureMonths, startDate, trainer, membershipStatus, amountPaid, notes, extendMonths } = req.body;

  try {
    const applyUpdate = (existing) => {
      const nextPlan = plan ?? existing.plan;
      let nextTenure = Number(tenureMonths ?? existing.tenureMonths);
      const nextStart = startDate ? new Date(startDate) : new Date(existing.startDate);
      let nextEnd = startDate || tenureMonths !== undefined
        ? addMonthsToDate(nextStart, nextTenure)
        : new Date(existing.endDate);
      let nextAmount = amountPaid !== undefined ? Number(amountPaid) : existing.amountPaid;

      if (extendMonths && Number(extendMonths) > 0) {
        const ext = Number(extendMonths);
        const baseEnd = new Date(existing.endDate) > new Date() ? new Date(existing.endDate) : new Date();
        nextEnd = addMonthsToDate(baseEnd, ext);
        nextTenure = Number(existing.tenureMonths || 0) + ext;
      }

      const requestedStatus = membershipStatus ?? (extendMonths ? "active" : existing.membershipStatus);
      const computedStatus = computeMemberStatus(nextEnd, requestedStatus);

      return {
        name: name !== undefined ? name.trim() : existing.name,
        email: email !== undefined ? email.trim() : existing.email,
        phone: phone !== undefined ? phone.trim() : existing.phone,
        plan: nextPlan,
        tenureMonths: nextTenure,
        startDate: nextStart.toISOString(),
        endDate: nextEnd.toISOString(),
        trainer: trainer !== undefined ? trainer.trim() : existing.trainer,
        membershipStatus: computedStatus,
        amountPaid: nextAmount,
        notes: notes !== undefined ? notes.trim() : existing.notes,
      };
    };

    if (isMongoConnected && MemberModel) {
      const existing = await MemberModel.findById(id).lean();
      if (!existing) {
        return res.status(404).json({ success: false, message: "Member not found." });
      }
      const updates = applyUpdate(existing);
      const updated = await MemberModel.findByIdAndUpdate(id, updates, { new: true }).lean();
      return res.status(200).json({ success: true, member: updated });
    }

    const members = readLocalMembers();
    const index = members.findIndex((m) => m._id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: "Member not found." });
    }
    const updates = applyUpdate(members[index]);
    members[index] = { ...members[index], ...updates };
    writeLocalMembers(members);
    return res.status(200).json({ success: true, member: members[index] });
  } catch (error) {
    console.error("Error updating member:", error);
    return res.status(500).json({ success: false, message: "Failed to update member." });
  }
});

router.delete("/api/owner/members/:id", requireOwnerAuth, async (req, res) => {
  const { id } = req.params;

  try {
    if (isMongoConnected && MemberModel) {
      const deleted = await MemberModel.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Member not found." });
      }
      return res.status(200).json({ success: true, message: "Member removed." });
    }

    const members = readLocalMembers();
    const filtered = members.filter((m) => m._id !== id);
    if (filtered.length === members.length) {
      return res.status(404).json({ success: false, message: "Member not found." });
    }
    writeLocalMembers(filtered);
    return res.status(200).json({ success: true, message: "Member removed." });
  } catch (error) {
    console.error("Error deleting member:", error);
    return res.status(500).json({ success: false, message: "Failed to delete member." });
  }
});

app.use(router);

// Serve built React frontend in single-service production deployments
const frontendDistPath = path.resolve(__dirname, "../frontend/dist");
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(frontendDistPath, "index.html"));
  });
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server listening at port ${PORT}`);
});

