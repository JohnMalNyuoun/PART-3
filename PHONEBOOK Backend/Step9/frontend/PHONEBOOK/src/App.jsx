import { useState, useEffect } from 'react'
import axios from 'axios'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    axios
      .get('/api/persons')
      .then((response) => {
        setPersons(response.data)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error fetching data:', err)
        setError('Failed to fetch phonebook data. Make sure the backend is running on port 3001.')
        setLoading(false)
      })
  }, [])

  const filteredPersons = persons.filter((person) =>        // ← now a variable, not a function
    person.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const addName = (event) => {
    event.preventDefault()

    const trimmedName = newName.trim()
    const trimmedNumber = newNumber.trim()

    if (!trimmedName || !trimmedNumber) {
      alert('Please enter both name and number')
      return
    }

    const existing = persons.find((person) => person.name === trimmedName)
    if (existing) {
      if (window.confirm(`${trimmedName} is already added to phonebook, replace the old number with a new one?`)) {
        axios
          .put(`/api/persons/${existing.id}`, { name: trimmedName, number: trimmedNumber })
          .then((response) => {
            setPersons(persons.map(p => p.id === existing.id ? response.data : p))
            setNewName('')
            setNewNumber('')
          })
          .catch((err) => {
            console.error('Error updating person:', err)
            alert('Failed to update person. ' + (err.response?.data?.error || ''))
          })
      }
      return
    }

    axios
      .post('/api/persons', {
        name: trimmedName,
        number: trimmedNumber
      })
      .then((response) => {
        setPersons(persons.concat(response.data))
        setNewName('')
        setNewNumber('')
        setSearchTerm('')
      })
      .catch((err) => {
        console.error('Error adding person:', err)
        alert('Failed to add person. ' + (err.response?.data?.error || ''))
      })
  }

  const deletePerson = (id, name) => {
    if (window.confirm(`Delete ${name}?`)) {
      axios
        .delete(`/api/persons/${id}`)
        .then(() => {
          setPersons(persons.filter(p => p.id !== id))
        })
        .catch((err) => {
          console.error('Error deleting person:', err)
          alert('Failed to delete person.')
        })
    }
  }

  if (loading) return <div><h2>Phonebook</h2><p>Loading...</p></div>
  if (error) return <div><h2>Phonebook</h2><p style={{ color: 'red' }}>{error}</p></div>

  return (
    <div>
      <h2>Phonebook</h2>

      <div>
        search: <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      </div>

      <h3>Add a new person</h3>
      <form onSubmit={addName}>
        <div>
          name: <input value={newName} onChange={(e) => setNewName(e.target.value)} />
        </div>
        <div>
          number: <input value={newNumber} onChange={(e) => setNewNumber(e.target.value)} />
        </div>
        <div>
          <button type="submit">add</button>
        </div>
      </form>

      <h2>Numbers</h2>
      <ul>
        {filteredPersons.map((person) => (
          <li key={person.id}>
            {person.name} {person.number}
            <button onClick={() => deletePerson(person.id, person.name)}>delete</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App