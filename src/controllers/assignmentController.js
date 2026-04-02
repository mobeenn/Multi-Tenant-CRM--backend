import Customer from "../models/Customer.js";
import ActivityLog from "../models/ActivityLog.js";
import mongoose from "mongoose";

// ---------------------- ASSIGN CUSTOMER ----------------------
export const assignCustomer = async (req, res) => {
   const session = await mongoose.startSession();
   session.startTransaction();

   try {
      const { customerId, userId } = req.body;

      if (!customerId || !userId)
         return res
            .status(400)
            .json({ message: "customerId and userId required" });

      // Find customer in the same organization and not deleted
      const customer = await Customer.findOne({
         _id: customerId,
         organizationId: req.user.organizationId,
         deletedAt: null,
      }).session(session);

      if (!customer)
         return res.status(404).json({ message: "Customer not found" });

      // Count active customers assigned to the user (excluding deleted)
      const activeCount = await Customer.countDocuments({
         assignedTo: userId,
         organizationId: req.user.organizationId,
         deletedAt: null,
      }).session(session);

      if (activeCount >= 5) {
         await session.abortTransaction();
         session.endSession();
         return res.status(400).json({
            message: "User already has 5 active customers assigned",
         });
      }

      // Assign customer
      customer.assignedTo = userId;
      await customer.save({ session });

      // Log assignment
      await ActivityLog.create(
         [
            {
               entityType: "customer",
               entityId: customer._id,
               action: "customer_assigned",
               performedBy: req.user.id,
               organizationId: req.user.organizationId,
            },
         ],
         { session },
      );

      await session.commitTransaction();
      session.endSession();

      return res.json({ message: "Customer assigned successfully", customer });
   } catch (err) {
      await session.abortTransaction();
      session.endSession();
      return res.status(500).json({ message: err.message });
   }
};
