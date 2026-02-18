const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

const app = express();
app.use(express.json());

// CONNECT DB
mongoose.connect(process.env.MONGO_DB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("DB Error:", err));

// TEST ROUTE
app.get('/', (req, res) => {
  res.send("Backend is running");
});

// CREATE USER
app.post('/api/users', async (req, res) => {
  try {
    const { name, email, password, username, gender } = req.body;

    if (!name || !email || !password || !username || !gender) {
      return res.status(400).json({ message: "All fields required" });
    }

    const exists = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = new User({ name, email, password, username, gender });
    await user.save();

    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ALL USERS
app.get('/api/users', async (req, res) => {
  const users = await User.find();
  res.json(users);
});

// GET USER BY ID
app.get('/api/users/:id', async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid ID" });
  }

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "Not found" });

  res.json(user);
});

// UPDATE USER
app.put('/api/users/:id', async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  res.json(user);
});

// DELETE USER
app.delete('/api/users/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

// START SERVER
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
