const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const User = require('../model/userModel')
const Queue = require('bull')
const sendEmail = require('../utils/sendEmail')


const emailQueue = new Queue('email', {
    redis: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT,
        username: 'default',
        password: process.env.REDIS_PASSWORD,
    }
})


const generateAccessToken = (user) => {
    return jwt.sign({ id: user._id }, process.env.ACCESS_SECRET, { expiresIn: '15m' })
}
const generateRefreshToken = (user) => {
    return jwt.sign({ id: user._id }, process.env.REFRESH_SECRET, { expiresIn: '365d' })
}





const registrationController = async (req, res) => {
    const { username, email, password, confirmPassword } = req.body

    // =========== validation ============
    let errors = {}
    let pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

    if (!username) {
        errors.username = 'UserName is required'
    }
    if (!email) {
        errors.email = 'email is required'
    }
    if (!pattern.test(email)) {
        errors.email = 'enter a valid email'
    }
    if (!password) {
        errors.password = 'password is required'
    }
    if (password != confirmPassword) {
        errors.confirmPassword = 'confirm password does not matched'
    }
    if (!confirmPassword) {
        errors.confirmPassword = 'confirm password is required'
    }


    if (errors.username || errors.email || errors.password || errors.confirmPassword) {
        return res.send({ errors })
    }

    const userExist = await User.findOne({ email: email })
    if (userExist) {
        return res.send({ error: `${email} is already exist` })
    }

    const hashed = await bcrypt.hash(password, 10)

    const user = new User({
        username,
        email,
        password: hashed,
        isVerified: false
    })

    try {
        await user.save()
        const verificationToken = jwt.sign({ id: user._id }, process.env.ACCESS_SECRET, { expiresIn: '1d' })
        const verifyLink = `${process.env.CLIENT_URL}/verify/${verificationToken}`

        await emailQueue.add('verifyEmail', { username: user.username, email: user.email, verifyLink: verifyLink }, {
            attempts: 5,
            backoff: 5000,
            removeOnComplete: true
        })
        res.send(`Registration Successful. A verification mail is sent to ${user.email}`)
    } catch (error) {
        console.log(error)
    }

}





const verifyTokenController = async (req, res) => {
    let { token } = req.params

    try {
        const decoded = jwt.verify(token, process.env.ACCESS_SECRET)
        const userExist = await User.findById(decoded.id)
        if (!userExist) {
            return res.send({ error: 'invalid token or expired' })
        }
        userExist.isVerified = true
        userExist.save()
        res.send({ message: 'Email verification successful' })
    } catch (error) {
        console.log(error)
        // res.send({ error: 'invalid token or expired' })
    }

}






const loginController = async (req, res) => {
    const { email, password } = req.body

    // ============ Frontend validation ============
    let errors = {}
    let pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

    if (!pattern.test(email)) {
        errors.email = 'enter a valid email'
    }
    if (!email) {
        errors.email = 'email is required'
    }
    if (!password) {
        errors.password = 'password is required'
    }

    if (errors.email || errors.password) {
        res.send({ errors })
    }

    const userExist = await User.findOne({ email: email })
    if (!userExist) {
        return res.send({ error: 'Invalid Credential' })
    }
    if (!userExist.isVerified) {
        return res.send({ error: 'Please verify your email to login' })
    }

    const isPassMatch = await bcrypt.compare(password, userExist.password)
    if (!isPassMatch) {
        return res.send({ error: 'Invalid Credential' })
    }
    const accessToken = generateAccessToken(userExist)
    const refreshToken = generateRefreshToken(userExist)
    userExist.refreshToken = refreshToken
    await userExist.save()

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: 'strict',
        maxAge: 365 * 24 * 60 * 60 * 1000
    })
    res.send({
        message: 'Log in Successful',
        accessToken: accessToken,
        username: userExist.username,
        email: userExist.email
    })
}





const refreshController = async (req, res) => {
    const token = req.cookie.refreshToken
    if (!token) {
        return res.send({ error: 'No token found' })
    }
    const userExist = await User.findOne({ refreshToken: token })
    if (!userExist) {
        return res.send({ error: 'Invalid Token' })
    }
    jwt.verify(token, process.env.REFRESH_SECRET, (err, decoded) => {
        if (err) {
            return res.send({ error: 'Invalid Token' })
        }
        const accessToken = generateAccessToken(userExist)
        res.send({ accessToken })
    })
}





const forgotPasswordController = async (req, res) => {
    const { email } = req.body
    try {
        const userExist = await User.findOne({ email: email })
        if (!userExist) {
            return res.send({ error: 'User not found' })
        }

        const resetToken = jwt.sign({ id: userExist._id }, process.env.ACCESS_SECRET, { expiresIn: '15m' })
        const resetLink = `${process.env.CLIENT_URL}/reset-password/${resetToken}`
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: userExist.email,
            subject: `Reset Your Password`,
            html: `<table align=center cellpadding=0 cellspacing=0 style=max-width:600px;background-color:#fff;margin-top:30px;border-radius:8px;overflow:hidden width=100%><tr><td style="background-color:#007bff;padding:30px 20px;color:#fff"align=center><h1 style=margin:0;font-size:24px>Reset Your Password</h1><tr><td style="padding:30px 20px;color:#333"><p style="font-size:16px;line-height:1.6;margin:0 0 20px">Hello ${userExist?.username},<p style=font-size:16px;line-height:1.6>Thank you for requesting for reset password! To reset your password, please click the button below.<div style="text-align:center;margin:30px 0"><a href=${resetLink} style="background-color:#007bff;color:#fff;text-decoration:none;padding:14px 28px;border-radius:5px;display:inline-block;font-size:16px">Reset Password</a></div><p style=font-size:14px;line-height:1.6;color:#555>If you did not request to reset password, no action is required. This link will expire in 15 minutes.<tr><td style=background-color:#f5f5f5;text-align:center;padding:20px;font-size:12px;color:#999>© 2025 ZenTask. All rights reserved.</table>`,
            // html: `<h3>Click to Reset Password <a href='${resetLink}'>Verify mail</a></h3>`
        })
        res.send({ message: 'Please check your email for reset password' })
    } catch (err) {
        console.log(err)
    }
}




const resetPasswordController = async (req, res) => {
    const { token } = req.params
    const { newPassword, confirmNewPassword } = req.body
    try {
        const decoded = jwt.verify(token, process.env.ACCESS_SECRET)
        const userExist = await User.findById({ _id: decoded.id })
        // const userExist = await User.findById(decoded.id)
        if (!userExist) {
            return res.send({ error: 'Invalid token' })
        }
        if (newPassword == confirmNewPassword) {
            userExist.password = await bcrypt.hash(newPassword, 10)
            await userExist.save()
            res.send({ message: 'Password reset successful' })
        } else {
            res.send({ error: 'New Password & Confirm New Password must be same' })
        }
    } catch (err) {
        res.send({ error: 'Invalid token or expired' })
        console.log(err)
    }
}

emailQueue.process('verifyEmail', async (job) => {
    try {
        sendEmail(job.data.username, job.data.email, job.data.verifyLink)
    } catch (error) {
        console.log('email failed', error)
    }
})

module.exports = { registrationController, verifyTokenController, loginController, refreshController, forgotPasswordController, resetPasswordController }