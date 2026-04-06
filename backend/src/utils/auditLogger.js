import AuditLog from "../models/AuditLog.js";

/**
 * Log user activity for audit purposes
 * @param {Object} params - Activity parameters
 * @param {string} params.userId - User performing the action
 * @param {string} params.action - Action type (e.g., "CREATE_USER", "UPDATE_PROFILE")
 * @param {string} params.entityType - Entity type (e.g., "User", "Student")
 * @param {string} params.entityId - Entity ID being acted upon
 * @param {Object} params.oldValues - Previous values (optional)
 * @param {Object} params.newValues - New values (optional)
 * @param {Object} params.metadata - Additional metadata (optional)
 * @param {Object} params.req - Express request object for IP/User-Agent
 */
export const logActivity = async ({
  userId,
  action,
  entityType,
  entityId = null,
  oldValues = null,
  newValues = null,
  metadata = {},
  req = null,
}) => {
  try {
    // Get user info for schoolId
    const User = (await import("../models/User.js")).default;
    const user = await User.findById(userId).select("schoolId");

    if (!user) {
      console.warn(`Audit log failed: User ${userId} not found`);
      return;
    }

    const auditEntry = {
      schoolId: user.schoolId,
      userId,
      action,
      entityType,
      entityId,
      oldValues,
      newValues,
      metadata,
    };

    // Add request metadata if available
    if (req) {
      auditEntry.ipAddress = req.ip || req.connection?.remoteAddress || "";
      auditEntry.userAgent = req.get("User-Agent") || "";
      auditEntry.sessionId = req.sessionId || "";
    }

    await AuditLog.create(auditEntry);
  } catch (error) {
    console.error("Audit logging failed:", error);
    // Don't throw error to avoid breaking main functionality
  }
};

/**
 * Get audit logs for a specific entity
 * @param {string} entityType - Entity type
 * @param {string} entityId - Entity ID
 * @param {string} schoolId - School ID
 * @param {number} limit - Maximum number of logs to return
 */
export const getEntityAuditTrail = async (entityType, entityId, schoolId, limit = 50) => {
  try {
    return await AuditLog.find({
      schoolId,
      entityType,
      entityId,
    })
      .populate("userId", "profile.firstName profile.lastName email role")
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();
  } catch (error) {
    console.error("Failed to get entity audit trail:", error);
    return [];
  }
};

/**
 * Get user activity summary
 * @param {string} userId - User ID
 * @param {string} schoolId - School ID
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 */
export const getUserActivitySummary = async (userId, schoolId, startDate, endDate) => {
  try {
    const matchStage = {
      schoolId,
      userId,
      timestamp: {
        $gte: startDate,
        $lte: endDate,
      },
    };

    return await AuditLog.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$action",
          count: { $sum: 1 },
          lastActivity: { $max: "$timestamp" },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);
  } catch (error) {
    console.error("Failed to get user activity summary:", error);
    return [];
  }
};