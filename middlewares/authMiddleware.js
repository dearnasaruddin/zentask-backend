const jwt = require('jsonwebtoken')

const authMiddleware = (req, res, next) => {
    const header = req.headers?.authorization
    if (!header) {
        return res.send({ error: 'You are not authorized' })
    }
    const token = header.split(' ')[1]

    jwt.verify(token, process.env.ACCESS_SECRET, (err, decode) => {
        if (err) {
            return res.send({ error: 'You are not authorized' })
        }
        req.user = decode
        next()
    })

}

module.exports = authMiddleware