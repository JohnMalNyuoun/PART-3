import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import './App.css'

const initials = (name) => {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase()
}

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notification, setNotification] = useState(null)
  const [openMenuId, setOpenMenuId] = useState(null)
  const menuRef = useRef(null)

  const showNotification = (message, type = 'error') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 5000)
  }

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

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredPersons = persons.filter((person) =>
    person.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const addName = (event) => {
    event.preventDefault()

    const trimmedName = newName.trim()
    const trimmedNumber = newNumber.trim()

    if (!trimmedName || !trimmedNumber) {
      showNotification('Please enter both name and number')
      return
    }

    if (trimmedName.length < 5) {
      showNotification('Name must be at least 5 characters long')
      return
    }

    const existingPerson = persons.find(p => p.name.toLowerCase() === trimmedName.toLowerCase())

    if (existingPerson) {
      if (window.confirm(`${trimmedName} is already in the phonebook. Replace the old number with a new one?`)) {
        axios
          .put(`/api/persons/${existingPerson.id}`, {
            name: existingPerson.name,
            number: trimmedNumber
          })
          .then((response) => {
            setPersons(persons.map(p => p.id === existingPerson.id ? response.data : p))
            setNewName('')
            setNewNumber('')
            setSearchTerm('')
          })
          .catch((err) => {
            console.error('Error updating person:', err)
            showNotification(err.response?.data?.error || 'Failed to update number.')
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
        showNotification(err.response?.data?.error || 'Failed to add person.')
      })
  }

  const deletePerson = (id, name) => {
    setOpenMenuId(null)
    if (window.confirm(`Delete ${name}?`)) {
      axios
        .delete(`/api/persons/${id}`)
        .then(() => {
          setPersons(persons.filter(p => p.id !== id))
        })
        .catch((err) => {
          console.error('Error deleting person:', err)
          showNotification('Failed to delete person.')
        })
    }
  }

  if (loading) {
    return (
      <div className="phone-app">
        <div className="phone-header"><h1>Phonebook</h1></div>
        <p className="status-msg">Loading...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="phone-app">
        <div className="phone-header"><h1>Phonebook</h1></div>
        <p className="status-msg" style={{ color: '#d32f2f' }}>{error}</p>
      </div>
    )
  }

  return (
    <div className="phone-app">
      <div className="phone-header">
        <h1>Phonebook</h1>
        <input
          className="search-box"
          placeholder="Search contacts"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      <h3 className="section-title">Add a new contact</h3>
      <form className="add-form" onSubmit={addName}>
        <input
          placeholder="Name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <input
          placeholder="Phone number"
          value={newNumber}
          onChange={(e) => setNewNumber(e.target.value)}
        />
        <button type="submit">Add Contact</button>
      </form>

      <h3 className="section-title">Contacts</h3>
      {filteredPersons.length === 0 ? (
        <div className="empty-state">No contacts found</div>
      ) : (
        <ul className="contact-list">
          {filteredPersons.map((person) => (
            <li key={person.id} className="contact-item">
              <div className="avatar">{initials(person.name)}</div>
              <div className="contact-info">
                <div className="contact-name">{person.name}</div>
                <div className="contact-number">{person.number}</div>
              </div>
              <div
                className="menu-wrapper"
                ref={openMenuId === person.id ? menuRef : null}
              >
                <button
                  className="dot-button"
                  aria-label="More options"
                  onClick={() =>
                    setOpenMenuId(openMenuId === person.id ? null : person.id)
                  }
                >
                  &#8942;
                </button>
                {openMenuId === person.id && (
                  <div className="dropdown">
                    <button onClick={() => deletePerson(person.id, person.name)}>
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default App
