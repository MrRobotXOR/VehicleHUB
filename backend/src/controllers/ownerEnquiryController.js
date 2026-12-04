const {
  getOwnerEnquiries,
  getEnquiryById,
  addMessage,
} = require('../services/enquiryService');

/**
 * GET /api/v1/enquiries/owner-enquiries
 * Get owner's enquiries about their vehicles.
 */
const ownerEnquiries = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const result = await getOwnerEnquiries(req.user.id, {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      status,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/enquiries/:id/owner-reply
 * Owner replies to an enquiry.
 */
const ownerReply = async (req, res, next) => {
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
      'owner',
      content.trim(),
      'in_app'
    );
    
    res.status(200).json({
      success: true,
      message: 'Message sent to admin.',
      data:    { enquiry },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  ownerEnquiries,
  ownerReply,
};
