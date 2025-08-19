// server.js
const express = require("express");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const app = express();

app.use(express.json());

// ------------------- USERS -------------------

// Get all users with profiles
app.get("/users", async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: { profile: true },
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new user (with automatic profile creation)
app.post("/users", async (req, res) => {
  try {
    const { email, profileData } = req.body;

    const user = await prisma.user.create({
      data: {
        email,
        profile: profileData ? { create: profileData } : { create: {} },
      },
      include: { profile: true },
    });

    res.json(user);
  } catch (error) {
    if (error.code === "P2002" && error.meta?.target.includes("User_email_key")) {
      res.status(400).json({ error: "Email already exists" });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// ------------------- PROFILES -------------------

// Get all profiles with user
app.get("/profiles", async (req, res) => {
  try {
    const profiles = await prisma.profile.findMany({
      include: { user: true },
    });
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a profile for an existing user (optional)
app.post("/profiles", async (req, res) => {
  try {
    const { userId, profileData } = req.body;
    const profile = await prisma.profile.create({
      data: {
        userId,
        ...profileData,
      },
      include: { user: true },
    });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ------------------- START SERVER -------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
