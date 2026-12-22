"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedVendorDemo = void 0;
/* eslint-disable no-console */
const mongoose_1 = __importDefault(require("mongoose"));
const config_1 = __importDefault(require("../config"));
const brand_model_1 = require("../modules/Brand/brand.model");
const category_model_1 = require("../modules/Category/category.model");
const order_model_1 = require("../modules/Order/order.model");
const order_service_1 = require("../modules/Order/order.service");
const product_model_1 = require("../modules/Product/product.model");
const review_model_1 = require("../modules/Review/review.model");
const user_model_1 = require("../modules/user/user.model");
const vendor_model_1 = require("../modules/Vendor/vendor.model");
const seedVendorDemo = () => __awaiter(void 0, void 0, void 0, function* () {
    // 1. Ensure demo customer (used in orders & reviews)
    let customer = yield user_model_1.User.findOne({ email: 'customer.demo@electro.com' });
    if (!customer) {
        customer = yield user_model_1.User.create({
            name: 'Nadia Rahman',
            email: 'customer.demo@electro.com',
            password: 'User@1234',
            phone: '+880 1811-223344',
            role: 'user',
            authProvider: 'local',
            status: 'active',
            isEmailVerified: true,
        });
    }
    // 2. Ensure main demo vendor user (approved)
    let vendorUser = yield user_model_1.User.findOne({ email: 'vendor@electro.com' });
    if (!vendorUser) {
        vendorUser = yield user_model_1.User.create({
            name: 'Rafiq Hasan',
            email: 'vendor@electro.com',
            password: 'Vendor@1234',
            phone: '+880 1712-345678',
            avatar: '/images/about/ourteam-1.jpg',
            role: 'vendor',
            authProvider: 'local',
            status: 'active',
            isEmailVerified: true,
        });
    }
    else if (vendorUser.role !== 'vendor') {
        yield user_model_1.User.findByIdAndUpdate(vendorUser._id, {
            role: 'vendor',
            isEmailVerified: true,
            status: 'active',
        });
    }
    // 3. Ensure second pending vendor user (for Admin approval testing)
    let pendingVendorUser = yield user_model_1.User.findOne({ email: 'newvendor@electro.com' });
    if (!pendingVendorUser) {
        pendingVendorUser = yield user_model_1.User.create({
            name: 'Tanvir Ahmed',
            email: 'newvendor@electro.com',
            password: 'Vendor@1234',
            phone: '+880 1911-889900',
            role: 'vendor',
            authProvider: 'local',
            status: 'active',
            isEmailVerified: true,
        });
    }
    // 4. Ensure VendorProfile records
    let vendor = yield vendor_model_1.VendorProfile.findOne({ user: vendorUser._id });
    if (!vendor) {
        vendor = yield vendor_model_1.VendorProfile.create({
            user: vendorUser._id,
            shopName: 'TechZone Official',
            shopSlug: 'techzone-official',
            shopLogo: '/images/digic-categories/cate-3.jpg',
            shopBanner: '/images/digic-banners/super-value-deals.jpg',
            description: 'Authorized multi-brand electronics & smart accessories seller. Fast nationwide delivery with genuine warranty coverage.',
            businessPhone: '+880 1712-345678',
            businessAddress: 'Level 4, Multiplan Center, New Elephant Road, Dhaka 1205',
            payoutMethod: 'bKash',
            payoutAccount: '01712-345678',
            status: 'approved',
            verifiedBadge: true,
            commissionRate: 10,
            totalEarned: 891,
            totalWithdrawn: 300,
            pendingPayout: 150,
        });
    }
    const existingPendingVendor = yield vendor_model_1.VendorProfile.findOne({
        user: pendingVendorUser._id,
    });
    if (!existingPendingVendor) {
        yield vendor_model_1.VendorProfile.create({
            user: pendingVendorUser._id,
            shopName: 'Gadget Hub BD',
            shopSlug: 'gadget-hub-bd',
            shopLogo: '/images/digic-categories/cate-2.jpg',
            shopBanner: '/images/digic-banners/macbook-air.jpg',
            description: 'Specialist in audio gear, mobile accessories, and smart home gadgets.',
            businessPhone: '+880 1911-889900',
            businessAddress: 'Bashundhara City Shopping Mall, Block B, Dhaka',
            payoutMethod: 'Nagad',
            payoutAccount: '01911-889900',
            status: 'pending',
            verifiedBadge: false,
            commissionRate: 10,
        });
    }
    // 5. Resolve categories & brands (fallback create if empty DB)
    let categories = yield category_model_1.Category.find({ isDeleted: false });
    if (categories.length === 0) {
        const createdCat = yield category_model_1.Category.create({
            name: 'Electronics & Accessories',
            slug: 'electronics-accessories',
            image: '/images/shop/cat-accessories.jpg',
            subcategories: ['Audio', 'Gaming', 'Adapters'],
            featured: true,
        });
        categories = [createdCat];
    }
    let brands = yield brand_model_1.Brand.find({ isDeleted: false });
    if (brands.length === 0) {
        const createdBrand = yield brand_model_1.Brand.create({
            name: 'Electro Pro',
            slug: 'electro-pro',
            logo: '/images/digic-brands/brand-dell.png',
            isActive: true,
        });
        brands = [createdBrand];
    }
    const pickCategory = (preferredSlug) => { var _a; return ((_a = categories.find((c) => c.slug === preferredSlug)) === null || _a === void 0 ? void 0 : _a._id) || categories[0]._id; };
    const pickBrand = (preferredSlug) => { var _a; return ((_a = brands.find((b) => b.slug === preferredSlug)) === null || _a === void 0 ? void 0 : _a._id) || brands[0]._id; };
    // 6. Seed 5 vendor products (Published, Low-Stock, Pending Approval, Rejected)
    const vendorProductsSeed = [
        {
            sku: 'TZ-VND-001',
            title: 'TechZone Studio ANC Wireless Headphones',
            slug: 'techzone-anc-studio-headphones',
            category: pickCategory('headphones'),
            subcategory: 'On-Ear Headphones',
            brand: pickBrand('apple'),
            vendor: vendor._id,
            ownerUser: vendorUser._id,
            vendorSlug: vendor.shopSlug,
            sellerName: vendor.shopName,
            verifiedSeller: vendor.verifiedBadge,
            regularPrice: 499,
            salePrice: 450,
            effectivePrice: 450,
            discountBadge: '-10%',
            stock: 24,
            outOfStock: false,
            moq: 1,
            warranty: '2 Years Official',
            frontImage: '/images/digic-deals/p2-front.jpg',
            backImage: '/images/digic-deals/p2-back.jpg',
            images: [
                '/images/digic-deals/p2-front.jpg',
                '/images/digic-deals/p2-back.jpg',
            ],
            description: 'Flagship hybrid Active Noise Cancelling wireless headphones with 45-hour battery life and spatial audio drivers.',
            specs: [
                'Bluetooth 5.3 Multipoint',
                '45 Hours Battery Playback',
                'USB-C Fast Charging',
            ],
            tags: ['Headphones', 'Wireless', 'ANC'],
            colors: ['Midnight Black', 'Silver'],
            storageOptions: [],
            homeSections: ['deals', 'latest'],
            rating: 4.8,
            reviewsCount: 2,
            popularity: 180,
            status: 'published',
            isHot: true,
        },
        {
            sku: 'TZ-VND-002',
            title: 'TechZone Pro RGB Mechanical Gaming Keyboard',
            slug: 'techzone-rgb-mechanical-keyboard',
            category: pickCategory('computer-laptop'),
            subcategory: 'PC Gaming',
            brand: pickBrand('dell'),
            vendor: vendor._id,
            ownerUser: vendorUser._id,
            vendorSlug: vendor.shopSlug,
            sellerName: vendor.shopName,
            verifiedSeller: vendor.verifiedBadge,
            regularPrice: 300,
            salePrice: 270,
            effectivePrice: 270,
            discountBadge: '-10%',
            stock: 4, // Triggers Low Stock alert in Vendor Dashboard!
            outOfStock: false,
            moq: 1,
            warranty: '1 Year Official',
            frontImage: '/images/deals/img1.jpg',
            backImage: '/images/deals/img2.jpg',
            images: ['/images/deals/img1.jpg', '/images/deals/img2.jpg'],
            description: 'Hot-swappable aluminum gasket mechanical keyboard with per-key RGB and low-latency 2.4GHz wireless.',
            specs: ['Hot-Swappable Tactile Switches', 'Tri-Mode Wireless + USB-C'],
            tags: ['Gaming', 'Keyboard', 'Low Stock'],
            colors: ['Graphite'],
            storageOptions: [],
            homeSections: ['latest'],
            rating: 4.9,
            reviewsCount: 1,
            popularity: 145,
            status: 'published',
            isHot: false,
        },
        {
            sku: 'TZ-VND-003',
            title: 'TechZone 10-in-1 Aluminum USB-C Hub 4K HDMI',
            slug: 'techzone-usb-c-hub-10in1',
            category: pickCategory('accessories'),
            subcategory: 'Computer Accessories',
            brand: pickBrand('dell'),
            vendor: vendor._id,
            ownerUser: vendorUser._id,
            vendorSlug: vendor.shopSlug,
            sellerName: vendor.shopName,
            verifiedSeller: vendor.verifiedBadge,
            regularPrice: 95,
            effectivePrice: 95,
            stock: 32,
            outOfStock: false,
            moq: 2,
            warranty: '1 Year Official',
            frontImage: '/images/digic-deals/p1-front.jpg',
            backImage: '/images/digic-deals/p1-back.jpg',
            images: ['/images/digic-deals/p1-front.jpg', '/images/digic-deals/p1-back.jpg'],
            description: '100W Power Delivery pass-through USB-C hub with dual 4K HDMI, Gigabit Ethernet, and SD/TF card readers.',
            specs: ['100W PD Charging', 'Dual 4K@60Hz HDMI', '1Gbps RJ45 Ethernet'],
            tags: ['USB-C', 'Accessories', 'Office'],
            colors: ['Space Gray'],
            storageOptions: [],
            homeSections: ['hot-accessories'],
            rating: 4.6,
            reviewsCount: 0,
            popularity: 112,
            status: 'published',
            isHot: false,
        },
        {
            sku: 'TZ-VND-004',
            title: 'TechZone 4K Ultra HD Streaming Webcam',
            slug: 'techzone-4k-webcam-pro',
            category: pickCategory('cameras'),
            subcategory: 'Video Cameras',
            brand: pickBrand('sony'),
            vendor: vendor._id,
            ownerUser: vendorUser._id,
            vendorSlug: vendor.shopSlug,
            sellerName: vendor.shopName,
            verifiedSeller: vendor.verifiedBadge,
            regularPrice: 180,
            effectivePrice: 180,
            stock: 15,
            outOfStock: false,
            moq: 1,
            warranty: '1 Year Official',
            frontImage: '/images/deals/img3.jpg',
            backImage: '/images/deals/img4.jpg',
            images: ['/images/deals/img3.jpg', '/images/deals/img4.jpg'],
            description: 'Sony STARVIS sensor 4K webcam with AI auto-framing, dual noise-reducing mics, and magnetic privacy cover.',
            specs: ['4K 30fps / 1080p 60fps', 'Auto Low-Light Correction'],
            tags: ['Webcam', 'Streaming', '4K'],
            colors: ['Black'],
            storageOptions: [],
            homeSections: ['latest'],
            rating: 0,
            reviewsCount: 0,
            popularity: 90,
            status: 'pending_approval',
            isHot: false,
        },
        {
            sku: 'TZ-VND-005',
            title: 'TechZone Pocket Mini Smart Projector',
            slug: 'techzone-mini-projector-hd',
            category: pickCategory('audio-video'),
            subcategory: 'Home Entertainment Systems',
            brand: pickBrand('samsung'),
            vendor: vendor._id,
            ownerUser: vendorUser._id,
            vendorSlug: vendor.shopSlug,
            sellerName: vendor.shopName,
            verifiedSeller: vendor.verifiedBadge,
            regularPrice: 240,
            effectivePrice: 240,
            stock: 8,
            outOfStock: false,
            moq: 1,
            warranty: '6 Months Seller',
            frontImage: '/images/deals/img5.jpg',
            backImage: '/images/deals/img6.jpg',
            images: ['/images/deals/img5.jpg'],
            description: 'Compact portable LED projector with built-in Wi-Fi screen mirroring and 120-inch projection support.',
            specs: ['Native 1080p Support', 'Built-in 5W Speaker'],
            tags: ['Projector', 'Home Theater'],
            colors: ['White'],
            storageOptions: [],
            homeSections: ['tv-theater'],
            rating: 0,
            reviewsCount: 0,
            popularity: 65,
            status: 'rejected',
            rejectionReason: 'Please upload high-resolution front & back product photos and clarify lumen brightness specs.',
            isHot: false,
        },
    ];
    for (const prod of vendorProductsSeed) {
        yield product_model_1.Product.updateOne({ slug: prod.slug }, { $setOnInsert: prod }, { upsert: true });
    }
    const pHeadphones = yield product_model_1.Product.findOne({ slug: 'techzone-anc-studio-headphones' });
    const pKeyboard = yield product_model_1.Product.findOne({ slug: 'techzone-rgb-mechanical-keyboard' });
    const pHub = yield product_model_1.Product.findOne({ slug: 'techzone-usb-c-hub-10in1' });
    // 7. Seed 4 realistic vendor orders (wallet totals match: 405 + 486 = $891 earned)
    if (pHeadphones && pKeyboard && pHub) {
        const daysAgo = (d) => new Date(Date.now() - d * 86400000);
        const demoOrders = [
            {
                orderNumber: 'ELC-VND-1001',
                user: customer._id,
                customerName: 'Nadia Rahman',
                customerEmail: customer.email,
                customerPhone: '+880 1811-223344',
                shippingAddress: {
                    country: 'Bangladesh',
                    division: 'Dhaka',
                    district: 'Dhaka',
                    upazila: 'Dhanmondi',
                    streetAddress: 'House 24, Road 7A, Dhanmondi',
                    postcode: '1209',
                },
                shippingMethod: 'Free shipping',
                paymentMethod: 'Stripe',
                paymentStatus: 'Paid',
                orderStatus: 'Completed',
                subtotal: 450,
                shippingCost: 0,
                discountAmount: 0,
                totalAmount: 450,
                otpVerified: true,
                stockDeducted: true,
                transactionId: 'pi_demo_tz_1001',
                items: [
                    {
                        product: pHeadphones._id,
                        vendor: vendor._id,
                        vendorUser: vendorUser._id,
                        sellerName: vendor.shopName,
                        itemStatus: 'Completed',
                        commissionRate: 10,
                        commissionAmount: 45,
                        vendorNetAmount: 405,
                        creditedToWallet: true,
                        title: pHeadphones.title,
                        image: pHeadphones.frontImage,
                        qty: 1,
                        price: 450,
                        categoriesLabel: 'Headphone',
                    },
                ],
                trackingSteps: order_service_1.OrderServices.buildTrackingSteps('Completed', daysAgo(7)),
                createdAt: daysAgo(7),
            },
            {
                orderNumber: 'ELC-VND-1002',
                user: customer._id,
                customerName: 'Mahmudul Hasan',
                customerEmail: 'mahmud@example.com',
                customerPhone: '+880 1755-667788',
                shippingAddress: {
                    country: 'Bangladesh',
                    division: 'Chattogram',
                    district: 'Chattogram',
                    upazila: 'GEC Circle',
                    streetAddress: 'Plot 12, CDA Avenue, Nasirabad',
                    postcode: '4000',
                },
                shippingMethod: 'Free shipping',
                paymentMethod: 'Cash on delivery',
                paymentStatus: 'Paid',
                orderStatus: 'Completed',
                subtotal: 540,
                shippingCost: 0,
                discountAmount: 0,
                totalAmount: 540,
                otpVerified: true,
                stockDeducted: true,
                items: [
                    {
                        product: pKeyboard._id,
                        vendor: vendor._id,
                        vendorUser: vendorUser._id,
                        sellerName: vendor.shopName,
                        itemStatus: 'Completed',
                        commissionRate: 10,
                        commissionAmount: 54,
                        vendorNetAmount: 486,
                        creditedToWallet: true,
                        title: pKeyboard.title,
                        image: pKeyboard.frontImage,
                        qty: 2,
                        price: 270,
                        categoriesLabel: 'Computer & Laptop',
                    },
                ],
                trackingSteps: order_service_1.OrderServices.buildTrackingSteps('Completed', daysAgo(4)),
                createdAt: daysAgo(4),
            },
            {
                orderNumber: 'ELC-VND-1003',
                user: customer._id,
                customerName: 'Sadia Islam',
                customerEmail: 'sadia.islam@example.com',
                customerPhone: '+880 1612-990011',
                shippingAddress: {
                    country: 'Bangladesh',
                    division: 'Dhaka',
                    district: 'Dhaka',
                    upazila: 'Uttara',
                    streetAddress: 'Sector 11, Road 5, House 18',
                    postcode: '1230',
                },
                shippingMethod: 'Free shipping',
                paymentMethod: 'Stripe',
                paymentStatus: 'Paid',
                orderStatus: 'Processing',
                subtotal: 180,
                shippingCost: 0,
                discountAmount: 0,
                totalAmount: 180,
                otpVerified: true,
                stockDeducted: true,
                transactionId: 'pi_demo_tz_1003',
                items: [
                    {
                        product: pHeadphones._id,
                        vendor: vendor._id,
                        vendorUser: vendorUser._id,
                        sellerName: vendor.shopName,
                        itemStatus: 'Processing',
                        commissionRate: 10,
                        commissionAmount: 18,
                        vendorNetAmount: 162,
                        creditedToWallet: false,
                        title: 'TechZone Studio ANC Earcups Pack',
                        image: pHeadphones.frontImage,
                        qty: 1,
                        price: 180,
                        categoriesLabel: 'Accessories',
                    },
                ],
                trackingSteps: order_service_1.OrderServices.buildTrackingSteps('Processing', daysAgo(1)),
                createdAt: daysAgo(1),
            },
            {
                orderNumber: 'ELC-VND-1004',
                user: customer._id,
                customerName: 'Farhan Kabir',
                customerEmail: 'farhan@example.com',
                customerPhone: '+880 1722-445566',
                shippingAddress: {
                    country: 'Bangladesh',
                    division: 'Sylhet',
                    district: 'Sylhet',
                    upazila: 'Zindabazar',
                    streetAddress: '2nd Floor, Al-Hamra Market',
                    postcode: '3100',
                },
                shippingMethod: 'Free shipping',
                paymentMethod: 'Cash on delivery',
                paymentStatus: 'Unpaid (COD)',
                orderStatus: 'Pending',
                subtotal: 190,
                shippingCost: 0,
                discountAmount: 0,
                totalAmount: 190,
                otpVerified: true,
                stockDeducted: true,
                items: [
                    {
                        product: pHub._id,
                        vendor: vendor._id,
                        vendorUser: vendorUser._id,
                        sellerName: vendor.shopName,
                        itemStatus: 'Pending',
                        commissionRate: 10,
                        commissionAmount: 19,
                        vendorNetAmount: 171,
                        creditedToWallet: false,
                        title: pHub.title,
                        image: pHub.frontImage,
                        qty: 2,
                        price: 95,
                        categoriesLabel: 'Accessories',
                    },
                ],
                trackingSteps: order_service_1.OrderServices.buildTrackingSteps('Pending', new Date()),
                createdAt: new Date(),
            },
        ];
        for (const ord of demoOrders) {
            yield order_model_1.Order.updateOne({ orderNumber: ord.orderNumber }, { $setOnInsert: ord }, { upsert: true });
        }
    }
    // 8. Seed 2 payout history items ($300 paid + $150 pending)
    const existingPaidPayout = yield vendor_model_1.PayoutRequest.findOne({
        vendor: vendor._id,
        transactionRef: 'BKASH-TXN-88412',
    });
    if (!existingPaidPayout) {
        yield vendor_model_1.PayoutRequest.create({
            vendor: vendor._id,
            user: vendorUser._id,
            amount: 300,
            payoutMethod: 'bKash',
            payoutAccount: '01712-345678',
            status: 'paid',
            transactionRef: 'BKASH-TXN-88412',
            adminNote: 'Weekly marketplace payout settled',
            processedAt: new Date(Date.now() - 3 * 86400000),
        });
    }
    const existingPendingPayout = yield vendor_model_1.PayoutRequest.findOne({
        vendor: vendor._id,
        status: 'pending',
    });
    if (!existingPendingPayout) {
        yield vendor_model_1.PayoutRequest.create({
            vendor: vendor._id,
            user: vendorUser._id,
            amount: 150,
            payoutMethod: 'bKash',
            payoutAccount: '01712-345678',
            status: 'pending',
        });
    }
    // 9. Seed 3 customer reviews on vendor products
    if (pHeadphones && pKeyboard) {
        const demoReviews = [
            {
                product: pHeadphones._id,
                user: customer._id,
                customerName: 'Nadia Rahman',
                customerEmail: 'customer.demo@electro.com',
                rating: 5,
                comment: 'Noise cancellation works amazingly on daily commute and battery lasts all week!',
                status: 'approved',
                adminReply: 'Thank you Nadia! Enjoy your TechZone Studio ANC headphones.',
            },
            {
                product: pHeadphones._id,
                customerName: 'Arifuzzaman Khan',
                customerEmail: 'arif.khan@example.com',
                rating: 4,
                comment: 'Very comfortable ear cushions and crisp bass. Delivery took 2 days to Dhaka.',
                status: 'approved',
                adminReply: '',
            },
            {
                product: pKeyboard._id,
                customerName: 'Mahmudul Hasan',
                customerEmail: 'mahmud@example.com',
                rating: 5,
                comment: 'Tactile switches feel solid and wireless latency is practically zero for FPS games.',
                status: 'approved',
                adminReply: '',
            },
        ];
        for (const rev of demoReviews) {
            const exists = yield review_model_1.Review.findOne({
                product: rev.product,
                customerEmail: rev.customerEmail,
            });
            if (!exists) {
                yield review_model_1.Review.create(rev);
            }
        }
    }
    console.log('Vendor demo data seeded successfully!');
    console.log('Approved Vendor Login -> vendor@electro.com / Vendor@1234');
    console.log('Pending Vendor Login  -> newvendor@electro.com / Vendor@1234');
    console.log('Public Storefront URL -> /store/techzone-official');
});
exports.seedVendorDemo = seedVendorDemo;
if (require.main === module) {
    (() => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield mongoose_1.default.connect(config_1.default.database_url);
            yield (0, exports.seedVendorDemo)();
            process.exit(0);
        }
        catch (err) {
            console.error('Vendor demo seeding failed:', err);
            process.exit(1);
        }
    }))();
}
