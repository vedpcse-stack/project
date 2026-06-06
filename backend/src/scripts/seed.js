const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Role = require('../models/Role');
const User = require('../models/User');
const Vendor = require('../models/Vendor');

const seedDB = async () => {
  try {
    console.log('Seeding Database...');

    // 1. Seed Roles
    const roles = [
      { name: 'Admin', permissions: ['all'] },
      { name: 'Procurement Officer', permissions: ['rfq:create', 'rfq:edit', 'vendor:read', 'quote:read'] },
      { name: 'Manager', permissions: ['approval:write', 'po:read', 'invoice:read'] },
      { name: 'Vendor', permissions: ['quote:write', 'invoice:write', 'rfq:read'] }
    ];

    for (const r of roles) {
      await Role.findOneAndUpdate({ name: r.name }, r, { upsert: true, new: true });
    }
    console.log('Roles seeded successfully.');

    // 2. Seed Vendors
    const vendors = [
      {
        name: 'Apex IT Solutions',
        gstNumber: '27AAAAA1111A1Z1',
        email: 'apex@vendorbridge.com',
        phone: '9876543210',
        address: '101, Tech Park, Phase 2, Pune, MH, 411057',
        category: 'IT Solutions',
        rating: 4.8,
        status: 'Active'
      },
      {
        name: 'Prism Office Supplies',
        gstNumber: '27BBBBB2222B2Z2',
        email: 'prism@vendorbridge.com',
        phone: '9876543211',
        address: '404, Stationery Hub, Bandra, Mumbai, MH, 400050',
        category: 'Office Supplies',
        rating: 4.2,
        status: 'Active'
      },
      {
        name: 'Swift Logistics Corp',
        gstNumber: '27CCCCC3333C3Z3',
        email: 'swift@vendorbridge.com',
        phone: '9876543212',
        address: '502, Cargo Terminal, Airport Road, Bangalore, KA, 560002',
        category: 'Logistics',
        rating: 4.5,
        status: 'Active'
      }
    ];

    const seededVendors = [];
    for (const v of vendors) {
      const dbVendor = await Vendor.findOneAndUpdate({ gstNumber: v.gstNumber }, v, { upsert: true, new: true });
      seededVendors.push(dbVendor);
    }
    console.log('Vendors seeded successfully.');

    // 3. Seed Users
    const salt = await bcrypt.genSalt(10);
    const defaultPassword = 'Password123';
    const hashedPass = await bcrypt.hash(defaultPassword, salt);

    const users = [
      {
        name: 'System Admin',
        email: 'admin@vendorbridge.com',
        passwordHash: hashedPass,
        role: 'Admin',
        vendorProfile: null
      },
      {
        name: 'Procurement Officer John',
        email: 'officer@vendorbridge.com',
        passwordHash: hashedPass,
        role: 'Procurement Officer',
        vendorProfile: null
      },
      {
        name: 'Manager Robert',
        email: 'manager@vendorbridge.com',
        passwordHash: hashedPass,
        role: 'Manager',
        vendorProfile: null
      },
      {
        name: 'Apex Tech Vendor',
        email: 'apex@vendorbridge.com',
        passwordHash: hashedPass,
        role: 'Vendor',
        vendorProfile: seededVendors[0]._id
      },
      {
        name: 'Prism Stationer Vendor',
        email: 'prism@vendorbridge.com',
        passwordHash: hashedPass,
        role: 'Vendor',
        vendorProfile: seededVendors[1]._id
      }
    ];

    for (const u of users) {
      await User.findOneAndUpdate({ email: u.email }, u, { upsert: true });
    }
    
    console.log('--- DATABASE SEEDING COMPLETED ---');
    console.log('Default credentials for testing:');
    console.log('1. Admin: admin@vendorbridge.com / Password123');
    console.log('2. Procurement: officer@vendorbridge.com / Password123');
    console.log('3. Manager: manager@vendorbridge.com / Password123');
    console.log('4. Apex Vendor: apex@vendorbridge.com / Password123');
    console.log('5. Prism Vendor: prism@vendorbridge.com / Password123');
    console.log('----------------------------------');

  } catch (error) {
    console.error('Seeding database failed:', error.message);
  }
};

module.exports = seedDB;
