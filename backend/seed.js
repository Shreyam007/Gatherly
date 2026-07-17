import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Event from './models/Event.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const seedEvents = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    // 1. Create default organizer if none exists
    let organizer = await User.findOne({ role: 'organizer' });
    if (!organizer) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      organizer = await User.create({
        name: 'Gatherly Event Host',
        email: 'host@gatherly.com',
        password: hashedPassword,
        role: 'organizer',
      });
      console.log('Created default organizer user: host@gatherly.com / password123');
    }

    const mockEvents = [
      {
        title: 'Global AI & Robotics Expo 2026',
        description: 'Explore the frontiers of generative artificial intelligence and humanoid robotics. Featuring interactive panels, live showcases, and networking sessions with leading researchers.',
        category: 'Tech',
        date: new Date('2026-10-15T09:00:00Z'),
        time: '9:00 AM',
        location: 'San Francisco Convention Center',
        capacity: 350,
        registeredCount: 0,
        createdBy: organizer._id,
        bannerImage: '/ai_robotics.png',
        visibility: 'public',
        ticketTypes: [
          { name: 'General Admission', price: 0, capacity: 300, registeredCount: 0 },
          { name: 'VIP Pass', price: 150, capacity: 50, registeredCount: 0 }
        ]
      },
      {
        title: 'Next-Gen UI/UX Masterclass',
        description: 'Deep dive into advanced glassmorphic styling, responsive layout composition, interactive micro-animations, and dynamic prototyping conventions for SaaS design structures.',
        category: 'Design',
        date: new Date('2026-11-20T14:00:00Z'),
        time: '2:00 PM',
        location: 'Creative Labs Center & Zoom',
        capacity: 80,
        registeredCount: 0,
        createdBy: organizer._id,
        bannerImage: '/ui_ux.png',
        visibility: 'public',
        ticketTypes: [
          { name: 'General Admission', price: 0, capacity: 60, registeredCount: 0 },
          { name: 'VIP Ticket', price: 49, capacity: 20, registeredCount: 0 }
        ]
      },
      {
        title: 'SaaS Ventures Angel Pitch 2026',
        description: 'Top-tier early-stage software startups pitch live to leading venture capitalists, angel investors, and tech syndicate representatives. Q&A and networking mixer to follow.',
        category: 'Business',
        date: new Date('2026-09-08T10:00:00Z'),
        time: '10:00 AM',
        location: 'Silicon Valley Innovation Hub',
        capacity: 150,
        registeredCount: 0,
        createdBy: organizer._id,
        bannerImage: '/ui_ux.png', // Fallback to designer workspaces
        visibility: 'public',
        ticketTypes: [
          { name: 'Standard Seat', price: 10, capacity: 120, registeredCount: 0 },
          { name: 'VIP Roundtable', price: 199, capacity: 30, registeredCount: 0 }
        ]
      },
      {
        title: 'Growth Marketing Boot Camp',
        description: 'Learn modern search engine optimization frameworks, advanced lead acquisition cycles, predictive marketing operations, and performance tracking models directly from industry leaders.',
        category: 'Marketing',
        date: new Date('2026-08-25T11:00:00Z'),
        time: '11:00 AM',
        location: 'Marketing Collective Room',
        capacity: 120,
        registeredCount: 0,
        createdBy: organizer._id,
        bannerImage: '/ui_ux.png', // Fallback banner
        visibility: 'public',
        ticketTypes: [
          { name: 'General Admission', price: 0, capacity: 100, registeredCount: 0 },
          { name: 'VIP Cohort Access', price: 99, capacity: 20, registeredCount: 0 }
        ]
      },
      {
        title: 'Acoustic Indie Sunset Session',
        description: 'An intimate open-air gathering showcasing local acoustic singer-songwriters. Enjoy live indie sets, custom beverage bars, and food stalls as the sun sets over the valley.',
        category: 'Music',
        date: new Date('2026-07-30T17:30:00Z'),
        time: '5:30 PM',
        location: 'Canyon Ridge Amphitheater',
        capacity: 75,
        registeredCount: 0,
        createdBy: organizer._id,
        bannerImage: '/indie_concert.png',
        visibility: 'public',
        ticketTypes: [
          { name: 'General Entry', price: 15, capacity: 60, registeredCount: 0 },
          { name: 'VIP Lounge Couch', price: 75, capacity: 15, registeredCount: 0 }
        ]
      },
      {
        title: 'Blockchain & Web3 Architectures',
        description: 'Technical breakdown of next-generation decentralized databases, consensus validation, layer-2 scalability frameworks, smart contract security audits, and zero-knowledge proofs.',
        category: 'Tech',
        date: new Date('2026-12-05T13:00:00Z'),
        time: '1:00 PM',
        location: 'Tech Hub Meeting Space',
        capacity: 100,
        registeredCount: 0,
        createdBy: organizer._id,
        bannerImage: '/blockchain.png',
        visibility: 'public',
        ticketTypes: [
          { name: 'Developer Seat', price: 0, capacity: 80, registeredCount: 0 },
          { name: 'VIP Founder Access', price: 120, capacity: 20, registeredCount: 0 }
        ]
      },
    ];

    // Wipe any existing seed events first to ensure schema updates and banners apply
    console.log('Clearing old seed events...');
    await Event.deleteMany({ title: { $in: mockEvents.map(e => e.title) } });

    console.log('Inserting seed events...');
    await Event.insertMany(mockEvents);

    console.log(`Successfully seeded ${mockEvents.length} events with local banner photos & ticket types!`);
    await mongoose.connection.close();
    console.log('Database connection closed.');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedEvents();
