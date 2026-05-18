const express = require('express')
const app = express()

let phonebook = [
    {
        id: 1,
        name: 'Arto Hellas',
        number: '040-123456'
    },
    {
        id: 2,
        name: 'Ada Lovelace',
        number: '39-44-5323523'
    },
    {
        id: 3,
        name: 'Dan Abramov',
        number: '12-43-234345'
    },
]


app.get('/api/info', (req, res) => {
    const time = new Date()
    res.send(`
        <p>Phonebook has info for ${phonebook.length} people</p>
        <p>${time}</p>
    `)
})
const PORT = 3001
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})