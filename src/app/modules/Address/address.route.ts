import express from 'express';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import { USER_ROLE } from '../user/user.constant';
import { AddressControllers } from './address.controller';
import { AddressValidation } from './address.validation';

const router = express.Router();

router.get(
  '/my',
  auth(USER_ROLE.user, USER_ROLE.admin),
  AddressControllers.getMyAddresses,
);

router.post(
  '/',
  auth(USER_ROLE.user, USER_ROLE.admin),
  validateRequest(AddressValidation.createAddressValidationSchema),
  AddressControllers.createAddress,
);

router.patch(
  '/:id',
  auth(USER_ROLE.user, USER_ROLE.admin),
  validateRequest(AddressValidation.updateAddressValidationSchema),
  AddressControllers.updateAddress,
);

router.patch(
  '/:id/default',
  auth(USER_ROLE.user, USER_ROLE.admin),
  AddressControllers.setDefaultAddress,
);

router.delete(
  '/:id',
  auth(USER_ROLE.user, USER_ROLE.admin),
  AddressControllers.deleteAddress,
);

export const AddressRoutes = router;
