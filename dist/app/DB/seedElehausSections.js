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
exports.seedElehausSections = void 0;
/* eslint-disable no-console */
const mongoose_1 = __importDefault(require("mongoose"));
const config_1 = __importDefault(require("../config"));
const brand_model_1 = require("../modules/Brand/brand.model");
const category_model_1 = require("../modules/Category/category.model");
const product_model_1 = require("../modules/Product/product.model");
const storefrontBanner_model_1 = require("../modules/Storefront/storefrontBanner.model");
const storefrontSetting_model_1 = require("../modules/Storefront/storefrontSetting.model");
/**
 * Exact banners from ElehausPromoBannersSection (3-col) and
 * ElehausDualPromoBannersSection (2-col).
 */
const ELEHAUS_BANNERS = [
    // 3-Column Promotional Banners
    {
        key: 'elehaus-promo-3-smart-watch',
        slot: 'elehaus-promo-3',
        title: 'Smart Watch\nAndroid',
        subtitle: 'Sparing Sales Coming',
        accentColor: '#646bc2',
        ctaLabel: 'Shop Now',
        ctaHref: '/shop',
        image: '/images/elehaus-banners/banner-13.jpg',
        sortOrder: 1,
        isActive: true,
    },
    {
        key: 'elehaus-promo-3-smart-phone-touch',
        slot: 'elehaus-promo-3',
        title: 'New Smart Phone\nWith Touch',
        subtitle: 'Sparing Sales Coming',
        accentColor: '#111111',
        ctaLabel: 'Shop Now',
        ctaHref: '/shop',
        image: '/images/elehaus-banners/banner-14.jpg',
        sortOrder: 2,
        isActive: true,
    },
    {
        key: 'elehaus-promo-3-smart-phone-pen',
        slot: 'elehaus-promo-3',
        title: 'Smart Phone\nWith Pen',
        subtitle: 'Sparing Sales Coming',
        accentColor: '#646bc2',
        ctaLabel: 'Shop Now',
        ctaHref: '/shop',
        image: '/images/elehaus-banners/banner-15.jpg',
        sortOrder: 3,
        isActive: true,
    },
    // 2-Column Dual Promotional Banners
    {
        key: 'elehaus-promo-2-smart-tv-pen',
        slot: 'elehaus-promo-2',
        title: 'Smart Television\nWith Pen',
        subtitle: 'Get 50% Off',
        accentColor: '#534b7a',
        ctaLabel: 'Shop Now',
        ctaHref: '/shop',
        image: '/images/elehaus-banners/banner-16.jpg',
        sortOrder: 1,
        isActive: true,
    },
    {
        key: 'elehaus-promo-2-smart-phone-pen',
        slot: 'elehaus-promo-2',
        title: 'Smart Phone\nWith Pen',
        subtitle: 'Get 50% Off',
        accentColor: '#8f1523',
        ctaLabel: 'Shop Now',
        ctaHref: '/shop',
        image: '/images/elehaus-banners/banner-17.jpg',
        sortOrder: 2,
        isActive: true,
    },
];
/**
 * Exact 7 brand logos from ElehausBrandLogosSection.
 */
const ELEHAUS_BRANDS = [
    {
        name: 'Prestige',
        slug: 'elehaus-prestige',
        logo: '/images/elehaus-brands/1.png',
        website: '',
        brandGroup: 'elehaus',
        sortOrder: 1,
        isActive: true,
    },
    {
        name: 'Oceandor',
        slug: 'elehaus-oceandor',
        logo: '/images/elehaus-brands/2.png',
        website: '',
        brandGroup: 'elehaus',
        sortOrder: 2,
        isActive: true,
    },
    {
        name: 'Prestiges',
        slug: 'elehaus-prestiges',
        logo: '/images/elehaus-brands/3.png',
        website: '',
        brandGroup: 'elehaus',
        sortOrder: 3,
        isActive: true,
    },
    {
        name: 'Shopname',
        slug: 'elehaus-shopname',
        logo: '/images/elehaus-brands/4.png',
        website: '',
        brandGroup: 'elehaus',
        sortOrder: 4,
        isActive: true,
    },
    {
        name: 'Retrobrand',
        slug: 'elehaus-retrobrand',
        logo: '/images/elehaus-brands/5.png',
        website: '',
        brandGroup: 'elehaus',
        sortOrder: 5,
        isActive: true,
    },
    {
        name: 'Prestige Classic',
        slug: 'elehaus-prestige-classic',
        logo: '/images/elehaus-brands/6.png',
        website: '',
        brandGroup: 'elehaus',
        sortOrder: 6,
        isActive: true,
    },
    {
        name: 'Oceandor Select',
        slug: 'elehaus-oceandor-select',
        logo: '/images/elehaus-brands/7.png',
        website: '',
        brandGroup: 'elehaus',
        sortOrder: 7,
        isActive: true,
    },
];
const getDefaultDealExpiry = () => new Date(Date.now() + 14 * 3600 * 1000 + 35 * 60 * 1000);
const buildElehausProducts = () => {
    const dealExpiry = getDefaultDealExpiry();
    return [
        // ================= Daily Deals! Left Countdown Slider (2 items) =================
        {
            sku: 'ELH-DD-D3',
            slug: 'elehaus-daily-headphone-supersonic-adi-25',
            title: 'Headphone Supersonic New Adi-25',
            categorySlug: 'headphones',
            price: 256,
            image: '/images/elehaus-daily-deals/d3.jpg',
            badgeLabel: '',
            stock: 25,
            isHot: false,
            tags: ['elehaus', 'daily-deal', 'headphone'],
            homeSections: ['elehaus-daily-deals'],
            sectionOrder: { 'elehaus-daily-deals': 1 },
            dealEndsAt: dealExpiry,
        },
        {
            sku: 'ELH-DD-D4',
            slug: 'elehaus-daily-android-smart-watch-dgt-256',
            title: 'Android Smart Watch New DGT -256',
            categorySlug: 'accessories',
            price: 256,
            image: '/images/elehaus-daily-deals/d4.jpg',
            badgeLabel: '',
            stock: 20,
            isHot: false,
            tags: ['elehaus', 'daily-deal', 'smartwatch'],
            homeSections: ['elehaus-daily-deals'],
            sectionOrder: { 'elehaus-daily-deals': 2 },
            dealEndsAt: dealExpiry,
        },
        // ================= Daily Deals! Right 3x2 Tab List (6 items reused across 3 tabs) =================
        {
            sku: 'ELH-DD-P7',
            slug: 'elehaus-p7-d-phone-android-latest-ui-new-xp',
            title: 'D-Phone Android Latest UI New XP',
            categorySlug: 'mobiles-tablets',
            price: 256,
            image: '/images/elehaus-daily-deals/p7.jpg',
            badgeLabel: '',
            stock: 30,
            isHot: false,
            tags: ['elehaus', 'daily-tab', 'phone'],
            homeSections: [
                'elehaus-daily-audio',
                'elehaus-daily-gaming',
                'elehaus-daily-headphone',
            ],
            sectionOrder: {
                'elehaus-daily-audio': 1,
                'elehaus-daily-gaming': 3,
                'elehaus-daily-headphone': 3,
            },
        },
        {
            sku: 'ELH-DD-P8',
            slug: 'elehaus-p8-digital-lens-camera-hyu-259xl',
            title: 'Digital Lens Camera HYU-259Xl',
            categorySlug: 'cameras',
            price: 256,
            image: '/images/elehaus-daily-deals/p8.jpg',
            badgeLabel: '',
            stock: 18,
            isHot: false,
            tags: ['elehaus', 'daily-tab', 'camera'],
            homeSections: [
                'elehaus-daily-audio',
                'elehaus-daily-gaming',
                'elehaus-daily-headphone',
            ],
            sectionOrder: {
                'elehaus-daily-audio': 2,
                'elehaus-daily-gaming': 4,
                'elehaus-daily-headphone': 4,
            },
        },
        {
            sku: 'ELH-DD-P9',
            slug: 'elehaus-p9-vivi-movi-box-black-hk',
            title: 'Vivi Movi Box Black HK With Eye Protect',
            categorySlug: 'game-video',
            price: 256,
            image: '/images/elehaus-daily-deals/p9.jpg',
            badgeLabel: '',
            stock: 22,
            isHot: false,
            tags: ['elehaus', 'daily-tab', 'gaming'],
            homeSections: [
                'elehaus-daily-audio',
                'elehaus-daily-gaming',
                'elehaus-daily-headphone',
            ],
            sectionOrder: {
                'elehaus-daily-audio': 3,
                'elehaus-daily-gaming': 1,
                'elehaus-daily-headphone': 5,
            },
        },
        {
            sku: 'ELH-DD-P10',
            slug: 'elehaus-p10-bluetooth-speaker-without-cable',
            title: 'Bluetooth Speaker Without Cable',
            categorySlug: 'speakers',
            price: 256,
            image: '/images/elehaus-daily-deals/p10.jpg',
            badgeLabel: '',
            stock: 35,
            isHot: false,
            tags: ['elehaus', 'daily-tab', 'speaker'],
            homeSections: [
                'elehaus-daily-audio',
                'elehaus-daily-gaming',
                'elehaus-daily-headphone',
            ],
            sectionOrder: {
                'elehaus-daily-audio': 4,
                'elehaus-daily-gaming': 2,
                'elehaus-daily-headphone': 6,
            },
        },
        {
            sku: 'ELH-DD-P11',
            slug: 'elehaus-p11-headphone-supersonic-new-adi-25',
            title: 'Headphone Supersonic New Adi-25',
            categorySlug: 'headphones',
            price: 256,
            image: '/images/elehaus-daily-deals/p11.jpg',
            badgeLabel: '',
            stock: 24,
            isHot: false,
            tags: ['elehaus', 'daily-tab', 'headphone'],
            homeSections: [
                'elehaus-daily-audio',
                'elehaus-daily-gaming',
                'elehaus-daily-headphone',
            ],
            sectionOrder: {
                'elehaus-daily-audio': 5,
                'elehaus-daily-gaming': 5,
                'elehaus-daily-headphone': 1,
            },
        },
        {
            sku: 'ELH-DD-P12',
            slug: 'elehaus-p12-game-triger-finger-ph-x',
            title: 'Game Triger Finger New Insulated PH-X',
            categorySlug: 'game-video',
            price: 256,
            image: '/images/elehaus-daily-deals/p12.jpg',
            badgeLabel: '',
            stock: 40,
            isHot: false,
            tags: ['elehaus', 'daily-tab', 'gaming'],
            homeSections: [
                'elehaus-daily-audio',
                'elehaus-daily-gaming',
                'elehaus-daily-headphone',
            ],
            sectionOrder: {
                'elehaus-daily-audio': 6,
                'elehaus-daily-gaming': 6,
                'elehaus-daily-headphone': 2,
            },
        },
        // ================= Bestseller Products! (12 items reused across 3 tabs) =================
        {
            sku: 'ELH-BS-B7',
            slug: 'elehaus-b7-game-triger-finger-ph-x',
            title: 'Game Triger Finger New Insulated PH-X',
            categorySlug: 'game-video',
            price: 256,
            image: '/images/elehaus-bestseller/b7.jpg',
            badgeLabel: '-10%',
            stock: 30,
            isHot: false,
            tags: ['elehaus', 'bestseller'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 1,
                'elehaus-bestseller-gaming': 3,
                'elehaus-bestseller-headphone': 3,
            },
        },
        {
            sku: 'ELH-BS-B8',
            slug: 'elehaus-b8-headphone-supersonic-pew-adi-25',
            title: 'Headphone Supersonic Pew Adi -25',
            categorySlug: 'headphones',
            price: 258,
            image: '/images/elehaus-bestseller/b8.jpg',
            badgeLabel: 'New',
            stock: 25,
            isHot: false,
            tags: ['elehaus', 'bestseller', 'new'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 2,
                'elehaus-bestseller-gaming': 4,
                'elehaus-bestseller-headphone': 4,
            },
        },
        {
            sku: 'ELH-BS-B9',
            slug: 'elehaus-b9-bluetooth-speaker-new-without-cable',
            title: 'Bluetooth Speaker New Without Cable',
            categorySlug: 'speakers',
            price: 268,
            image: '/images/elehaus-bestseller/b9.jpg',
            badgeLabel: 'Sold Out',
            stock: 0,
            isHot: false,
            tags: ['elehaus', 'bestseller'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 3,
                'elehaus-bestseller-gaming': 5,
                'elehaus-bestseller-headphone': 5,
            },
        },
        {
            sku: 'ELH-BS-B10',
            slug: 'elehaus-b10-game-triger-finger-ph-x',
            title: 'Game Triger Finger New Insulated PH-X',
            categorySlug: 'game-video',
            price: 298,
            image: '/images/elehaus-bestseller/b10.jpg',
            badgeLabel: 'HOT',
            stock: 15,
            isHot: true,
            tags: ['elehaus', 'bestseller', 'hot'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 4,
                'elehaus-bestseller-gaming': 6,
                'elehaus-bestseller-headphone': 1,
            },
        },
        {
            sku: 'ELH-BS-B11',
            slug: 'elehaus-b11-android-television-super-new-dgt-256',
            title: 'Android Television Super New DGT -256',
            categorySlug: 'televisions',
            price: 260,
            image: '/images/elehaus-bestseller/b11.jpg',
            badgeLabel: '-10%',
            stock: 20,
            isHot: false,
            tags: ['elehaus', 'bestseller'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 5,
                'elehaus-bestseller-gaming': 1,
                'elehaus-bestseller-headphone': 2,
            },
        },
        {
            sku: 'ELH-BS-B5',
            slug: 'elehaus-b5-game-triger-finger-ph-x',
            title: 'Game Triger Finger New Insulated PH-X',
            categorySlug: 'game-video',
            price: 265,
            image: '/images/elehaus-bestseller/b5.jpg',
            badgeLabel: 'New',
            stock: 28,
            isHot: false,
            tags: ['elehaus', 'bestseller', 'new'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 6,
                'elehaus-bestseller-gaming': 7,
                'elehaus-bestseller-headphone': 6,
            },
        },
        {
            sku: 'ELH-BS-B12',
            slug: 'elehaus-b12-android-television-super-new-dgt-256',
            title: 'Android Television Super New DGT -256',
            categorySlug: 'televisions',
            price: 265,
            image: '/images/elehaus-bestseller/b12.jpg',
            badgeLabel: '-10%',
            stock: 16,
            isHot: false,
            tags: ['elehaus', 'bestseller'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 7,
                'elehaus-bestseller-gaming': 8,
                'elehaus-bestseller-headphone': 7,
            },
        },
        {
            sku: 'ELH-BS-B2',
            slug: 'elehaus-b2-android-tablet-8-1-mini-256gj',
            title: 'Android Tablet 8.1 Mini Old - 256Gj',
            categorySlug: 'mobiles-tablets',
            price: 265,
            image: '/images/elehaus-bestseller/b2.jpg',
            badgeLabel: 'New',
            stock: 19,
            isHot: false,
            tags: ['elehaus', 'bestseller', 'new'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 8,
                'elehaus-bestseller-gaming': 9,
                'elehaus-bestseller-headphone': 8,
            },
        },
        {
            sku: 'ELH-BS-B3',
            slug: 'elehaus-b3-headphone-supersonic-pew-adi-25',
            title: 'Headphone Supersonic Pew Adi -25',
            categorySlug: 'headphones',
            price: 265,
            image: '/images/elehaus-bestseller/b3.jpg',
            badgeLabel: 'Sold Out',
            stock: 0,
            isHot: false,
            tags: ['elehaus', 'bestseller'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 9,
                'elehaus-bestseller-gaming': 10,
                'elehaus-bestseller-headphone': 9,
            },
        },
        {
            sku: 'ELH-BS-B13',
            slug: 'elehaus-b13-bluetooth-speaker-new-without-cable',
            title: 'Bluetooth Speaker New Without Cable',
            categorySlug: 'speakers',
            price: 265,
            image: '/images/elehaus-bestseller/b13.jpg',
            badgeLabel: 'HOT',
            stock: 22,
            isHot: true,
            tags: ['elehaus', 'bestseller', 'hot'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 10,
                'elehaus-bestseller-gaming': 11,
                'elehaus-bestseller-headphone': 10,
            },
        },
        {
            sku: 'ELH-BS-B14',
            slug: 'elehaus-b14-game-triger-finger-ph-x',
            title: 'Game Triger Finger New Insulated PH-X',
            categorySlug: 'game-video',
            price: 265,
            image: '/images/elehaus-bestseller/b14.jpg',
            badgeLabel: '-10%',
            stock: 27,
            isHot: false,
            tags: ['elehaus', 'bestseller'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 11,
                'elehaus-bestseller-gaming': 12,
                'elehaus-bestseller-headphone': 11,
            },
        },
        {
            sku: 'ELH-BS-B15',
            slug: 'elehaus-b15-android-television-super-new-dgt-256',
            title: 'Android Television Super New DGT -256',
            categorySlug: 'televisions',
            price: 265,
            image: '/images/elehaus-bestseller/b15.jpg',
            badgeLabel: 'New',
            stock: 14,
            isHot: false,
            tags: ['elehaus', 'bestseller', 'new'],
            homeSections: [
                'elehaus-bestseller-audio',
                'elehaus-bestseller-gaming',
                'elehaus-bestseller-headphone',
            ],
            sectionOrder: {
                'elehaus-bestseller-audio': 12,
                'elehaus-bestseller-gaming': 2,
                'elehaus-bestseller-headphone': 12,
            },
        },
    ];
};
const seedElehausSections = () => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // 1. Upsert Elehaus promotional banners (3-col + 2-col)
    for (const banner of ELEHAUS_BANNERS) {
        yield storefrontBanner_model_1.StorefrontBanner.updateOne({ key: banner.key }, { $set: banner }, { upsert: true });
    }
    console.log(`Ensured ${ELEHAUS_BANNERS.length} Elehaus promotional banners.`);
    // 2. Upsert 7 Elehaus brand logos
    let defaultBrandId = null;
    for (const brand of ELEHAUS_BRANDS) {
        const doc = yield brand_model_1.Brand.findOneAndUpdate({ slug: brand.slug }, { $set: Object.assign(Object.assign({}, brand), { isDeleted: false }) }, { upsert: true, new: true });
        if (!defaultBrandId)
            defaultBrandId = doc._id;
    }
    console.log(`Ensured ${ELEHAUS_BRANDS.length} Elehaus brand logos.`);
    // 3. Ensure default footer settings exist on StorefrontSetting without overwriting custom edits
    const existingSetting = yield storefrontSetting_model_1.StorefrontSetting.findOne({ key: 'default' });
    if (!existingSetting) {
        yield storefrontSetting_model_1.StorefrontSetting.create({
            key: 'default',
            heroVariant: 'home2',
            productCardVariant: 'elehaus',
            footer: {
                newsletterTitle: 'Join our newsletter & 10% Off',
                newsletterSubtitle: 'Sign up for our newsletter to get up-to-date from us',
                appDesc: 'Elehaus App is now available on App Store & Google Play. Get it now.',
                contactEmail: 'demo@example.com',
                contactAddressLine1: 'Your address goes here.',
                contactAddressLine2: '123, Address.',
                contactPhones: ['+ 0 123 456 789', '+ 0 129 456 789'],
                copyrightBrand: 'Electro',
            },
        });
    }
    else if (!existingSetting.footer || !existingSetting.footer.newsletterTitle) {
        yield storefrontSetting_model_1.StorefrontSetting.updateOne({ key: 'default' }, {
            $set: {
                footer: {
                    newsletterTitle: 'Join our newsletter & 10% Off',
                    newsletterSubtitle: 'Sign up for our newsletter to get up-to-date from us',
                    appDesc: 'Elehaus App is now available on App Store & Google Play. Get it now.',
                    contactEmail: 'demo@example.com',
                    contactAddressLine1: 'Your address goes here.',
                    contactAddressLine2: '123, Address.',
                    contactPhones: ['+ 0 123 456 789', '+ 0 129 456 789'],
                    copyrightBrand: 'Electro',
                },
            },
        });
    }
    console.log('Ensured Elehaus footer settings.');
    // 4. Resolve category IDs from existing DB categories
    const categories = yield category_model_1.Category.find({ isDeleted: false });
    const catBySlug = new Map();
    for (const cat of categories) {
        catBySlug.set(cat.slug, cat._id);
    }
    const fallbackCatId = (_a = categories[0]) === null || _a === void 0 ? void 0 : _a._id;
    if (!fallbackCatId || !defaultBrandId) {
        console.warn('Skipping Elehaus product seeding: missing base categories or brand.');
        return;
    }
    // 5. Upsert all 20 Elehaus landing products (2 Daily Deals + 6 Daily Tab + 12 Bestseller)
    const elehausProducts = buildElehausProducts();
    for (const item of elehausProducts) {
        const categoryId = catBySlug.get(item.categorySlug) || fallbackCatId;
        yield product_model_1.Product.updateOne({ sku: item.sku }, {
            $set: Object.assign({ title: item.title, slug: item.slug, category: categoryId, brand: defaultBrandId, sellerName: 'Electro Official Store', verifiedSeller: true, regularPrice: item.price, effectivePrice: item.price, discountBadge: item.badgeLabel, badgeLabel: item.badgeLabel, stock: item.stock, outOfStock: item.stock <= 0, moq: 1, warranty: '1 Year Official', frontImage: item.image, backImage: item.image, images: [item.image], description: `${item.title} — featured storefront edition with official warranty and fast nationwide delivery.`, specs: [
                    'Official 1 Year Warranty',
                    'Fast Nationwide Shipping',
                    'Verified Quality Check',
                ], tags: item.tags, homeSections: item.homeSections, sectionOrder: item.sectionOrder, rating: 5, reviewsCount: 12, popularity: 100, status: 'published', isHot: item.isHot, isDeleted: false }, (item.dealEndsAt ? { dealEndsAt: item.dealEndsAt } : {})),
            $setOnInsert: {
                sku: item.sku,
                colors: ['Black'],
                storageOptions: [],
            },
        }, { upsert: true });
    }
    console.log(`Ensured ${elehausProducts.length} Elehaus Daily Deals & Bestseller products.`);
});
exports.seedElehausSections = seedElehausSections;
// Allow standalone CLI execution: `npx ts-node src/app/DB/seedElehausSections.ts`
if (require.main === module) {
    (() => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield mongoose_1.default.connect(config_1.default.database_url, {
                serverSelectionTimeoutMS: 25000,
            });
            yield (0, exports.seedElehausSections)();
            console.log('Elehaus storefront seeding completed.');
            yield mongoose_1.default.disconnect();
            process.exit(0);
        }
        catch (err) {
            console.error('Elehaus storefront seeding failed:', err);
            process.exit(1);
        }
    }))();
}
