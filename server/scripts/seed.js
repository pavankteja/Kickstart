/*
 * Seeds startups, trending, blogs, testimonials and the guest account.
 *
 *   npm run seed -- --dry-run      validate data, print counts and cache sizes, write nothing
 *   npm run seed -- --check-links  also check every image and blog URL responds
 *   npm run seed -- --yes          replace the catalogue in MONGODB_URI and clear the Redis cache
 *   npm run seed -- --guest        only reset the guest account and its wishlist
 */
require('dotenv').config({ quiet: true });

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Company = require('../models/company');
const Trending = require('../models/trending');
const Blog = require('../models/blog');
const PricingTestinomial = require('../models/pricingTestinomials');
const User = require('../models/user');
const Wishlist = require('../models/wishlist');
const cache = require('../config/redis');
const startups = require('./data/startups');
const { trending, blogs, testimonials, demoUser } = require('./data/content');

const args = new Set(process.argv.slice(2));
const DAY_MS = 86_400_000;
const CACHE_KEYS = ['company', 'trending', 'blog', 'pricingTestinomial'];

const unsplash = (id, width) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=70`;

function money(usd) {
  if (usd >= 1e9) return `$${+(usd / 1e9).toFixed(2)}B`;
  if (usd >= 1e6) return `$${+(usd / 1e6).toFixed(1)}M`;
  return `$${Math.round(usd / 1e3)}K`;
}

function buildCompanies() {
  return Object.entries(startups).flatMap(([category, rows]) =>
    rows.map(([title, stage, revenue, askingPrice, rating, reviews, image]) => ({
      title,
      category,
      imageSrc: unsplash(image, 640),
      content1: stage,
      content2: `Revenue: ${money(revenue)}`,
      price: money(askingPrice),
      rating: rating.toFixed(1),
      reviews: String(reviews),
    }))
  );
}

function buildTrending(now) {
  return trending.map(({ image, soldDaysAgo, ...rest }) => ({
    ...rest,
    image: unsplash(image, 768),
    trendingText: 'Trending',
    soldAt: new Date(now - soldDaysAgo * DAY_MS),
    soldTime: soldDaysAgo === 1 ? '1 day ago' : `${soldDaysAgo} days ago`,
  }));
}

function buildBlogs() {
  return blogs.map(({ image, ...rest }) => ({ ...rest, postImageSrc: unsplash(image, 768) }));
}

function validate(catalogue) {
  const titles = catalogue.companies.map((c) => c.title.toLowerCase());
  const duplicates = titles.filter((t, i) => titles.indexOf(t) !== i);
  if (duplicates.length) throw new Error(`Duplicate startup names: ${duplicates.join(', ')}`);

  const missing = demoUser.wishlist.filter((title) => !titles.includes(title.toLowerCase()));
  if (missing.length) throw new Error(`Guest wishlist names not in the catalogue: ${missing.join(', ')}`);

  const images = [
    ...catalogue.companies.map((c) => c.imageSrc),
    ...catalogue.trending.map((t) => t.image),
    ...catalogue.blogs.map((b) => b.postImageSrc),
  ];
  const repeated = images.filter((src, i) => images.indexOf(src) !== i);
  if (repeated.length) throw new Error(`Images used more than once: ${repeated.join(', ')}`);
}

async function request(url, method) {
  return fetch(url, {
    method,
    redirect: 'follow',
    headers: { 'User-Agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(15000),
  });
}

async function checkLinks(urls) {
  const results = await Promise.all(
    urls.map(async (url) => {
      try {
        let res = await request(url, 'HEAD');
        if (!res.ok) res = await request(url, 'GET');
        return res.ok ? null : `${res.status} ${url}`;
      } catch (err) {
        return `${err.message} ${url}`;
      }
    })
  );
  return results.filter(Boolean);
}

function printSummary(catalogue) {
  const kb = (value) => `${(Buffer.byteLength(JSON.stringify(value)) / 1024).toFixed(1)} KB`;
  console.log('Startups per category:');
  for (const [category, rows] of Object.entries(startups)) console.log(`  ${category.padEnd(8)} ${rows.length}`);
  console.log(`Trending acquisitions: ${catalogue.trending.length}`);
  console.log(`Blogs: ${catalogue.blogs.length}`);
  console.log(`Testimonials: ${catalogue.testimonials.length}`);
  console.log(
    `Approximate Redis cache size: company ${kb(catalogue.companies)}, trending ${kb(catalogue.trending)}, ` +
      `blog ${kb(catalogue.blogs)}, testimonials ${kb(catalogue.testimonials)}`
  );
}

async function seedGuest() {
  const password = await bcrypt.hash(demoUser.password, 10);
  const user = await User.findOneAndUpdate(
    { email: demoUser.email },
    { name: demoUser.name, email: demoUser.email, password },
    { upsert: true, returnDocument: 'after' }
  );
  const userId = String(user._id);
  const companies = await Company.find({ title: { $in: demoUser.wishlist } }).lean();
  await Wishlist.deleteMany({ userId });
  await Wishlist.insertMany(
    companies.map(({ _id, imageSrc, title, content1, content2, price, rating, reviews, category }) => ({
      userId, email: demoUser.email, companyId: String(_id), imageSrc, title, content1, content2, price, rating, reviews, category,
    }))
  );
  console.log(`Guest account ready with ${companies.length} wishlisted startups`);
}

async function main() {
  const catalogue = {
    companies: buildCompanies(),
    trending: buildTrending(Date.now()),
    blogs: buildBlogs(),
    testimonials,
  };
  validate(catalogue);
  printSummary(catalogue);

  if (args.has('--check-links')) {
    const urls = [
      ...catalogue.companies.map((c) => c.imageSrc),
      ...catalogue.trending.map((t) => t.image),
      ...catalogue.blogs.flatMap((b) => [b.postImageSrc, b.url]),
      ...catalogue.testimonials.map((t) => t.imageSrc),
    ];
    const failures = await checkLinks(urls);
    console.log(failures.length ? `Broken links:\n  ${failures.join('\n  ')}` : `All ${urls.length} links respond`);
    if (failures.length) process.exitCode = 1;
  }

  if (args.has('--guest')) {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
    await mongoose.connect(process.env.MONGODB_URI);
    await seedGuest();
    return;
  }
  if (args.has('--dry-run') || !args.has('--yes')) {
    if (!args.has('--dry-run')) console.log('Nothing written. Run with --yes to replace the catalogue.');
    return;
  }
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');

  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([Company.deleteMany({}), Trending.deleteMany({}), Blog.deleteMany({}), PricingTestinomial.deleteMany({})]);
  await Company.insertMany(catalogue.companies);
  await Trending.insertMany(catalogue.trending);
  await Blog.insertMany(catalogue.blogs);
  await PricingTestinomial.insertMany(catalogue.testimonials);
  await Promise.all([Company.syncIndexes(), Trending.syncIndexes()]);
  console.log('Catalogue replaced in MongoDB');
  await seedGuest();

  const cleared = await cache.del(...CACHE_KEYS);
  console.log(cleared ? 'Redis cache cleared' : 'Redis cache NOT cleared: Redis is unreachable, run the seed again later');
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cache.disconnect();
    await mongoose.disconnect();
  });
