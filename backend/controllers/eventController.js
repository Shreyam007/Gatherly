import Event from '../models/Event.js';
import Registration from '../models/Registration.js';

// @desc    Get all events (with filtering)
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};

    // Filter by category
    if (category && category !== 'All') {
      query.category = category;
    }

    // Filter by text search (title, location, or description)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const events = await Event.find(query)
      .sort({ date: 1 })
      .populate('createdBy', 'name email');

    res.json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving events' });
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      'createdBy',
      'name email'
    );

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.status(500).json({ message: 'Server error retrieving event details' });
  }
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (Organizer/Admin only)
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      date,
      time,
      location,
      capacity,
      bannerImage,
    } = req.body;

    if (
      !title ||
      !description ||
      !category ||
      !date ||
      !time ||
      !location ||
      !capacity
    ) {
      return res.status(400).json({ message: 'Please add all required fields' });
    }

    const event = await Event.create({
      title,
      description,
      category,
      date,
      time,
      location,
      capacity,
      bannerImage: bannerImage || '',
      createdBy: req.user.id,
    });

    res.status(201).json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating event' });
  }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private (Owner only)
const updateEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      date,
      time,
      location,
      capacity,
      bannerImage,
    } = req.body;

    const event = req.event; // attached by verifyOwner middleware

    event.title = title || event.title;
    event.description = description || event.description;
    event.category = category || event.category;
    event.date = date || event.date;
    event.time = time || event.time;
    event.location = location || event.location;
    event.capacity = capacity || event.capacity;
    event.bannerImage =
      bannerImage !== undefined ? bannerImage : event.bannerImage;

    const updatedEvent = await event.save();
    res.json(updatedEvent);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating event' });
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private (Owner only)
const deleteEvent = async (req, res) => {
  try {
    const event = req.event; // attached by verifyOwner middleware
    
    // Delete all registrations for this event to avoid orphaned records
    await Registration.deleteMany({ event: event._id });
    
    await event.deleteOne();
    res.json({ message: 'Event successfully removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting event' });
  }
};

export { getEvents, getEventById, createEvent, updateEvent, deleteEvent };
