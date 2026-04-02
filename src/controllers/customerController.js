import Customer from "../models/Customer.js";
import ActivityLog from "../models/ActivityLog.js";

// create customer
export const createCustomer = async (req, res) => {
   try {
      const { name, email, phone } = req.body;
      if (!name) return res.status(400).json({ message: "Name is required" });

      const customer = await Customer.create({
         name,
         email,
         phone,
         organizationId: req.user.organizationId,
         assignedTo: req.user.id,
      });

      await ActivityLog.create({
         entityType: "customer",
         entityId: customer._id,
         action: "created",
         performedBy: req.user.id,
         organizationId: req.user.organizationId,
      });

      return res.status(201).json({ message: "Customer created", customer });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};

// get customers with pagination and search
export const getCustomers = async (req, res) => {
   try {
      const { page = 1, limit = 10, search = "" } = req.query;
      const query = {
         organizationId: req.user.organizationId,
         deletedAt: null,
         $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
         ],
      };

      const customers = await Customer.find(query)
         .skip((page - 1) * limit)
         .limit(Number(limit))
         .sort({ createdAt: -1 });

      const total = await Customer.countDocuments(query);

      return res.json({
         total,
         page: Number(page),
         limit: Number(limit),
         customers,
      });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};

// update customer details
export const updateCustomer = async (req, res) => {
   try {
      const { id } = req.params;
      const { name, email, phone } = req.body;

      const customer = await Customer.findOne({
         _id: id,
         organizationId: req.user.organizationId,
      });
      if (!customer)
         return res.status(404).json({ message: "Customer not found" });

      if (name) customer.name = name;
      if (email) customer.email = email;
      if (phone) customer.phone = phone;

      await customer.save();

      await ActivityLog.create({
         entityType: "customer",
         entityId: customer._id,
         action: "updated",
         performedBy: req.user.id,
         organizationId: req.user.organizationId,
      });

      return res.json({ message: "Customer updated", customer });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};

// soft delete customer
export const deleteCustomer = async (req, res) => {
   try {
      const { id } = req.params;

      const customer = await Customer.findOne({
         _id: id,
         organizationId: req.user.organizationId,
         deletedAt: null,
      });
      if (!customer)
         return res.status(404).json({ message: "Customer not found" });

      customer.deletedAt = new Date();
      await customer.save();

      await ActivityLog.create({
         entityType: "customer",
         entityId: customer._id,
         action: "deleted",
         performedBy: req.user.id,
         organizationId: req.user.organizationId,
      });

      return res.json({ message: "Customer soft-deleted" });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};

// restore customer
export const restoreCustomer = async (req, res) => {
   try {
      const { id } = req.params;

      const customer = await Customer.findOne({
         _id: id,
         organizationId: req.user.organizationId,
         deletedAt: { $ne: null },
      });
      if (!customer)
         return res.status(404).json({ message: "Customer not found" });

      customer.deletedAt = null;
      await customer.save();

      await ActivityLog.create({
         entityType: "customer",
         entityId: customer._id,
         action: "restored",
         performedBy: req.user.id,
         organizationId: req.user.organizationId,
      });

      return res.json({ message: "Customer restored", customer });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};
