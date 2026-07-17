import Event from '../models/Event.js';

const verifyOwner = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Verify user ownership (allow organizer or admin)
    if (
      event.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'organizer' &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        message: 'Forbidden: You are not authorized to modify this event',
      });
    }

    // Attach event to request so we don't have to query it again in the controller
    req.event = event;
    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during ownership check' });
  }
};

export default verifyOwner;
