import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';

// @desc    Get user/organizer dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role; // 'user', 'organizer', 'admin'

    if (role === 'organizer' || role === 'admin') {
      // 1. Total events created by organizer
      const totalEvents = await Event.countDocuments({ createdBy: userId });

      // 2. Upcoming events created by organizer
      const upcomingEvents = await Event.countDocuments({
        createdBy: userId,
        date: { $gte: new Date() },
      });

      // 3. Aggregate total participant registrations across organizer's events
      const regAggregate = await Registration.aggregate([
        {
          $lookup: {
            from: 'events',
            localField: 'event',
            foreignField: '_id',
            as: 'eventDetails',
          },
        },
        { $unwind: '$eventDetails' },
        {
          $match: {
            'eventDetails.createdBy': new mongoose.Types.ObjectId(userId),
            status: 'registered',
          },
        },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
          },
        },
      ]);
      const totalRegistrations = regAggregate.length > 0 ? regAggregate[0].count : 0;

      // 4. Retrieve recent registrations for organizer's events
      const organizerEvents = await Event.find({ createdBy: userId });
      const organizerEventIds = organizerEvents.map((e) => e._id);

      const recentActivity = await Registration.find({
        event: { $in: organizerEventIds },
        status: 'registered',
      })
        .sort({ registeredAt: -1 })
        .limit(5)
        .populate('user', 'name email')
        .populate('event', 'title');

      // 5. Chart Data: Slots booked per event
      const chartData = await Event.aggregate([
        { $match: { createdBy: new mongoose.Types.ObjectId(userId) } },
        {
          $project: {
            _id: 0,
            name: '$title',
            count: '$registeredCount',
          },
        },
        { $limit: 6 },
      ]);

      return res.json({
        role,
        stats: {
          totalEvents,
          upcomingEvents,
          totalRegistrations,
        },
        recentActivity,
        chartData,
      });
    } else {
      // Attendee/User metrics
      // 1. Total events registered
      const totalEvents = await Registration.countDocuments({
        user: userId,
        status: 'registered',
      });

      // 2. Upcoming events registered (Aggregation)
      const upcomingRegAggregate = await Registration.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId), status: 'registered' } },
        {
          $lookup: {
            from: 'events',
            localField: 'event',
            foreignField: '_id',
            as: 'eventDetails',
          },
        },
        { $unwind: '$eventDetails' },
        {
          $match: {
            'eventDetails.date': { $gte: new Date() },
          },
        },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
          },
        },
      ]);
      const upcomingEvents = upcomingRegAggregate.length > 0 ? upcomingRegAggregate[0].count : 0;

      // 3. Total registrations (for attendees, same as totalEvents booked)
      const totalRegistrations = totalEvents;

      // 4. Recent activity: attendee's last 5 bookings
      const recentActivity = await Registration.find({
        user: userId,
        status: 'registered',
      })
        .sort({ registeredAt: -1 })
        .limit(5)
        .populate({
          path: 'event',
          populate: { path: 'createdBy', select: 'name' },
        });

      // 5. Chart Data: Bookings categorized by category
      const chartData = await Registration.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId), status: 'registered' } },
        {
          $lookup: {
            from: 'events',
            localField: 'event',
            foreignField: '_id',
            as: 'eventDetails',
          },
        },
        { $unwind: '$eventDetails' },
        {
          $group: {
            _id: '$eventDetails.category',
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            _id: 0,
            name: '$_id',
            count: '$count',
          },
        },
        { $limit: 6 },
      ]);

      return res.json({
        role,
        stats: {
          totalEvents,
          upcomingEvents,
          totalRegistrations,
        },
        recentActivity,
        chartData,
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving dashboard stats' });
  }
};

export { getDashboardStats };
