import mongoose from "mongoose";

const CustomerSchema = new mongoose.Schema(
   {
      name: { type: String, required: true },
      email: { type: String },
      phone: { type: String },
      organizationId: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "Organization",
         required: true,
      },
      assignedTo: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "User",
         required: true,
      },
      deletedAt: { type: Date, default: null }, // soft delete
   },
   { timestamps: true },
);

// Indexes for performance
CustomerSchema.index({ organizationId: 1 });
CustomerSchema.index({ name: 1, email: 1 });

export default mongoose.model("Customer", CustomerSchema);
