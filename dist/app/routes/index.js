"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const address_route_1 = require("../modules/Address/address.route");
const auth_route_1 = require("../modules/Auth/auth.route");
const blog_route_1 = require("../modules/Blog/blog.route");
const brand_route_1 = require("../modules/Brand/brand.route");
const cart_route_1 = require("../modules/Cart/cart.route");
const category_route_1 = require("../modules/Category/category.route");
const contact_route_1 = require("../modules/Contact/contact.route");
const coupon_route_1 = require("../modules/Coupon/coupon.route");
const newsletter_route_1 = require("../modules/Newsletter/newsletter.route");
const order_route_1 = require("../modules/Order/order.route");
const payment_route_1 = require("../modules/Payment/payment.route");
const product_route_1 = require("../modules/Product/product.route");
const review_route_1 = require("../modules/Review/review.route");
const storefront_route_1 = require("../modules/Storefront/storefront.route");
const upload_route_1 = require("../modules/Upload/upload.route");
const user_route_1 = require("../modules/user/user.route");
const vendor_route_1 = require("../modules/Vendor/vendor.route");
const wishlist_route_1 = require("../modules/Wishlist/wishlist.route");
const router = (0, express_1.Router)();
const moduleRoutes = [
    { path: '/auth', route: auth_route_1.AuthRoutes },
    { path: '/users', route: user_route_1.UserRoutes },
    { path: '/vendors', route: vendor_route_1.VendorRoutes },
    { path: '/addresses', route: address_route_1.AddressRoutes },
    { path: '/upload', route: upload_route_1.UploadRoutes },
    { path: '/categories', route: category_route_1.CategoryRoutes },
    { path: '/brands', route: brand_route_1.BrandRoutes },
    { path: '/products', route: product_route_1.ProductRoutes },
    { path: '/storefront', route: storefront_route_1.StorefrontRoutes },
    { path: '/cart', route: cart_route_1.CartRoutes },
    { path: '/wishlist', route: wishlist_route_1.WishlistRoutes },
    { path: '/coupons', route: coupon_route_1.CouponRoutes },
    { path: '/orders', route: order_route_1.OrderRoutes },
    { path: '/payment', route: payment_route_1.PaymentRoutes },
    { path: '/reviews', route: review_route_1.ReviewRoutes },
    { path: '/blogs', route: blog_route_1.BlogRoutes },
    { path: '/contact', route: contact_route_1.ContactRoutes },
    { path: '/newsletter', route: newsletter_route_1.NewsletterRoutes },
];
moduleRoutes.forEach((route) => router.use(route.path, route.route));
exports.default = router;
