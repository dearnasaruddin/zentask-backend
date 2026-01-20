const express = require('express')
const multer = require('multer')
const cloudinary = require('../config/cloudinaryConfig')
const {CloudinaryStorage}= require('multer-storage-cloudinary')
const { createTodoController, getAllTodoController, updateTodoController, deleteTodoController } = require('../controller/todoController')
const authMiddleware = require('../middlewares/authMiddleware')
const router = express.Router()

// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, './uploads')
//   },
//   filename: function (req, file, cb) {
//     const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
//     cb(null, uniqueSuffix + '-' + file.originalname)
//     // const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
//     // cb(null, file.fieldname + '-' + uniqueSuffix)
//   }
// })

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params:{
    folder: 'todo',
    resource_type: 'auto',
    allowed_formats: ['jpeg', 'png', 'jpg', 'mp4', 'mov']
  }
})

const upload = multer({ storage: storage })

/**
*  @swagger
*  tags:
*  - name: Todo
*    description: Todo APIs
*
*/

router.post('/create', authMiddleware, upload.single('avatar'), createTodoController)
router.get('/getall', authMiddleware, getAllTodoController)
router.put('/update/:id', authMiddleware, upload.single('avatar'), updateTodoController)
router.delete('/delete/:id', authMiddleware, deleteTodoController)

module.exports = router