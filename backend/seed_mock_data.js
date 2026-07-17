import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';
import crypto from 'crypto';

dotenv.config();

async function seed() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected successfully!');

    // 1. Find Shrey (the host)
    let host = await User.findOne({ email: 'shreyam.pandey24@pcu.edu.in' });
    if (!host) {
      console.log('Host shreyam.pandey24@pcu.edu.in not found, creating user...');
      host = await User.create({
        name: 'Shrey',
        email: 'shreyam.pandey24@pcu.edu.in',
        password: '$2a$10$tZ27eE/o.9xNleGj5cpx8O202020202020202020202020202020', // placeholder
        role: 'organizer'
      });
    }
    console.log(`Using Host: ${host.name} (${host._id})`);

    // 2. Find or create the "Summt" event
    let event = await Event.findOne({ createdBy: host._id, title: /Summt/i });
    if (!event) {
      console.log('Event "Summt" not found, creating it...');
      event = await Event.create({
        title: 'Summt 2026',
        description: 'The ultimate summit for developers, designers, and managers.',
        category: 'Tech',
        date: new Date('2026-08-01T10:00:00Z'),
        time: '10:00 AM',
        location: 'Silicon Valley Convention Center',
        capacity: 100,
        createdBy: host._id,
        ticketTypes: [
          { name: 'General Admission', price: 0, capacity: 80, registeredCount: 0 },
          { name: 'VIP Pass', price: 99, capacity: 20, registeredCount: 0 }
        ]
      });
    }
    console.log(`Using Event: ${event.title} (${event._id})`);

    // 3. Create another mock event for variety
    let devEvent = await Event.findOne({ createdBy: host._id, title: /Developer Workshop/i });
    if (!devEvent) {
      devEvent = await Event.create({
        title: 'Developer Workshop: Modern Web Stack',
        description: 'Hands-on coding workshop on Vite, Express, React, and MongoDB.',
        category: 'Tech',
        date: new Date('2026-09-12T14:00:00Z'),
        time: '2:00 PM',
        location: 'Online via Zoom',
        capacity: 50,
        createdBy: host._id,
        ticketTypes: [
          { name: 'General Admission', price: 0, capacity: 40, registeredCount: 0 },
          { name: 'Standard Seat', price: 20, capacity: 10, registeredCount: 0 }
        ]
      });
    }

    // 4. Generate 15 mock attendee users
    console.log('Generating mock attendees and registrations...');
    const mockNames = [
      'John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Williams', 'Charlie Brown',
      'Diana Prince', 'Evan Wright', 'Fiona Gallagher', 'George Costanza', 'Hannah Abbott',
      'Ian Malcolm', 'Julia Roberts', 'Kevin Bacon', 'Laura Croft', 'Michael Scott'
    ];

    let registeredCount = 0;
    let devRegisteredCount = 0;

    for (let i = 0; i < mockNames.length; i++) {
      const name = mockNames[i];
      const email = `${name.toLowerCase().replace(/\s+/g, '')}@example.com`;

      let user = await User.findOne({ email });
      if (!user) {
        user = await User.create({
          name,
          email,
          password: 'mockpassword123',
          role: 'user'
        });
      }

      // Check if registration already exists for event "Summt"
      let reg = await Registration.findOne({ event: event._id, user: user._id });
      if (!reg) {
        const ticketType = i % 4 === 0 ? 'VIP Pass' : 'General Admission';
        const checkedIn = i % 3 === 0; // Check in 1/3 of the attendees
        const ticketHash = crypto.randomBytes(8).toString('hex').toUpperCase();

        reg = await Registration.create({
          event: event._id,
          user: user._id,
          ticketType,
          ticketHash,
          quantity: 1,
          totalPrice: ticketType === 'VIP Pass' ? 99 : 0,
          status: 'registered',
          checkedIn,
          checkedInAt: checkedIn ? new Date() : null
        });

        // Update counts
        const targetTier = event.ticketTypes.find(t => t.name === ticketType);
        if (targetTier) targetTier.registeredCount += 1;
        registeredCount += 1;
      }

      // Check if registration exists for "Developer Workshop"
      let devReg = await Registration.findOne({ event: devEvent._id, user: user._id });
      if (!devReg) {
        const ticketType = i % 5 === 0 ? 'Standard Seat' : 'General Admission';
        const checkedIn = i % 2 === 0; // Check in half the attendees
        const ticketHash = crypto.randomBytes(8).toString('hex').toUpperCase();

        devReg = await Registration.create({
          event: devEvent._id,
          user: user._id,
          ticketType,
          ticketHash,
          quantity: 1,
          totalPrice: ticketType === 'Standard Seat' ? 20 : 0,
          status: 'registered',
          checkedIn,
          checkedInAt: checkedIn ? new Date() : null
        });

        // Update counts
        const targetTier = devEvent.ticketTypes.find(t => t.name === ticketType);
        if (targetTier) targetTier.registeredCount += 1;
        devRegisteredCount += 1;
      }
    }

    // Update and save event registration numbers
    if (registeredCount > 0) {
      event.registeredCount = (event.registeredCount || 0) + registeredCount;
      await event.save();
      console.log(`Updated registrations count for ${event.title}: ${event.registeredCount}`);
    }

    if (devRegisteredCount > 0) {
      devEvent.registeredCount = (devEvent.registeredCount || 0) + devRegisteredCount;
      await devEvent.save();
      console.log(`Updated registrations count for ${devEvent.title}: ${devEvent.registeredCount}`);
    }

    console.log('Mock seeding complete!');
    process.exit(0);

  } catch (err) {
    console.error('Error seeding database:', err);
    process.exit(1);
  }
}

seed();
