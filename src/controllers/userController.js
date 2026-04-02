import User from "../models/User.js";
import bcrypt from "bcryptjs";

export const createUser = async (req, res) => {
   try {
      const { name, email, password, role } = req.body;

      if (!name || !email || !password)
         return res.status(400).json({ message: "Missing fields" });

      // email unique check
      const exists = await User.findOne({ email });
      if (exists)
         return res.status(400).json({ message: "Email already exists" });

      const hashed = await bcrypt.hash(password, 10);

      const user = await User.create({
         name,
         email,
         password: hashed,
         role: role ?? "member",
         organizationId: req.user.organizationId,
      });

      return res.status(201).json({
         message: "User created successfully",
         user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
         },
      });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};
