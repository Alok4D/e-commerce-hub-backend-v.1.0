/* eslint-disable no-console */
import mongoose from 'mongoose';
import config from '../config';
import { Blog } from '../modules/Blog/blog.model';
import { Brand } from '../modules/Brand/brand.model';
import { Category } from '../modules/Category/category.model';
import { Coupon } from '../modules/Coupon/coupon.model';
import { Product } from '../modules/Product/product.model';
import { Review } from '../modules/Review/review.model';
import { StorefrontBanner } from '../modules/Storefront/storefrontBanner.model';

const SEED_CATEGORIES = [
  {
    name: 'Accessories',
    slug: 'accessories',
    image: '/images/shop/cat-accessories.jpg',
    icon: '/images/mega-menu/icons/09.png',
    subcategories: [
      'Electronics',
      'Car Electronics',
      'Office Electronics',
      'Garden Tools',
      'Watch',
      'Computer Accessories',
      'Hard Drives & Memory Cards',
    ],
    featured: true,
    showInHeader: true,
    sortOrder: 1,
  },
  {
    name: 'Computer & Laptop',
    slug: 'computer-laptop',
    image: '/images/digic-categories/cate-3.jpg',
    icon: '/images/mega-menu/icons/01.png',
    subcategories: [
      'Laptops & Mac',
      'Desktops & Monitors',
      'Networking & Internet Devices',
      'Hard Drives & Memory Cards',
      'Printers & Ink',
      'Monitors & Displays',
      'Graphic Card',
      'PC Gaming',
      'Software',
    ],
    featured: true,
    showInHeader: true,
    sortOrder: 2,
  },
  {
    name: 'Audio & Video',
    slug: 'audio-video',
    image: '/images/digic-categories/cate-2.jpg',
    icon: '/images/mega-menu/icons/05.png',
    subcategories: [
      'Headphones & Speakers',
      'Home Entertainment Systems',
      'MP3 & Media Players',
      'Displayport Cable',
      'Displayport to Vga',
      'iPod Touch',
      'Speaker Box',
    ],
    featured: true,
    showInHeader: true,
    sortOrder: 3,
  },
  {
    name: 'Digital Cameras',
    slug: 'cameras',
    image: '/images/digic-categories/cate-7.jpg',
    icon: '/images/mega-menu/icons/08.png',
    subcategories: [
      'Video Cameras',
      'Film Photography',
      'Lighting & Studio',
      'Simulated Cameras',
      'Video Surveillance',
    ],
    featured: true,
    showInHeader: true,
    sortOrder: 4,
  },
  {
    name: 'Game & Video',
    slug: 'game-video',
    image: '/images/digic-deals/p2-front.jpg',
    icon: '/images/mega-menu/icons/07.png',
    subcategories: [
      'Games & Toys',
      'Nintendo Switch',
      'PlayStation 5',
      'PlayStation Vita',
      'Xbox 360',
      'Gaming Headsets',
    ],
    featured: true,
    showInHeader: true,
    sortOrder: 5,
  },
  {
    name: 'Headphone',
    slug: 'headphones',
    image: '/images/digic-categories/cate-5.jpg',
    icon: '/images/mega-menu/icons/09.png',
    subcategories: [
      'On-Ear Headphones',
      'Sports & Exercise',
      'Volume Control',
      'Water-Resistant',
    ],
    featured: true,
    showInHeader: true,
    sortOrder: 6,
  },
  {
    name: 'Mobile & Tablet',
    slug: 'mobile-tablet',
    image: '/images/digic-categories/cate-1.jpg',
    icon: '/images/mega-menu/icons/02.png',
    subcategories: [
      'Smartphones & 5G Phones',
      'Tablets',
      'Tablet Accessories',
      'Cases & Covers',
    ],
    featured: true,
    showInHeader: true,
    sortOrder: 7,
  },
  {
    name: 'Speakers',
    slug: 'speakers',
    image: '/images/digic-categories/cate-6.jpg',
    icon: '/images/mega-menu/icons/05.png',
    subcategories: [
      'Home Theater Systems',
      'Receivers & Amplifiers',
      'Portable Speakers',
      'Bluetooth Speakers',
    ],
    featured: true,
    showInHeader: true,
    sortOrder: 8,
  },
  {
    name: 'Television',
    slug: 'televisions',
    image: '/images/digic-categories/cate-4.jpg',
    icon: '/images/mega-menu/icons/05.png',
    subcategories: ['4K Ultra HD TVs', 'OLED TV', 'Smart TV'],
    featured: true,
    showInHeader: true,
    sortOrder: 9,
  },
];

const SEED_BRANDS = [
  {
    name: 'Dell',
    slug: 'dell',
    logo: '/images/digic-brands/brand-dell.png',
    website: 'https://dell.com',
    isActive: true,
  },
  {
    name: 'Iphone',
    slug: 'iphone',
    logo: '/images/digic-brands/brand-iphone.png',
    website: 'https://apple.com',
    isActive: true,
  },
  {
    name: 'Nokia',
    slug: 'nokia',
    logo: '/images/digic-brands/brand-nokia.png',
    website: 'https://nokia.com',
    isActive: true,
  },
  {
    name: 'Realme',
    slug: 'realme',
    logo: '/images/digic-brands/brand-realme.png',
    website: 'https://realme.com',
    isActive: true,
  },
  {
    name: 'Samsung',
    slug: 'samsung',
    logo: '/images/digic-brands/brand-samsung.png',
    website: 'https://samsung.com',
    isActive: true,
  },
  {
    name: 'Xiaomi',
    slug: 'xiaomi',
    logo: '/images/digic-brands/brand-xiaomi.png',
    website: 'https://mi.com',
    isActive: true,
  },
];

const SEED_BANNERS = [
  {
    key: 'hero-1',
    slot: 'hero',
    title: 'Appliances Presidents’ Day',
    subtitle: 'Create comfort and style with new kitchen and laundry appliance',
    accentWord: 'Sale.',
    accentColor: '#ffe401',
    ctaLabel: 'Learn more',
    ctaHref: '/shop',
    image: '/images/hero/slider10-1.jpg',
    sortOrder: 1,
    isActive: true,
  },
  {
    key: 'hero-2',
    slot: 'hero',
    title: 'Appliances Presidents’ Day',
    subtitle: 'Create comfort and style with new kitchen and laundry appliance',
    accentWord: 'Hot.',
    accentColor: '#ff3c01',
    ctaLabel: 'Learn more',
    ctaHref: '/shop',
    image: '/images/hero/slider10-2.jpg',
    sortOrder: 2,
    isActive: true,
  },
  {
    key: 'hero-3',
    slot: 'hero',
    title: 'Appliances Presidents’ Day',
    subtitle: 'Create comfort and style with new kitchen and laundry appliance',
    accentWord: 'Best.',
    accentColor: '#336adb',
    ctaLabel: 'Learn more',
    ctaHref: '/shop',
    image: '/images/hero/slider10-3.jpg',
    sortOrder: 3,
    isActive: true,
  },
  {
    key: 'dual-ipad-air',
    slot: 'dual',
    title: 'iPad Air',
    subtitle: '$49.91/mo. per month for 12 months',
    ctaLabel: 'Shop Now',
    ctaHref: '/shop',
    image: '/images/digic-banners/ipad-air.jpg',
    sortOrder: 4,
    isActive: true,
  },
  {
    key: 'dual-airpods-max',
    slot: 'dual',
    title: 'AirPods Max',
    subtitle: '$49.91/mo. per month for 12 months',
    ctaLabel: 'Shop Now',
    ctaHref: '/shop',
    image: '/images/digic-banners/airpods-max.jpg',
    sortOrder: 5,
    isActive: true,
  },
  {
    key: 'super-value',
    slot: 'super-value',
    title: 'Save more with coupons and 70% off',
    subtitle: 'SUPER VALUE DEALS',
    ctaLabel: 'Shop now',
    ctaHref: '/shop',
    image: '/images/digic-banners/super-value-deals.jpg',
    sortOrder: 6,
    isActive: true,
  },
];

export const seedStorefront = async () => {
  for (const cat of SEED_CATEGORIES) {
    await Category.updateOne(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true },
    );
  }
  console.log(`Ensured ${SEED_CATEGORIES.length} storefront categories.`);

  for (const brand of SEED_BRANDS) {
    await Brand.updateOne(
      { slug: brand.slug },
      { $setOnInsert: brand },
      { upsert: true },
    );
  }
  console.log(`Ensured ${SEED_BRANDS.length} official brands.`);

  for (const banner of SEED_BANNERS) {
    await StorefrontBanner.updateOne(
      { key: banner.key },
      { $setOnInsert: banner },
      { upsert: true },
    );
  }
  console.log(`Ensured ${SEED_BANNERS.length} landing banners.`);

  const cats = await Category.find({ isDeleted: false });
  const brands = await Brand.find({ isDeleted: false });
  const catBySlug = (slug: string) =>
    cats.find((c) => c.slug === slug)?._id || cats[0]._id;
  const brandBySlug = (slug: string) =>
    brands.find((b) => b.slug === slug)?._id || brands[0]._id;

  const dealEndsAt = new Date(Date.now() + 3 * 24 * 3600 * 1000);

  const seedProducts = [
      {
        sku: 'D2300-1',
        title: 'Bag Supply Charger 5v 2a',
        slug: 'bag-supply-charger-5v-2a',
        category: catBySlug('accessories'),
        subcategory: 'Office Electronics',
        brand: brandBySlug('xiaomi'),
        sellerName: 'Xiaomi Official',
        verifiedSeller: true,
        regularPrice: 100,
        salePrice: 90,
        effectivePrice: 90,
        discountBadge: '-10%',
        stock: 42,
        outOfStock: false,
        moq: 1,
        warranty: '2 Years Official',
        frontImage: '/images/digic-deals/p1-front.jpg',
        backImage: '/images/digic-deals/p1-back.jpg',
        images: [
          '/images/digic-deals/p1-front.jpg',
          '/images/digic-deals/p1-back.jpg',
        ],
        description:
          'Rugged travel backpack with integrated 5V 2A USB fast-charging output, padded laptop compartment, and water-resistant fabric.',
        specs: [
          'Fast 5V 2A Quick Charging Output',
          'Water-resistant Carry Backpack Combo',
          'Multi-pocket Laptop Compartment',
        ],
        tags: ['Hot', 'Official', 'Charger'],
        colors: ['Red', 'Black'],
        storageOptions: [],
        homeSections: ['deals', 'top-rating', 'best-selling'],
        dealEndsAt,
        rating: 5,
        reviewsCount: 1,
        popularity: 99,
        status: 'published',
        isHot: false,
      },
      {
        sku: 'D2300-2',
        title: 'Noise Cancelling Headphones',
        slug: 'noise-cancelling-headphones',
        category: catBySlug('game-video'),
        subcategory: 'Gaming Headsets',
        brand: brandBySlug('samsung'),
        sellerName: 'Samsung Flagship',
        verifiedSeller: true,
        regularPrice: 400,
        salePrice: 350,
        effectivePrice: 350,
        discountBadge: '-13%',
        stock: 18,
        outOfStock: false,
        moq: 5,
        warranty: '1 Year Official',
        frontImage: '/images/digic-deals/p2-front.jpg',
        backImage: '/images/digic-deals/p2-back.jpg',
        images: [
          '/images/digic-deals/p2-front.jpg',
          '/images/digic-deals/p2-back.jpg',
        ],
        description:
          'Studio-grade active noise cancelling wireless headphones engineered for crisp vocals, deep bass, and 40 hours continuous playback.',
        specs: [
          'Active Noise Cancellation (ANC)',
          '40 Hours Wireless Battery Life',
          'Bluetooth 5.3 + 3.5mm Aux Support',
        ],
        tags: ['Hot', 'Verified', 'Headphones'],
        colors: ['Black', 'Orange'],
        storageOptions: [],
        homeSections: ['deals', 'top-rating', 'tv-theater', 'hot-accessories'],
        dealEndsAt,
        rating: 5,
        reviewsCount: 2,
        popularity: 96,
        status: 'published',
        isHot: true,
      },
      {
        sku: 'D2300-3',
        title: 'Galaxy Smart Edge',
        slug: 'galaxy-smart-edge',
        category: catBySlug('mobile-tablet'),
        subcategory: 'Smartphones & 5G Phones',
        brand: brandBySlug('samsung'),
        sellerName: 'Samsung Flagship',
        verifiedSeller: true,
        regularPrice: 200,
        effectivePrice: 200,
        stock: 25,
        outOfStock: false,
        moq: 1,
        warranty: '2 Years Official',
        frontImage: '/images/digic-deals/p3-front.jpg',
        backImage: '/images/digic-deals/p3-back.jpg',
        images: [
          '/images/digic-deals/p3-front.jpg',
          '/images/digic-deals/p3-back.jpg',
        ],
        description:
          'Curved AMOLED edge smartphone with dual SIM 5G connectivity and all-day 5000mAh fast-charge battery.',
        specs: [
          '6.5-inch AMOLED Curved Edge Display',
          '5G Dual SIM Unlocked',
          '5000mAh All-Day Battery',
        ],
        tags: ['Hot', 'Verified', 'Samsung'],
        colors: ['Pink', 'Black', 'Green'],
        storageOptions: ['128GB', '256GB'],
        homeSections: ['deals', 'mobiles', 'tv-theater', 'best-selling'],
        dealEndsAt,
        rating: 5,
        reviewsCount: 1,
        popularity: 94,
        status: 'published',
        isHot: true,
      },
      {
        sku: 'D2300-4',
        title: 'Smartphone X seri 02',
        slug: 'smartphone-x-seri-02',
        category: catBySlug('mobile-tablet'),
        subcategory: 'Smartphones & 5G Phones',
        brand: brandBySlug('iphone'),
        sellerName: 'Apple Authorized',
        verifiedSeller: true,
        regularPrice: 200,
        salePrice: 80,
        effectivePrice: 80,
        priceRangeText: '$80.00 – $200.00',
        discountBadge: '-60%',
        stock: 30,
        outOfStock: false,
        moq: 10,
        warranty: '1 Year Official',
        frontImage: '/images/digic-deals/p4-front.jpg',
        backImage: '/images/digic-deals/p4-back.jpg',
        images: [
          '/images/digic-deals/p4-front.jpg',
          '/images/digic-deals/p4-back.jpg',
        ],
        description:
          'Sleek edge-to-edge mobile device available in multiple storage options, ideal for retail and B2B bulk procurement.',
        specs: [
          '5.8-inch Super Retina Display',
          'Dual 12MP Wide Cameras',
          'Water & Dust Resistant IP68',
        ],
        tags: ['Hot', 'Wholesale', 'Mobile'],
        colors: ['Black', 'Red'],
        storageOptions: ['64GB', '128GB'],
        homeSections: ['deals', 'mobiles', 'tv-theater'],
        dealEndsAt,
        rating: 5,
        reviewsCount: 1,
        popularity: 92,
        status: 'published',
        isHot: true,
      },
      {
        sku: 'D2300-5',
        title: 'Globe Electric House Appliances',
        slug: 'globe-electric-house-appliances',
        category: catBySlug('accessories'),
        subcategory: 'Electronics',
        brand: brandBySlug('xiaomi'),
        sellerName: 'Electro Official Store',
        verifiedSeller: true,
        regularPrice: 130,
        salePrice: 125,
        effectivePrice: 125,
        discountBadge: '-4%',
        stock: 15,
        outOfStock: false,
        moq: 2,
        warranty: '6 Months Seller',
        frontImage: '/images/digic-deals/p5-front.jpg',
        backImage: '/images/digic-deals/p5-back.jpg',
        images: [
          '/images/digic-deals/p5-front.jpg',
          '/images/digic-deals/p5-back.jpg',
        ],
        description:
          'Smart Wi-Fi compatible power & lighting control kit built for modern automated homes and offices.',
        specs: [
          'Voice Control Ready (Alexa / Google)',
          'Surge & Overload Protection',
          'App Scheduling Timer',
        ],
        tags: ['Smart Home', 'Verified'],
        colors: ['Green', 'Orange'],
        storageOptions: [],
        homeSections: ['deals', 'hot-accessories'],
        rating: 4.5,
        reviewsCount: 2,
        popularity: 85,
        status: 'published',
        isHot: false,
      },
      {
        sku: 'D2300-6',
        title: 'Factory Inewby Supply Charger',
        slug: 'factory-inewby-supply-charger',
        category: catBySlug('computer-laptop'),
        subcategory: 'Computer Accessories',
        brand: brandBySlug('dell'),
        sellerName: 'Dell Direct',
        verifiedSeller: true,
        regularPrice: 120,
        salePrice: 100,
        effectivePrice: 100,
        discountBadge: '-17%',
        stock: 0,
        outOfStock: true,
        moq: 1,
        warranty: '1 Year Official',
        frontImage: '/images/digic-deals/p6-front.jpg',
        backImage: '/images/digic-deals/p6-back.jpg',
        images: [
          '/images/digic-deals/p6-front.jpg',
          '/images/digic-deals/p6-back.jpg',
        ],
        description:
          'High-wattage laptop and mobile travel adapter with dual USB-C PD ports.',
        specs: ['65W GaN Fast Charging', 'Universal 100-240V Support'],
        tags: ['Hot', 'Charger'],
        colors: ['Black'],
        storageOptions: [],
        homeSections: ['deals', 'laptops'],
        rating: 4.5,
        reviewsCount: 2,
        popularity: 80,
        status: 'published',
        isHot: true,
      },
      {
        sku: 'D2300-101',
        title: 'Wireless On Ear Headphones',
        slug: 'wireless-on-ear-headphones',
        category: catBySlug('computer-laptop'),
        subcategory: 'Gaming Headsets',
        brand: brandBySlug('realme'),
        sellerName: 'Electro Official Store',
        verifiedSeller: true,
        regularPrice: 400,
        salePrice: 350,
        effectivePrice: 350,
        discountBadge: '-13%',
        stock: 22,
        outOfStock: false,
        moq: 1,
        warranty: '2 Years Official',
        frontImage: '/images/digic-home7/l1-front.jpg',
        backImage: '/images/digic-home7/l1-back.jpg',
        images: [
          '/images/digic-home7/l1-front.jpg',
          '/images/digic-home7/l1-back.jpg',
        ],
        description:
          'Lightweight foldable wireless headphones with memory-foam cushions and low-latency mode.',
        specs: ['30-Hour Playback', 'USB-C Fast Charge', 'Dual-Device Pairing'],
        tags: ['Headphones', 'Laptop'],
        colors: ['Red', 'Black'],
        storageOptions: [],
        homeSections: ['laptops', 'latest', 'best-selling'],
        rating: 4.5,
        reviewsCount: 3,
        popularity: 88,
        status: 'published',
        isHot: false,
      },
      {
        sku: 'D2300-102',
        title: 'Notebook Pro',
        slug: 'notebook-pro',
        category: catBySlug('computer-laptop'),
        subcategory: 'Laptops & Mac',
        brand: brandBySlug('dell'),
        sellerName: 'Dell Direct',
        verifiedSeller: true,
        regularPrice: 300,
        effectivePrice: 300,
        stock: 12,
        outOfStock: false,
        moq: 1,
        warranty: '2 Years Official',
        frontImage: '/images/digic-home7/l2-front.jpg',
        backImage: '/images/digic-home7/l2-back.jpg',
        images: [
          '/images/digic-home7/l2-front.jpg',
          '/images/digic-home7/l2-back.jpg',
        ],
        description:
          'Ultra-slim aluminum business notebook with NVMe SSD storage and backlit keyboard.',
        specs: ['Full HD IPS Display', '512GB NVMe SSD', '16GB DDR4 RAM'],
        tags: ['Laptop', 'Pro'],
        colors: ['Black'],
        storageOptions: ['256GB', '512GB'],
        homeSections: ['laptops', 'latest', 'top-rating'],
        rating: 5,
        reviewsCount: 4,
        popularity: 95,
        status: 'published',
        isHot: true,
      },
      {
        sku: 'D2300-301',
        title: 'Flat 32″ 4K UHD 11',
        slug: 'flat-32-4k-uhd-11',
        category: catBySlug('audio-video'),
        subcategory: 'Home Entertainment Systems',
        brand: brandBySlug('samsung'),
        sellerName: 'Samsung Flagship',
        verifiedSeller: true,
        regularPrice: 300,
        effectivePrice: 300,
        stock: 9,
        outOfStock: false,
        moq: 2,
        warranty: '2 Years Official',
        frontImage: '/images/tab-products/tp-1-front.jpg',
        backImage: '/images/tab-products/tp-1-back.jpg',
        images: [
          '/images/tab-products/tp-1-front.jpg',
          '/images/tab-products/tp-1-back.jpg',
        ],
        description:
          'Crystal 4K UHD smart display with HDR10+ color calibration and built-in streaming apps.',
        specs: ['3840 x 2160 4K Panel', 'Dolby Audio', '3x HDMI + 2x USB'],
        tags: ['TV', '4K', 'UHD'],
        colors: ['Black'],
        storageOptions: [],
        homeSections: ['latest', 'top-rating', 'best-selling', 'tv-theater'],
        rating: 4.8,
        reviewsCount: 5,
        popularity: 90,
        status: 'published',
        isHot: false,
      },
      {
        sku: 'D2300-401',
        title: 'Bluetooth Wireless Speaker',
        slug: 'bluetooth-wireless-speaker',
        category: catBySlug('speakers'),
        subcategory: 'Portable Speakers',
        brand: brandBySlug('nokia'),
        sellerName: 'Electro Official Store',
        verifiedSeller: true,
        regularPrice: 115,
        effectivePrice: 115,
        stock: 34,
        outOfStock: false,
        moq: 5,
        warranty: '1 Year Official',
        frontImage: '/images/tv-home-theater/tv-1-front.jpg',
        backImage: '/images/tv-home-theater/tv-1-back.jpg',
        images: [
          '/images/tv-home-theater/tv-1-front.jpg',
          '/images/tv-home-theater/tv-1-back.jpg',
        ],
        description:
          '360-degree room-filling portable speaker with waterproof chassis and deep passive radiator bass.',
        specs: ['20W Stereo Drivers', 'IPX7 Waterproof', '18-Hour Battery'],
        tags: ['Speaker', 'Audio'],
        colors: ['Black', 'Orange'],
        storageOptions: [],
        homeSections: ['tv-theater', 'best-selling', 'hot-accessories'],
        rating: 4.6,
        reviewsCount: 3,
        popularity: 89,
        status: 'published',
        isHot: false,
      },
    ];

  for (const prod of seedProducts) {
    await Product.updateOne(
      { slug: prod.slug },
      { $setOnInsert: prod },
      { upsert: true },
    );
  }
  console.log(`Ensured ${seedProducts.length} storefront products.`);

  const firstProd = await Product.findOne({ slug: 'bag-supply-charger-5v-2a' });
  const secondProd = await Product.findOne({ slug: 'noise-cancelling-headphones' });
  const existingReviews = await Review.countDocuments();
  if (existingReviews === 0 && firstProd && secondProd) {
    await Review.insertMany([
      {
        product: firstProd._id,
        customerName: 'Alok Roy',
        customerEmail: 'alok@example.com',
        rating: 5,
        comment:
          'Fast charging output works reliably and backpack material feels sturdy.',
        status: 'approved',
        adminReply: 'Thank you for shopping with Electro Official Store!',
      },
      {
        product: secondProd._id,
        customerName: 'Mahmud Hasan',
        customerEmail: 'mahmud@example.com',
        rating: 5,
        comment:
          'ANC blocks office noise effortlessly and B2B bulk delivery was on time.',
        status: 'approved',
      },
    ]);
  }

  const seedCoupons = [
    {
      code: 'DIGIC10',
      discountType: 'percentage',
      discountValue: 10,
      minSpend: 50,
      usageCount: 3,
      usageLimit: 500,
      expiresAt: new Date('2027-12-31'),
      isActive: true,
    },
    {
      code: 'SAVE10',
      discountType: 'percentage',
      discountValue: 10,
      minSpend: 50,
      usageCount: 1,
      usageLimit: 500,
      expiresAt: new Date('2027-12-31'),
      isActive: true,
    },
    {
      code: 'ELECTRO25',
      discountType: 'fixed',
      discountValue: 25,
      minSpend: 200,
      usageCount: 0,
      usageLimit: 200,
      expiresAt: new Date('2027-12-31'),
      isActive: true,
    },
  ];
  for (const coupon of seedCoupons) {
    await Coupon.updateOne(
      { code: coupon.code },
      { $setOnInsert: coupon },
      { upsert: true },
    );
  }
  console.log('Ensured default storefront coupons.');

  const seedBlogs = [
    {
      slug: 'kitchen-inspired-on-japanese',
      title: 'Kitchen Inspired On Japanese',
      date: 'May 30, 2018',
      sidebarDate: 'May 30, 2018',
      archive: 'May 2018',
      author: 'Admin',
      categories: ['Fashion', 'Life Style'],
      tags: ['2021', 'electric', 'camera'],
      image: '/images/blog/post-1.jpg',
      thumb: '/images/blog/thumb-1.jpg',
      inlineImage: '/images/blog/content-inline.jpg',
      excerpt:
        'Minimalist electronics and thoughtfully designed smart kitchen hardware bring calm precision to everyday routines.',
      contentParagraphs: [
        'Modern living spaces blend tactile natural materials with precision consumer electronics.',
        'Clean cabling, quiet motors, and tactile rotary controls define the next wave of home appliances.',
      ],
      quoteText:
        'Good design makes technology effortless and lets everyday comfort take center stage.',
      quoteAuthor: 'Electro Editorial',
    },
    {
      slug: 'post-format-gallery-blogs',
      title: 'Smart Audio Gear For Every Room',
      date: 'April 18, 2018',
      sidebarDate: 'April 18, 2018',
      archive: 'May 2018',
      author: 'Admin',
      categories: ['Backpack', 'Life Style'],
      tags: ['Apple', 'computer'],
      image: '/images/blog/post-2.jpg',
      thumb: '/images/blog/thumb-2.jpg',
      inlineImage: '/images/blog/content-inline.jpg',
      excerpt:
        'Comparing portable wireless speakers, noise-cancelling headphones, and living room soundbars.',
      contentParagraphs: [
        'Choosing audio hardware starts with room acoustics and multi-device Bluetooth convenience.',
      ],
      quoteText: 'Crisp sound transforms how you work and unwind at home.',
      quoteAuthor: 'Audio Lab',
    },
  ];
  for (const post of seedBlogs) {
    await Blog.updateOne(
      { slug: post.slug },
      { $setOnInsert: post },
      { upsert: true },
    );
  }
  console.log('Ensured storefront blog posts.');
};

// Allow standalone CLI execution: `npx ts-node src/app/DB/seedStorefront.ts`
if (require.main === module) {
  (async () => {
    try {
      await mongoose.connect(config.database_url as string);
      await seedStorefront();
      console.log('Storefront seeding completed.');
      process.exit(0);
    } catch (err) {
      console.error('Storefront seeding failed:', err);
      process.exit(1);
    }
  })();
}
