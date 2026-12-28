import { Router } from 'express';
import { AddressRoutes } from '../modules/Address/address.route';
import { AuthRoutes } from '../modules/Auth/auth.route';
import { BlogRoutes } from '../modules/Blog/blog.route';
import { BrandRoutes } from '../modules/Brand/brand.route';
import { CartRoutes } from '../modules/Cart/cart.route';
import { CategoryRoutes } from '../modules/Category/category.route';
import { ContactRoutes } from '../modules/Contact/contact.route';
import { CouponRoutes } from '../modules/Coupon/coupon.route';
import { NewsletterRoutes } from '../modules/Newsletter/newsletter.route';
import { OrderRoutes } from '../modules/Order/order.route';
import { PaymentRoutes } from '../modules/Payment/payment.route';
import { ProductRoutes } from '../modules/Product/product.route';
import { ReviewRoutes } from '../modules/Review/review.route';
import { StorefrontRoutes } from '../modules/Storefront/storefront.route';
import { UploadRoutes } from '../modules/Upload/upload.route';
import { UserRoutes } from '../modules/user/user.route';
import { VendorRoutes } from '../modules/Vendor/vendor.route';
import { WishlistRoutes } from '../modules/Wishlist/wishlist.route';

const router = Router();

const moduleRoutes = [
  { path: '/auth', route: AuthRoutes },
  { path: '/users', route: UserRoutes },
  { path: '/vendors', route: VendorRoutes },
  { path: '/addresses', route: AddressRoutes },
  { path: '/upload', route: UploadRoutes },
  { path: '/categories', route: CategoryRoutes },
  { path: '/brands', route: BrandRoutes },
  { path: '/products', route: ProductRoutes },
  { path: '/storefront', route: StorefrontRoutes },
  { path: '/cart', route: CartRoutes },
  { path: '/wishlist', route: WishlistRoutes },
  { path: '/coupons', route: CouponRoutes },
  { path: '/orders', route: OrderRoutes },
  { path: '/payment', route: PaymentRoutes },
  { path: '/reviews', route: ReviewRoutes },
  { path: '/blogs', route: BlogRoutes },
  { path: '/contact', route: ContactRoutes },
  { path: '/newsletter', route: NewsletterRoutes },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
