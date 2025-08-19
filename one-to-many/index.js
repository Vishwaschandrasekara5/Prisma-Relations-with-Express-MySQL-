const express = require('express');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Create user with posts
app.post('/users', async (req, res) => {
  try {
    const { email, posts } = req.body;

    const user = await prisma.user.create({
      data: {
        email,
        posts: {
          create: posts || [], // safe default
        },
      },
      include: {
        posts: true,
      },
    });

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});
