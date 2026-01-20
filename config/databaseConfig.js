const mongoose = require('mongoose')

const databaseConfig = () => {
    mongoose.connect(process.env.MONGO_URL).then(() => {
        console.log('Database Connected')
    }).catch(err => {
        console.log(err)
    })
}

module.exports = databaseConfig