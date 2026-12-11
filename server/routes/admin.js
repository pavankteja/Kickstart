const express = require('express');
const upload = require('../middleware/upload');
const { requireAdmin, requireUser } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errors');
const adminController = require('../controller/admin');

const router = express.Router();

const cdnCache = (req, res, next) => {
  res.set('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400');
  next();
};

// Trending acquisitions
router.get('/trending', cdnCache, asyncHandler(adminController.getTrending));
router.post('/trending', requireAdmin, asyncHandler(adminController.postTrending));

// Startups
router.get('/company', cdnCache, asyncHandler(adminController.getCompany));
router.post('/company', requireAdmin, upload, asyncHandler(adminController.postCompany));
router.post('/company/delete', requireAdmin, asyncHandler(adminController.deleteCompany));
router.get('/companyInfo', cdnCache, asyncHandler(adminController.getCompanyInfo));

// Contact requests
router.get('/contact', requireAdmin, asyncHandler(adminController.getContact));
router.post('/contact', asyncHandler(adminController.postContact));

// Pricing testimonials
router.get('/pricingTestinomial', cdnCache, asyncHandler(adminController.getPricingTestinomial));
router.post('/pricingTestinomial', requireAdmin, asyncHandler(adminController.postPricingTestinomial));

// Blog
router.get('/blog', cdnCache, asyncHandler(adminController.getBlog));
router.post('/blog', requireAdmin, upload, asyncHandler(adminController.postBlog));

// Slot bookings
router.get('/book', requireAdmin, asyncHandler(adminController.getBook));
router.post('/book', requireUser, asyncHandler(adminController.postBook));

// Wishlist
router.get('/wishlist', requireUser, asyncHandler(adminController.getWishlist));
router.post('/wishlist', requireUser, asyncHandler(adminController.postWishlist));
router.post('/wishlist/delete', requireUser, asyncHandler(adminController.deleteWishlist));

module.exports = router;
