import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
    },
    category: {
      type: String,
      required: [true, 'Please provide a category'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Please provide a date'],
    },
    time: {
      type: String,
      required: [true, 'Please provide a time'],
    },
    location: {
      type: String,
      required: [true, 'Please provide a location'],
    },
    capacity: {
      type: Number,
      required: [true, 'Please provide a capacity limit'],
      min: [1, 'Capacity must be at least 1'],
    },
    bannerImage: {
      type: String,
      default: '',
    },
    visibility: {
      type: String,
      enum: ['public', 'draft'],
      default: 'public',
    },
    ticketTypes: [
      {
        name: {
          type: String,
          required: true,
          default: 'General Admission',
        },
        price: {
          type: Number,
          required: true,
          default: 0,
        },
        capacity: {
          type: Number,
          required: true,
        },
        registeredCount: {
          type: Number,
          default: 0,
        },
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    registeredCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Event = mongoose.model('Event', eventSchema);
export default Event;
