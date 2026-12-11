// Usage: TEST_MONGODB_URI=<test database> npm test
if (!process.env.TEST_MONGODB_URI) {
  throw new Error('Set TEST_MONGODB_URI to a disposable MongoDB database before running the tests');
}
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI;
process.env.TOKEN_SECRET = process.env.TOKEN_SECRET || 'test-token-secret';
process.env.ADMIN_KEY = process.env.ADMIN_KEY || 'test-admin-key';
process.env.REDIS_HOSTNAME = process.env.TEST_REDIS_HOSTNAME || '';
process.env.COURIER_API_KEY = '';

const chai = require('chai');
const chaiHttp = require('chai-http');
const mongoose = require('mongoose');
const app = require('../index');
const connectDB = require('../config/db');
const Company = require('../models/company');
const User = require('../models/user');
const Wishlist = require('../models/wishlist');
const Slot = require('../models/slot');
const cache = require('../config/redis');

chai.use(chaiHttp);
const { expect } = chai;

const testUser = {
  name: 'Test Buyer',
  email: `test-${Date.now()}@example.com`,
  password: 'test-password-123',
  phoneNumber: '9876543210',
};
let token = '';
let company = null;

describe('Kickstart API', function () {
  this.timeout(20000);

  before(async () => {
    await connectDB();
    company = await Company.create({
      imageSrc: 'https://images.unsplash.com/photo-1559526324-593bc073d938',
      title: `Test Startup ${Date.now()}`,
      content1: 'Seed Round',
      content2: 'Revenue: $1.2M',
      price: '$6M',
      rating: '4.5',
      reviews: '12',
      category: 'Fintech',
    });
    await cache.del('company');
  });

  after(async () => {
    const user = await User.findOne({ email: testUser.email });
    if (user) {
      await Wishlist.deleteMany({ userId: String(user._id) });
      await Slot.deleteMany({ userId: String(user._id) });
      await user.deleteOne();
    }
    await Company.deleteOne({ _id: company._id });
    await cache.del('company');
    await cache.disconnect();
    await mongoose.disconnect();
  });

  describe('Health', () => {
    it('reports uptime and database status', async () => {
      const res = await chai.request(app).get('/healthcheck');
      expect(res.body).to.include.keys('uptime', 'mongo', 'redis');
      expect(res.body.mongo).to.equal('ok');
    });

    it('returns 404 JSON for unknown routes', async () => {
      const res = await chai.request(app).get('/does-not-exist');
      expect(res).to.have.status(404);
    });
  });

  describe('Auth', () => {
    it('signs up a new user', async () => {
      const res = await chai.request(app).post('/user/signup').send(testUser);
      expect(res).to.have.status(201);
      expect(res.body.token).to.be.a('string');
    });

    it('rejects a duplicate signup', async () => {
      const res = await chai.request(app).post('/user/signup').send(testUser);
      expect(res).to.have.status(409);
    });

    it('rejects a wrong password', async () => {
      const res = await chai.request(app).post('/user/login').send({ email: testUser.email, password: 'wrong-password' });
      expect(res).to.have.status(401);
    });

    it('logs in with valid credentials', async () => {
      const res = await chai.request(app).post('/user/login').send({ email: testUser.email, password: testUser.password });
      expect(res).to.have.status(201);
      token = res.body.token;
    });
  });

  describe('Catalogue', () => {
    it('lists startups grouped by category', async () => {
      const res = await chai.request(app).get('/admin/company');
      expect(res).to.have.status(200);
      expect(res.body).to.include.keys('Fintech', 'AI', 'Food', 'EdTech');
      expect(res.body.Fintech.map((c) => c.title)).to.include(company.title);
      expect(res).to.have.header('cache-control', /s-maxage/);
    });

    it('returns startup details without the revenue prefix', async () => {
      const res = await chai.request(app).get('/admin/companyInfo').query({ companyId: String(company._id) });
      expect(res).to.have.status(200);
      expect(res.body.content2).to.equal('$1.2M');
    });

    it('returns 404 for an invalid startup id instead of hanging', async () => {
      const res = await chai.request(app).get('/admin/companyInfo').query({ companyId: 'not-an-id' });
      expect(res).to.have.status(404);
    });

    it('paginates blogs', async () => {
      const res = await chai.request(app).get('/admin/blog').query({ pageNum: 1, pageSize: 6 });
      expect(res).to.have.status(200);
      expect(res.body).to.have.keys('data', 'Pagination');
    });

    it('lists trending acquisitions', async () => {
      const res = await chai.request(app).get('/admin/trending');
      expect(res).to.have.status(200);
      expect(res.body).to.be.an('array');
    });
  });

  describe('Admin protection', () => {
    it('blocks deleting a startup without the admin key', async () => {
      const res = await chai.request(app).post('/admin/company/delete').send({ companyId: String(company._id) });
      expect(res).to.have.status(401);
    });

    it('hides contact requests without the admin key', async () => {
      const res = await chai.request(app).get('/admin/contact');
      expect(res).to.have.status(401);
    });

    it('hides bookings without the admin key', async () => {
      const res = await chai.request(app).get('/admin/book');
      expect(res).to.have.status(401);
    });

    it('allows admin reads with the admin key', async function () {
      if (!process.env.ADMIN_KEY) this.skip();
      const res = await chai.request(app).get('/admin/contact').set('x-admin-key', process.env.ADMIN_KEY);
      expect(res).to.have.status(200);
    });
  });

  describe('Wishlist', () => {
    it('requires a valid token', async () => {
      const res = await chai.request(app).get('/admin/wishlist');
      expect(res).to.have.status(401);
    });

    it('rejects a forged token', async () => {
      const forged = `${token.split('.').slice(0, 2).join('.')}.invalid-signature`;
      const res = await chai.request(app).get('/admin/wishlist').set('Authorization', `Bearer ${forged}`);
      expect(res).to.have.status(401);
    });

    it('adds a startup to the wishlist', async () => {
      const res = await chai.request(app).post('/admin/wishlist').send({ token, companyId: String(company._id) });
      expect(res).to.have.status(200);
      expect(res.body.message).to.equal('Successfully Wishlisted the Startup!');
    });

    it('does not add the same startup twice', async () => {
      const res = await chai.request(app).post('/admin/wishlist').send({ token, companyId: String(company._id) });
      expect(res.body.message).to.equal('Already Wishlisted');
    });

    it('returns the wishlist grouped by category', async () => {
      const res = await chai.request(app).get('/admin/wishlist').set('Authorization', `Bearer ${token}`);
      expect(res).to.have.status(200);
      expect(res.body.Fintech).to.have.lengthOf(1);
    });

    it('removes a startup from the wishlist', async () => {
      const res = await chai.request(app).post('/admin/wishlist/delete').send({ token, companyId: String(company._id) });
      expect(res).to.have.status(200);
    });
  });

  describe('Bookings', () => {
    it('rejects a slot outside working hours', async () => {
      const date = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
      const res = await chai.request(app).post('/admin/book').send({ token, name: 'Test', date, hour: 7, min: 0, ampm: 0 });
      expect(res.body.red).to.equal(1);
    });

    it('books a valid slot even when email delivery is unavailable', async () => {
      const date = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
      const res = await chai.request(app).post('/admin/book').send({ token, name: 'Test', date, hour: 10, min: 30, ampm: 0 });
      expect(res).to.have.status(200);
      expect(res.body.red).to.equal(0);
    });
  });
});
