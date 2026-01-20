const dotenv = require('dotenv').config()
const cors = require('cors')
const express = require('express')
const mongoose = require('mongoose')
const swaggerUi = require('swagger-ui-express')
const swaggerJsdoc = require('swagger-jsdoc')
const databaseConfig = require('./config/databaseConfig')
const authRoutes = require('./routes/authRoutes')
const todoRoutes = require('./routes/todoRoutes')

const app = express()
const port = process.env.PORT || 8000

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}))
app.use(express.json())
app.use('/uploads', express.static('uploads'))

const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info:{
            title: 'ZenTask',
            version: '1.0.0',
            description: 'A fullstack todo app'
        },
        servers: [
            {
                url: `${process.env.SERVER_URL}/api`
            }
        ]
    },
    apis: ['./routes/*.js']
}

const swaggerSpec = swaggerJsdoc(swaggerOptions)
app.use('/api-docs',swaggerUi.serve,swaggerUi.setup(swaggerSpec))

app.use('/api/auth', authRoutes)
app.use('/api/todo', todoRoutes)

databaseConfig()




app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
})