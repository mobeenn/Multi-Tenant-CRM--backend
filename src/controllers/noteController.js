import Note from "../models/Note.js";
import Customer from "../models/Customer.js";
import ActivityLog from "../models/ActivityLog.js";

// create note
export const addNote = async (req, res) => {
   try {
      const { customerId, content } = req.body;

      if (!customerId || !content)
         return res
            .status(400)
            .json({ message: "Customer and content required" });

      const customer = await Customer.findOne({
         _id: customerId,
         organizationId: req.user.organizationId,
      });

      if (!customer)
         return res.status(404).json({ message: "Customer not found" });

      const note = await Note.create({
         content,
         customerId,
         organizationId: req.user.organizationId,
         createdBy: req.user.id,
      });

      await ActivityLog.create({
         entityType: "note",
         entityId: note._id,
         action: "note_added",
         performedBy: req.user.id,
         organizationId: req.user.organizationId,
      });

      return res.status(201).json({ message: "Note added", note });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};

// get notes for a customer
export const getNotes = async (req, res) => {
   try {
      const { customerId } = req.params;

      const notes = await Note.find({
         customerId,
         organizationId: req.user.organizationId,
      }).sort({ createdAt: -1 });

      return res.json({ total: notes.length, notes });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};

// update note
export const updateNote = async (req, res) => {
   try {
      const { id } = req.params;
      const { content } = req.body;

      const note = await Note.findOne({
         _id: id,
         organizationId: req.user.organizationId,
         createdBy: req.user.id, // Only creator can update
      });

      if (!note) return res.status(404).json({ message: "Note not found" });

      note.content = content ?? note.content;
      await note.save();

      return res.json({ message: "Note updated", note });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};

// del note
export const deleteNote = async (req, res) => {
   try {
      const { id } = req.params;

      const note = await Note.findOne({
         _id: id,
         organizationId: req.user.organizationId,
         createdBy: req.user.id, // Only creator can delete
      });

      if (!note) return res.status(404).json({ message: "Note not found" });

      // await note.remove();
      await note.deleteOne();
      await ActivityLog.create({
         entityType: "note",
         entityId: note._id,
         action: "note_deleted",
         performedBy: req.user.id,
         organizationId: req.user.organizationId,
      });

      return res.json({ message: "Note deleted" });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};
