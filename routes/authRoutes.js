const express = require('express')
const { registrationController, verifyTokenController, loginController, refreshController, forgotPasswordController, resetPasswordController } = require('../controller/authController')
const router = express.Router()

/**
 * @swagger
 *  tags:
 *  - name: Auth
 *    description: Authentication APIs
*/

/**
 * @swagger
 * /auth/registration:
 *   post:
 *     summery: Use for register a new user
 *     tags: [Auth]
 *     requestBody:
 *        required: true
 *        content:
 *           application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  username:
 *                     type: string
 *                  email:
 *                      type: string
 *                  password:
 *                      type: string
 *                  confirmPassword:
 *                       type: string
 *     responses:
 *        200:
 *           description: Registration Successful. A verification mail is sent to provided email
*/

router.post('/registration', registrationController)

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summery: Use for login an user
 *     tags: [Auth]
 *     requestBody:
 *        required: true
 *        content:
 *           application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  email:
 *                      type: string
 *                  password:
 *                      type: string
 *                  confirmPassword:
 *                       type: string
 *     responses:
 *        200:
 *           description: Log in Successful
*/

router.post('/login', loginController)
router.get('/verify/:token', verifyTokenController)

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summery: Use for generate access token
 *     tags: [Auth]
 *     responses:
 *        200:
 *           description: Log in Successful
*/

router.post('/refresh', refreshController)
router.post('/forgot-password', forgotPasswordController)
router.post('/reset-password/:token', resetPasswordController)

module.exports = router