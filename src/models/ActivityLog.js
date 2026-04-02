import mongoose from "mongoose";

const ActivityLogSchema = new mongoose.Schema({
   entityType: { type: String, required: true }, // customer, note, etc
   entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
   action: { type: String, required: true }, // created, updated, deleted, restored
   performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
   },
   organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
   },
   timestamp: { type: Date, default: Date.now },
});

ActivityLogSchema.index({ organizationId: 1, timestamp: -1 });

export default mongoose.model("ActivityLog", ActivityLogSchema);
