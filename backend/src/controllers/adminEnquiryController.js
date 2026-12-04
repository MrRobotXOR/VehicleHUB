const {
  getAdminEnquiries,
  getEnquiryById,
  updateStatus,
  updatePriority,
  assignToAdmin,
  addMessage,
  addInternalNote,
  getTimeline,
} = require('../services/enquiryService');

/**
 * GET /api/v1/admin/enquiries
 * Get admin enquiries (all enquiries).
 */
const adminEnquiries = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, priority, q } = req.query;
    const result = await getAdminEnquiries({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      status,
      priority,
      q,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/admin/enquiries/:id
 * Get admin enquiry details.
 */
const adminGetById = async (req, res, next) => {
  try {
    const enquiry = await getEnquiryById(
      req.params.id,
      req.user.id,
      req.user.role
    );
    res.status(200).json({ success: true, data: { enquiry } });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/admin/enquiries/:id/status
 * Update enquiry status.
 */
const updateStatusAction = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) {
      const err = new Error('Status is required');
      err.statusCode = 400;
      throw err;
    }

    const enquiry = await updateStatus(req.params.id, status, req.user.id);
    
    res.status(200).json({
      success: true,
      message: `Enquiry status updated to ${status}.`,
      data:    { enquiry },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/admin/enquiries/:id/priority
 * Update enquiry priority.
 */
const updatePriorityAction = async (req, res, next) => {
  try {
    const { priority } = req.body;
    if (!priority) {
      const err = new Error('Priority is required');
      err.statusCode = 400;
      throw err;
    }

    const enquiry = await updatePriority(req.params.id, priority, req.user.id);
    
    res.status(200).json({
      success: true,
      message: `Enquiry priority updated to ${priority}.`,
      data:    { enquiry },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/admin/enquiries/:id/assign
 * Assign enquiry to an admin.
 */
const assignToAdminAction = async (req, res, next) => {
  try {
    const { adminId } = req.body;
    if (!adminId) {
      const err = new Error('Admin ID is required');
      err.statusCode = 400;
      throw err;
    }

    const enquiry = await assignToAdmin(req.params.id, adminId, req.user.id);
    
    res.status(200).json({
      success: true,
      message: 'Enquiry assigned to admin.',
      data:    { enquiry },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/admin/enquiries/:id/messages
 * Add a message to an enquiry (admin).
 */
const addAdminMessage = async (req, res, next) => {
  try {
    const { content, recipientType, channel } = req.body;
    
    if (!content || content.trim() === '') {
      const err = new Error('Message content is required');
      err.statusCode = 400;
      throw err;
    }

    if (!recipientType || !['customer', 'owner', 'internal'].includes(recipientType)) {
      const err = new Error('Valid recipient type is required (customer, owner, or internal)');
      err.statusCode = 400;
      throw err;
    }

    const enquiry = await addMessage(
      req.params.id,
      req.user.id,
      recipientType,
      content.trim(),
      channel || 'in_app'
    );
    
    res.status(200).json({
      success: true,
      message: 'Message sent successfully.',
      data:    { enquiry },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/admin/enquiries/:id/internal-notes
 * Add internal note to an enquiry (admin).
 */
const addInternalNoteAction = async (req, res, next) => {
  try {
    const { note } = req.body;
    if (!note || note.trim() === '') {
      const err = new Error('Note content is required');
      err.statusCode = 400;
      throw err;
    }

    const enquiry = await addInternalNote(req.params.id, req.user.id, note.trim());
    
    res.status(200).json({
      success: true,
      message: 'Internal note added.',
      data:    { enquiry },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/admin/enquiries/:id/timeline
 * Get enquiry timeline with filtered messages.
 */
const getTimelineAction = async (req, res, next) => {
  try {
    const result = await getTimeline(req.params.id, req.user.id, req.user.role);
    
    res.status(200).json({
      success: true,
      data:    result,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  adminEnquiries,
  adminGetById,
  updateStatusAction,
  updatePriorityAction,
  assignToAdminAction,
  addAdminMessage,
  addInternalNoteAction,
  getTimelineAction,
};
