import mongoose from "mongoose";

const NoteSchema = new mongoose.Schema(
   {
      content: { type: String, required: true },
      customerId: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "Customer",
         required: true,
      },
      organizationId: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "Organization",
         required: true,
      },
      createdBy: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "User",
         required: true,
      },
   },
   { timestamps: true },
);

// Index for performance
NoteSchema.index({ organizationId: 1, customerId: 1 });

export default mongoose.model("Note", NoteSchema);
