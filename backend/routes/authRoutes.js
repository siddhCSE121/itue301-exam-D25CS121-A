const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

function publicCustomer(customer) {
  return {
    id: customer._id.toString(),
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  };
}

router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {};

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    password.length < 8
  ) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and a password of at least 8 characters are required.',
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const customer = await Customer.create({
    name,
    email,
    phone,
    password: passwordHash,
    role: 'customer',
  });

  return res.status(201).json({
    success: true,
    message: 'Customer account created.',
    data: { customer: publicCustomer(customer) },
  });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.',
    });
  }

  const customer = await Customer.findOne({
    email: String(email).trim().toLowerCase(),
  }).select('+password');
  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    return res.status(401).json({
      success: false,
      message: 'Email or password is incorrect.',
    });
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured.');
  }

  const token = jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  );

  return res.status(200).json({
    success: true,
    data: { customer: publicCustomer(customer), token },
  });
});

module.exports = router;
