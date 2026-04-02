import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
   {
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      password: { type: String, required: true },
      role: {
         type: String,
         enum: ["admin", "member"],
         default: "member",
      },
      organizationId: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "Organization",
         required: true,
      },
   },
   { timestamps: true },
);

export default mongoose.model("User", UserSchema);
