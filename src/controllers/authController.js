import User from "../models/User.js";
import Organization from "../models/Organization.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Generate JWT token
const generateToken = (user) => {
   return jwt.sign(
      {
         id: user._id,
         role: user.role,
         organizationId: user.organizationId,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE },
   );
};

// ---------------------- REGISTER ADMIN ----------------------
export const registerAdmin = async (req, res) => {
   try {
      const { name, email, password, organizationName } = req.body;

      if (!name || !email || !password || !organizationName) {
         return res.status(400).json({ message: "All fields are required" });
      }

      const existingUser = await User.findOne({ email });
      if (existingUser)
         return res.status(400).json({ message: "Email already used" });

      // 1. Create organization
      const org = await Organization.create({ name: organizationName });

      // 2. Hash password
      const hashed = await bcrypt.hash(password, 10);

      // 3. Create admin user
      const admin = await User.create({
         name,
         email,
         password: hashed,
         role: "admin",
         organizationId: org._id,
      });

      return res.status(201).json({
         message: "Admin registered successfully",
         user: {
            id: admin._id,
            name: admin.name,
            email: admin.email,
            role: admin.role,
            organizationId: org._id,
         },
         token: generateToken(admin),
      });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};

// ---------------------- LOGIN ----------------------
export const login = async (req, res) => {
   try {
      const { email, password } = req.body;

      let user = await User.findOne({ email });
      if (!user)
         return res.status(400).json({ message: "Invalid email or password" });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch)
         return res.status(400).json({ message: "Invalid email or password" });

      return res.json({
         message: "Login successful",
         user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            organizationId: user.organizationId,
         },
         token: generateToken(user),
      });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};
