import { useState , useEffect } from "react"
import "./App.css"

function App() {
  const [username,setUsername] = useState("")
  const [email,setEmail] = useState("")
  const [city,setCity] = useState("")

  const [localUsers,setLocalUsers] = useState([])
  const [sessionUsers,setSessionUsers] = useState([])




  return (
    <div className="container">
      <h1>React Local Storage and Session Storage</h1>

      <div className="form">
        <input 
          type="text" 
          placeholder="Enter Username" 
          value={username} 
          onChange={(e)=>setUsername(e.target.value)}/>
        <input 
          type="email" 
          placeholder="Enter Email" 
          value={email} 
          onChange={(e)=>setEmail(e.target.value)}/>
        <input 
          type="text" 
          placeholder="Enter City" 
          value={city} 
          onChange={(e)=>setCity(e.target.value)}/>

        <button onClick={saveLocal}>Save Local Storage</button>

        <button onClick={saveSession}>Save Session Storage</button>

      </div>
      <div className="storage-container">
        <div className="storage-box">
          <h2>Local Storage</h2>
          <p>Total records: {localUsers.length}</p>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>City</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {
                localUsers.map((user)=>(
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.city}</td>
                    <td>
                      <button onClick={()=>deleteLocal(user.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
          <button onClick={clearLocal}>
            Clear Local Storage
          </button>
        </div>

        <div className="storage-box">
          <h2>Session Storage</h2>
          <p>Total records: {sessionUsers.length}</p>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>City</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {
                sessionUsers.map((user)=>(
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.city}</td>
                    <td>
                      <button onClick={()=>deleteSession(user.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
          <button onClick={clearSession}>
            Clear Session Storage
          </button>
        </div>
      </div>

    </div>
  )
}

export default App