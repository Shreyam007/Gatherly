import Registration from '../models/Registration.js';
import Event from '../models/Event.js';

// @desc    Get all registrations for an event (Host Roster)
// @route   GET /api/attendance/events/:id/roster
// @access  Private (Organizer Only)
const getEventRoster = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Verify event exists
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Verify authorization (Only event owner or organizer/admin can manage roster)
    if (
      event.createdBy.toString() !== userId &&
      req.user.role !== 'organizer' &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Forbidden: Not authorized to view this roster' });
    }

    // Fetch all registrations (active + waitlisted) populated with user details
    const roster = await Registration.find({
      event: id,
      status: { $in: ['registered', 'waitlist'] },
    }).populate('user', 'name email');

    res.json({
      event,
      roster,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving roster' });
  }
};

// @desc    Toggle manual check-in status of an attendee
// @route   POST /api/attendance/checkin/manual/:regId
// @access  Private (Organizer Only)
const toggleManualCheckIn = async (req, res) => {
  try {
    const { regId } = req.params;
    const userId = req.user.id;

    // Find registration
    const registration = await Registration.findById(regId).populate('event');
    if (!registration) {
      return res.status(404).json({ message: 'Registration record not found' });
    }

    // Verify organizer permission
    if (
      registration.event.createdBy.toString() !== userId &&
      req.user.role !== 'organizer' &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Forbidden: Not authorized to check in participants' });
    }

    if (registration.status !== 'registered') {
      return res.status(400).json({ message: 'Cannot check in a waitlisted or cancelled participant' });
    }

    // Toggle check in
    registration.checkedIn = !registration.checkedIn;
    registration.checkedInAt = registration.checkedIn ? new Date() : null;
    await registration.save();

    res.json({
      message: registration.checkedIn ? 'Check-in successful' : 'Check-in reverted',
      registration,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during check-in toggle' });
  }
};

// @desc    Verify QR Code / Ticket Hash check-in
// @route   POST /api/attendance/checkin/scan
// @access  Private (Organizer Only)
const checkInViaHash = async (req, res) => {
  try {
    const { ticketHash, eventId } = req.body;
    const userId = req.user.id;

    if (!ticketHash || !eventId) {
      return res.status(400).json({ message: 'Please provide ticketHash and eventId' });
    }

    // Find registration
    const registration = await Registration.findOne({
      event: eventId,
      ticketHash,
      status: 'registered',
    }).populate('user', 'name email').populate('event');

    if (!registration) {
      return res.status(404).json({ message: 'Invalid ticket or ticket hash not found for this event' });
    }

    // Verify organizer permissions
    if (
      registration.event.createdBy.toString() !== userId &&
      req.user.role !== 'organizer' &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Forbidden: Not authorized to scan tickets for this event' });
    }

    if (registration.checkedIn) {
      return res.status(400).json({
        message: 'Ticket already scanned',
        user: registration.user.name,
      });
    }

    // Check in user
    registration.checkedIn = true;
    registration.checkedInAt = new Date();
    await registration.save();

    res.json({
      message: `Successfully checked in ${registration.user.name}!`,
      registration,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error scanning ticket' });
  }
};

export { getEventRoster, toggleManualCheckIn, checkInViaHash };
