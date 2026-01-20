const Todo = require("../model/todoModel")

const createTodoController = async (req, res) => {
    try {
        const { text } = req.body
        let mediaUrl = null
        let mediaType = null

        if (req.file) {
            mediaUrl = req.file.path
            if (req.file.mimetype.startsWith('image')) {
                mediaType = 'image'
            }
            if (req.file.mimetype.startsWith('video')) {
                mediaType = 'video'
            }
        }

        const todo = new Todo({
            userId: req.user.id,
            text,
            mediaUrl,
            mediaType
        })

        await todo.save()
        res.send({ message: 'Todo Created' })

    } catch (error) {
        console.log(error)
        res.send({ error: error.massage })
    }


}

const getAllTodoController = async (req, res) => {
    const todos = await Todo.find({ userId: req.user.id })
    res.send(todos)
}

const updateTodoController = async (req, res) => {
    try {
        const { text } = req.body
        const todo = await Todo.findOne({ _id: req.params.id, userId: req.user.id })
        if (!todo) {
            return res.send({ error: 'Todo not found' })
        }

        if (text) {
            todo.text = text
        }
        if (req.file) {
            todo.mediaUrl = req.file.path
            if (req.file.mimetype.startsWith('image')) {
                todo.mediaType = 'image'
            }
            if (req.file.mimetype.startsWith('video')) {
                todo.mediaType = 'video'
            }
        }
        await todo.save()
        res.send({ message: 'todo updated' })
    } catch (error) {
        res.send({ error: error.massage })
    }
}

const deleteTodoController = async (req, res) => {
    try {

        const targetedTodo = await Todo.findOneAndDelete({_id: req.params.id, userId: req.user.id})
    
        if (!targetedTodo) {
            return res.send({ error: 'todo not found' })
        }
        targetedTodo.save()

        // const todo = await Todo.findByIdAndDelete({ _id: req.params.id })
        // if (!todo) {
        //     return res.send({ error: 'todo not found' })
        // }
        // todo.save()
    
        res.send({ message: 'Todo Deleted' })
    } catch (error) {
        res.send({ error: error.massage })
    }
}

module.exports = { createTodoController, getAllTodoController, updateTodoController, deleteTodoController }