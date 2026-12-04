const {
  createEnquiry,
  getCustomerEnquiries,
  getOwnerEnquiries,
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
 * POST /api/v1/enquiries
 * Create a new enquiry (authenticated or guest).
 */
const create = async (req, res, next) => {
  try {
    const customerData = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone || '',
      preferredContactMethod: req.body.preferredContactMethod || 'email',
      message: req.body.message,
      preferredStartDate: req.body.preferredStartDate || null,
      preferredEndDate: req.body.preferredEndDate || null,
    };

    const enquiry = await createEnquiry(customerData, req.params.vehicleId, req.user?.id || null);
    
    res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully. We will contact you shortly.',
      data:    { enquiry },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/enquiries/my-enquiries
 * Get customer's enquiries.
 */
const myEnquiries = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await getCustomerEnquiries(req.user.id, {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/enquiries/:id
 * Get a single enquiry.
 */
const getById = async (req, res, next) => {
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
 * POST /api/v1/enquiries/:id/reply
 * Customer replies to an enquiry.
 */
const reply = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || content.trim() === '') {
      const err = new Error('Message content is required');
      err.statusCode = 400;
      throw err;
    }

    const enquiry = await addMessage(
      req.params.id,
      req.user.id,
      'customer',
      content.trim(),
      'in_app'
    );
    
    res.status(200).json({
      success: true,
      message: 'Reply sent successfully.',
      data:    { enquiry },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  create,
  myEnquiries,
  getById,
  reply,
};
