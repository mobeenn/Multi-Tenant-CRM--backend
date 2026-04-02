import ActivityLog from "../models/ActivityLog.js";

// ---------------------- GET ACTIVITY LOGS ----------------------
export const getActivityLogs = async (req, res) => {
   try {
      const { page = 1, limit = 10, entityType, action } = req.query;

      // Build query with multi-tenant + optional filters
      const query = { organizationId: req.user.organizationId };

      if (entityType) query.entityType = entityType;
      if (action) query.action = action;

      const logs = await ActivityLog.find(query)
         .populate("performedBy", "name email role") // show who performed
         .sort({ timestamp: -1 })
         .skip((page - 1) * limit)
         .limit(Number(limit));

      const total = await ActivityLog.countDocuments(query);

      return res.json({
         total,
         page: Number(page),
         limit: Number(limit),
         logs,
      });
   } catch (err) {
      return res.status(500).json({ message: err.message });
   }
};
