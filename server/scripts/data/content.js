// Recent acquisitions (fictional)
const trending = [
  { name: 'Orbitly', price: '$120M', type: 'AI', soldDaysAgo: 3, location: 'San Francisco', image: 'photo-1497366811353-6870744d04b2' },
  { name: 'Paysphere', price: '$85M', type: 'Fintech', soldDaysAgo: 6, location: 'Bengaluru', image: 'photo-1497366754035-f200968a6e72' },
  { name: 'Brightlearn', price: '$42M', type: 'EdTech', soldDaysAgo: 9, location: 'London', image: 'photo-1524758631624-e2822e304c36' },
  { name: 'Harvest Table', price: '$18M', type: 'Food', soldDaysAgo: 12, location: 'Singapore', image: 'photo-1531972111231-7482a960e109' },
  { name: 'Quantro', price: '$210M', type: 'AI', soldDaysAgo: 17, location: 'Toronto', image: 'photo-1556761175-4b46a572b786' },
  { name: 'Coinpath', price: '$64M', type: 'Fintech', soldDaysAgo: 21, location: 'Berlin', image: 'photo-1559136555-9303baea8ebd' },
  { name: 'Tutorly', price: '$27M', type: 'EdTech', soldDaysAgo: 26, location: 'Hyderabad', image: 'photo-1606857521015-7f9fcf423740' },
  { name: 'Brewline', price: '$12M', type: 'Food', soldDaysAgo: 34, location: 'Melbourne', image: 'photo-1572025442646-866d16c84a54' },
];

// Blog reading list
const blogs = [
  { title: 'How to Get Startup Ideas', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/startupideas.html', image: 'photo-1535957998253-26ae1ef29506' },
  { title: 'Startup Playbook', authorName: 'Sam Altman', url: 'https://playbook.samaltman.com/', image: 'photo-1504384308090-c894fdcc538d' },
  { title: "YC's Essential Startup Advice", authorName: 'Y Combinator', url: 'https://www.ycombinator.com/library/4D-yc-s-essential-startup-advice', image: 'photo-1487017159836-4e23ece2e4cf' },
  { title: "Do Things That Don't Scale", authorName: 'Paul Graham', url: 'https://www.paulgraham.com/ds.html', image: 'photo-1568992687947-868a62a9f521' },
  { title: '12 Things About Product-Market Fit', authorName: 'Andreessen Horowitz', url: 'https://a16z.com/12-things-about-product-market-fit/', image: 'photo-1553877522-43269d4ea984' },
  { title: 'The Only Thing That Matters', authorName: 'Marc Andreessen', url: 'https://pmarchive.com/guide_to_startups_part4.html', image: 'photo-1497032628192-86f99bcd76bc' },
  { title: 'Startup = Growth', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/growth.html', image: 'photo-1525896544042-354764aa27e6' },
  { title: 'A Guide to Seed Fundraising', authorName: 'Y Combinator', url: 'https://www.ycombinator.com/library/4A-a-guide-to-seed-fundraising', image: 'photo-1623177623442-979c1e42c255' },
  { title: 'How to Be Successful', authorName: 'Sam Altman', url: 'https://blog.samaltman.com/how-to-be-successful', image: 'photo-1571624436279-b272aff752b5' },
  { title: 'Default Alive or Default Dead?', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/aord.html', image: 'photo-1541746972996-4e0b0f43e02a' },
  { title: 'The Real Product-Market Fit', authorName: 'Y Combinator', url: 'https://www.ycombinator.com/library/5z-the-real-product-market-fit', image: 'photo-1594235048794-fae8583a5af5' },
  { title: 'How to Get Rich (without getting lucky)', authorName: 'Naval Ravikant', url: 'https://nav.al/rich', image: 'photo-1622151834677-70f982c9adef' },
  { title: 'Relentlessly Resourceful', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/relres.html', image: 'photo-1454165804606-c3d57bc86b40' },
  { title: 'The Business of SaaS', authorName: 'Stripe Atlas', url: 'https://stripe.com/atlas/guides/business-of-saas', image: 'photo-1488190211105-8b0e65b80b4e' },
  { title: 'Before the Startup', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/before.html', image: 'photo-1517486808906-6ca8b3f04846' },
  { title: 'Startup Pricing 101', authorName: 'Y Combinator', url: 'https://www.ycombinator.com/library/6h-how-to-get-and-evaluate-startup-ideas', image: 'photo-1522071820081-009f0129c71c' },
  { title: 'Why Not to Do a Startup', authorName: 'Marc Andreessen', url: 'https://pmarchive.com/guide_to_startups_part1.html', image: 'photo-1544717305-2782549b5136' },
  { title: 'Frighteningly Ambitious Startup Ideas', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/ambitious.html', image: 'photo-1571260899304-425eee4c7efc' },
  { title: 'The Days Are Long but the Decades Are Short', authorName: 'Sam Altman', url: 'https://blog.samaltman.com/the-days-are-long-but-the-decades-are-short', image: 'photo-1581726707445-75cbe4efc586' },
  { title: 'How to Work Hard', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/hwh.html', image: 'photo-1604134967494-8a9ed3adea0d' },
  { title: 'Order of Operations for Starting a Startup', authorName: 'Y Combinator', url: 'https://www.ycombinator.com/library/61-how-to-plan-an-mvp', image: 'photo-1542372147193-a7aca54189cd' },
  { title: 'How to Do Great Work', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/greatwork.html', image: 'photo-1541167760496-1628856ab772' },
  { title: 'Founder Mode', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/foundermode.html', image: 'photo-1453614512568-c4024d13c247' },
  { title: 'A Fundraising Survival Guide', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/fr.html', image: 'photo-1600093463592-8e36ae95ef56' },
  { title: 'Superlinear Returns', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/superlinear.html', image: 'photo-1512568400610-62da28bc8a13' },
  { title: 'The Hardest Lessons for Startups to Learn', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/startuplessons.html', image: 'photo-1567880905822-56f8e06fe630' },
  { title: 'How Not to Die', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/die.html', image: 'photo-1451187580459-43490279c0fa' },
  { title: 'Mean People Fail', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/mean.html', image: 'photo-1558494949-ef010cbdcc31' },
  { title: 'Schlep Blindness', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/schlep.html', image: 'photo-1622782914767-404fb9ab3f57' },
  { title: 'How to Convince Investors', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/convince.html', image: 'photo-1423784346385-c1d4dac9893a' },
  { title: 'The 18 Mistakes That Kill Startups', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/startupmistakes.html', image: 'photo-1609921141835-710b7fa6e438' },
  { title: 'Be Good', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/good.html', image: 'photo-1581090464777-f3220bbe1b8b' },
  { title: 'How to Make Wealth', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/wealth.html', image: 'photo-1527430253228-e93688616381' },
  { title: "Maker's Schedule, Manager's Schedule", authorName: 'Paul Graham', url: 'https://www.paulgraham.com/makersschedule.html', image: 'photo-1593376853899-fbb47a057fa0' },
  { title: 'Startups in 13 Sentences', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/13sentences.html', image: 'photo-1625314887424-9f190599bd56' },
  { title: 'How to Fund a Startup', authorName: 'Paul Graham', url: 'https://www.paulgraham.com/startupfunding.html', image: 'photo-1584169417032-d34e8d805e8b' },
];

// Pricing page testimonials (fictional)
const testimonials = [
  {
    customerName: 'Ananya Rao',
    quote: 'We listed our SaaS on Kickstart and closed with a strategic buyer in five weeks. The due diligence checklist alone saved us months.',
    imageSrc: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=facearea&facepad=3&w=256&h=256&q=70',
  },
  {
    customerName: 'Daniel Cruz',
    quote: 'As a first-time buyer I could compare revenue, growth and asking price side by side. Kickstart made the shortlist easy.',
    imageSrc: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=3&w=256&h=256&q=70',
  },
  {
    customerName: 'Meera Iyer',
    quote: 'Serious buyers, clear numbers and a team that answered within the hour. We would sell through Kickstart again.',
    imageSrc: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=facearea&facepad=3&w=256&h=256&q=70',
  },
];

// Guest account used by "Explore as a Guest" on the login page
const demoUser = {
  name: 'Guest User',
  email: 'guestuser@gmail.com',
  password: 'guestuser',
  wishlist: ['Vaultwise', 'Taxpilot', 'Cortexa', 'Visionforge', 'Saffron Street', 'Skillforge'],
};

module.exports = { trending, blogs, testimonials, demoUser };
