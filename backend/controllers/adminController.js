    const bcrypt = require('bcryptjs');
    const jwt = require('jsonwebtoken');
    const User = require('../models/User');
    const Student = require('../models/Student');
    const Teacher = require('../models/Teacher');
    const Admin = require('../models/Admin');

    // Admin can create students and teachers, and admins
    exports.register = async (req, res) => {
    const { email, password, role, details } = req.body;
    try {
        if (!email || !password || !role || !details) {
        return res.status(400).json({ error: 'Required fields missing' });
        }

        // Check existing user
        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ error: 'Email already registered' });

        let refDoc;
        if (role === 'student') refDoc = await Student.create(details);
        else if (role === 'teacher') refDoc = await Teacher.create(details);
        else if (role === 'admin') refDoc = await Admin.create(details);
        else return res.status(400).json({ error: 'Invalid role' });

        const hashedPwd = await bcrypt.hash(password, 10);
        const user = await User.create({ email, password: hashedPwd, role, refId: refDoc._id });

        res.status(201).json({ success: true, userId: user._id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    exports.login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });

    try {
        const user = await User.findOne({ email });

        // Add logs here for debugging:
        console.log('Login attempt email:', email);
        console.log('User found:', user ? user.email : 'no user');
        console.log('Password hash:', user ? user.password : 'N/A');

        if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        // Log bcrypt comparison result:
        console.log('Password match:', isMatch);

        if (!isMatch) return res.status(401).json({ error: "Invalid email or password" });

        const token = jwt.sign({ id: user._id, role: user.role, refId: user.refId }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({ token, role: user.role });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Server error' });
    }
    };


    exports.getAllStudents = async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    exports.getAllTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.find();
        res.json(teachers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    exports.updateTeacher = async (req, res) => {
    try {
        const updated = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    exports.updateStudent = async (req, res) => {
    try {
        const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };