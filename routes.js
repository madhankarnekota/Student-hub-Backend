const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const Student = require('./Student');

// Register Student
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    const exists = await Student.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const student = new Student({ ...req.body, password: hashedPassword });

    await student.save();
    res.status(201).json({ message: 'Student registered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login Student
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const student = await Student.findOne({ email });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    res.json(student); // return student info (you can exclude password here)
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



router.get('/students', async (req, res) => {
  try {
    const { name, skill } = req.query;

    let query = {};
    if (name || skill) {
      query = {
        $or: []
      };

      if (name) {
        query.$or.push({ name: { $regex: name, $options: 'i' } });
      }
      if (skill) {
        query.$or.push({ skills: { $regex: skill, $options: 'i' } });
      }
    }

    const students = await Student.find(query);
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Get student by ID
router.get('/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
