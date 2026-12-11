const mongoose = require('mongoose');
const Joi = require('joi');

const Trending = require('../models/trending');
const Company = require('../models/company');
const Contact = require('../models/contact');
const PricingTestinomial = require('../models/pricingTestinomials');
const Blog = require('../models/blog');
const Slot = require('../models/slot');
const Wishlist = require('../models/wishlist');
const cloudinary = require('../config/cloudinaryConfig');
const cache = require('../config/redis');

const CATEGORY_ORDER = ['Fintech', 'AI', 'Food', 'EdTech'];
const CACHE_KEYS = {
  company: 'company',
  trending: 'trending',
  blog: 'blog',
  testimonials: 'pricingTestinomial',
};
const BOOKING_EVENT_ID = process.env.COURIER_EVENT_ID || 'AJ8YGY9X11MF3XKSYB0GVJ35MFKN';

// Contact Schema Validation
const contactSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.empty': 'Email should not be empty.',
    'string.base': "Email should be a type of 'text'",
    'any.required': 'Email is required!',
    'string.email': 'Email must be valid!',
  }),
  fullName: Joi.string().min(3).max(40).required().messages({
    'string.empty': 'Full Name should not be empty.',
    'string.base': "Full Name should be a type of 'text'",
    'string.max': 'Full Name should have a maximum of 40 letters',
    'string.min': 'Full Name should have a minimum of 3 letters',
    'any.required': 'Full Name is required!',
  }),
  subject: Joi.string().min(8).max(60).required().messages({
    'string.empty': 'Subject should not be empty.',
    'string.base': "Subject should be a type of 'text'",
    'string.max': 'Subject should have a maximum of 60 letters',
    'string.min': 'Subject should have a minimum of 8 letters',
    'any.required': 'Subject is required!',
  }),
  message: Joi.string().min(8).max(500).required().messages({
    'string.empty': 'Message should not be empty.',
    'string.base': "Message should be a type of 'text'",
    'string.max': 'Message should have a maximum of 500 letters',
    'string.min': 'Message should have a minimum of 8 letters',
    'any.required': 'Message is required!',
  }),
});

async function cached(key, load) {
  const hit = await cache.getJSON(key);
  if (hit) return hit;
  const data = await load();
  await cache.setJSON(key, data);
  return data;
}

function groupByCategory(items) {
  const groups = Object.fromEntries(CATEGORY_ORDER.map((category) => [category, []]));
  for (const item of items) {
    if (!groups[item.category]) groups[item.category] = [];
    groups[item.category].push(item);
  }
  return groups;
}

function timeAgo(date) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000));
  if (days === 0) return 'Today';
  if (days < 30) return days === 1 ? '1 day ago' : `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? '1 month ago' : `${months} months ago`;
  const years = Math.floor(months / 12);
  return years === 1 ? '1 year ago' : `${years} years ago`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

async function sendBookingMail(email, date, time) {
  if (!process.env.COURIER_API_KEY) return null;
  try {
    const response = await fetch('https://api.courier.com/send', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.COURIER_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: { to: { email }, template: BOOKING_EVENT_ID, data: { date, time } } }),
    });
    if (!response.ok) throw new Error(`Courier responded ${response.status}`);
    const { requestId } = await response.json();
    return requestId;
  } catch (err) {
    console.error(`Booking mail failed: ${err.message}`);
    return null;
  }
}

// Get Trending Items
exports.getTrending = async (req, res) => {
  const trending = await cached(CACHE_KEYS.trending, () => Trending.find().sort({ soldAt: -1, _id: 1 }).lean());
  res.send(trending.map((item) => (item.soldAt ? { ...item, soldTime: timeAgo(item.soldAt) } : item)));
};

// Post Trending Items
exports.postTrending = async (req, res) => {
  const { image, name, price, type, trendingText, location } = req.body;
  const soldAt = req.body.soldAt ? new Date(req.body.soldAt) : new Date();
  const result = await Trending.create({ image, name, price, type, trendingText, soldAt, location });
  await cache.del(CACHE_KEYS.trending);
  res.send(result);
};

// Get Company Items grouped by category
exports.getCompany = async (req, res) => {
  const companies = await cached(CACHE_KEYS.company, async () =>
    groupByCategory(await Company.find().sort({ _id: 1 }).lean())
  );
  res.send(companies);
};

// Post Company Items
exports.postCompany = async (req, res) => {
  if (!req.file) return res.status(400).send({ message: 'Image is required' });
  const imgResult = await cloudinary.uploader.upload(req.file.path);
  const { title, content1, content2, price, rating, reviews, category } = req.body;
  const result = await Company.create({
    imageSrc: imgResult.secure_url, title, content1, content2, price, rating, reviews, category,
  });
  await cache.del(CACHE_KEYS.company);
  res.send(result);
};

// Delete a Company
exports.deleteCompany = async (req, res) => {
  const { companyId } = req.body;
  if (!mongoose.isValidObjectId(companyId)) return res.status(400).send({ message: 'Invalid startup id' });
  const result = await Company.findByIdAndDelete(companyId);
  if (!result) return res.status(404).send({ message: 'Startup not found' });
  await cache.del(CACHE_KEYS.company);
  res.send({ message: 'Successfully deleted the Startup!' });
};

// Get Complete Company Info by Company ID
exports.getCompanyInfo = async (req, res) => {
  const { companyId } = req.query;
  if (!mongoose.isValidObjectId(companyId)) return res.status(404).send({ message: 'Startup not found' });
  const info = await Company.findById(companyId).lean();
  if (!info) return res.status(404).send({ message: 'Startup not found' });
  info.content2 = info.content2.replace(/^Revenue:\s*/, '');
  res.send(info);
};

// Get all contact details
exports.getContact = async (req, res) => {
  const contacts = await Contact.find().sort({ createdAt: -1 }).lean();
  res.send(contacts);
};

// Post Contact Details
exports.postContact = async (req, res) => {
  const { error, value } = contactSchema.validate(req.body);
  if (error) return res.send({ message: error.details[0].message, red: 1 });

  const result = await Contact.create(value);
  res.send({ data: result, message: 'We received your request. Our team will contact you shortly!', red: 0 });
};

// Get Testimonials
exports.getPricingTestinomial = async (req, res) => {
  const testimonials = await cached(CACHE_KEYS.testimonials, () =>
    PricingTestinomial.find().sort({ _id: 1 }).lean()
  );
  res.send(testimonials);
};

// Post Testimonials
exports.postPricingTestinomial = async (req, res) => {
  const { imageSrc, quote, customerName } = req.body;
  const result = await PricingTestinomial.create({ imageSrc, quote, customerName });
  await cache.del(CACHE_KEYS.testimonials);
  res.send(result);
};

// Get Blogs
exports.getBlog = async (req, res) => {
  const blogs = await cached(CACHE_KEYS.blog, () => Blog.find().sort({ _id: 1 }).lean());
  const pageNum = parseInt(req.query.pageNum, 10);
  const pageSize = parseInt(req.query.pageSize, 10);
  if (!(pageNum >= 1) || !(pageSize >= 1)) return res.send(blogs);

  const start = (pageNum - 1) * pageSize;
  const data = blogs.slice(start, start + pageSize);
  res.send({
    data,
    Pagination: {
      currentPage: pageNum,
      pageSize: data.length,
      totalRecords: blogs.length,
      totalPages: Math.ceil(blogs.length / pageSize),
    },
  });
};

// Post Blogs
exports.postBlog = async (req, res) => {
  if (!req.file) return res.status(400).send({ message: 'Image is required' });
  const imgResult = await cloudinary.uploader.upload(req.file.path);
  const { title, authorName, url } = req.body;
  const result = await Blog.create({ postImageSrc: imgResult.secure_url, title, authorName, url });
  await cache.del(CACHE_KEYS.blog);
  res.send(result);
};

// Get all Bookings
exports.getBook = async (req, res) => {
  const bookings = await Slot.find().sort({ createdAt: -1 }).lean();
  res.send(bookings);
};

// Book a Service
exports.postBook = async (req, res) => {
  const { name, date } = req.body;
  const hour = Number(req.body.hour);
  const min = Number(req.body.min);
  const ampm = Number(req.body.ampm);

  if (!name || !date || [hour, min, ampm].some(Number.isNaN)) {
    return res.send({ message: 'Please fill all the fields!', red: 1 });
  }
  const hour24 = (hour % 12) + (ampm === 1 ? 12 : 0);
  if (hour24 < 8 || hour24 > 20 || (hour24 === 20 && min > 0)) {
    return res.send({ message: 'We are available between 8:00 AM and 8:00 PM. Please select another time!', red: 1 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < todayISO()) {
    return res.send({ message: 'Please book a slot from today onwards!', red: 1 });
  }

  const time = `${hour}:${String(min).padStart(2, '0')} ${ampm === 1 ? 'PM' : 'AM'}`;
  await Slot.create({ userId: req.user._id, email: req.user.email, date, time, name });
  const messageId = await sendBookingMail(req.user.email, date, time);

  res.send({
    messageId,
    message: messageId
      ? 'We received your request. You will receive a mail shortly!'
      : `Your slot on ${date} at ${time} is booked!`,
    red: 0,
  });
};

// Get Wishlisted Startups
exports.getWishlist = async (req, res) => {
  const items = await Wishlist.find({ userId: req.user._id }).sort({ _id: 1 }).lean();
  res.send(groupByCategory(items));
};

// Post Wishlisted Startup
exports.postWishlist = async (req, res) => {
  const { companyId } = req.body;
  const { _id: userId, email } = req.user;
  if (!mongoose.isValidObjectId(companyId)) return res.status(400).send({ message: 'Invalid startup id' });

  const present = await Wishlist.exists({ userId, companyId });
  if (present) return res.send({ message: 'Already Wishlisted' });

  const company = await Company.findById(companyId).lean();
  if (!company) return res.status(404).send({ message: 'Startup not found' });

  const { imageSrc, title, content1, content2, price, rating, reviews, category } = company;
  await Wishlist.create({ userId, email, companyId, imageSrc, title, content1, content2, price, rating, reviews, category });
  res.send({ message: 'Successfully Wishlisted the Startup!' });
};

// Delete a Wishlisted Startup
exports.deleteWishlist = async (req, res) => {
  const { companyId } = req.body;
  const result = await Wishlist.findOneAndDelete({ userId: req.user._id, companyId });
  if (!result) return res.status(404).send({ message: 'Unable to find the startup in your Wishlist' });
  res.send({ message: 'Successfully deleted the Startup!' });
};
