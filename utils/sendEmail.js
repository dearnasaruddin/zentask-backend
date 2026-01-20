const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

const sendEmail = async (username, email, verifyLink) => {

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: `${username}, please verify your email`,
        // html: `<h3>Click to verify your account: <a href='${verifyLink}'>Verify Mail</a></h3>`
        html: `<table align=center cellpadding=0 cellspacing=0 style=max-width:600px;background-color:#fff;margin-top:30px;border-radius:8px;overflow:hidden width=100%><tr><td style="background-color:#007bff;padding:30px 20px;color:#fff"align=center><h1 style=margin:0;font-size:24px>Confirm Your Email</h1><tr><td style="padding:30px 20px;color:#333"><p style="font-size:16px;line-height:1.6;margin:0 0 20px">Hello ${username},<p style=font-size:16px;line-height:1.6>Thank you for signing up for ZenTask! To complete your registration, please confirm your email address by clicking the button below.<div style="text-align:center;margin:30px 0"><a href=${verifyLink} style="background-color:#007bff;color:#fff;text-decoration:none;padding:14px 28px;border-radius:5px;display:inline-block;font-size:16px">Confirm Email</a></div><p style=font-size:14px;line-height:1.6;color:#555>If you did not create an account, no action is required. This link will expire in 24 hours.<tr><td style=background-color:#f5f5f5;text-align:center;padding:20px;font-size:12px;color:#999>© 2025 ZenTask. All rights reserved.</table>`,

    })

}
module.exports = sendEmail