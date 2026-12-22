import express from 'express';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import { USER_ROLE } from './user.constant';
import { UserControllers } from './user.controller';
import { UserValidation } from './user.validation';

const router = express.Router();

router.get(
  '/me',
  auth(USER_ROLE.user, USER_ROLE.vendor, USER_ROLE.admin),
  UserControllers.getMe,
);

router.patch(
  '/me',
  auth(USER_ROLE.user, USER_ROLE.vendor, USER_ROLE.admin),
  validateRequest(UserValidation.updateProfileValidationSchema),
  UserControllers.updateMyProfile,
);

router.post(
  '/logout-all',
  auth(USER_ROLE.user, USER_ROLE.vendor, USER_ROLE.admin),
  UserControllers.logoutAll,
);

router.delete(
  '/me',
  auth(USER_ROLE.user, USER_ROLE.vendor, USER_ROLE.admin),
  UserControllers.deleteMe,
);

router.get('/', auth(USER_ROLE.admin), UserControllers.getAllUsers);

router.get('/:id', auth(USER_ROLE.admin), UserControllers.getSingleUser);

router.patch(
  '/:id/status',
  auth(USER_ROLE.admin),
  validateRequest(UserValidation.changeStatusValidationSchema),
  UserControllers.changeStatus,
);

router.patch(
  '/:id/role',
  auth(USER_ROLE.admin),
  validateRequest(UserValidation.changeRoleValidationSchema),
  UserControllers.changeRole,
);

export const UserRoutes = router;
