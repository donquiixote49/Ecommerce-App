import {Router } from "express"
import * as orderService from "./order.service.js"
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js"
import isAuthenticated from "../../middlewares/auth.middleware.js"
import isAuthorized from "../../middlewares/authorization.middleware.js"
import { roles } from "../../DB/models/user.model.js"
const router = Router()

router.post("/createOrder",
    asyncHandler(isAuthenticated),
    isAuthorized(roles.user),
    orderService.createOrder)





export default router