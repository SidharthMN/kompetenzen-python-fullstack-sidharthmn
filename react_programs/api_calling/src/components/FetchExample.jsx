import React, { useEffect, useState } from 'react'

function FetchExample() {
    const [users,setUsers]= useState([]);
    useEffect(
        ()=>{
            fetch('https://jsonplaceholder.typicode.com/users')
            .then((response)=>response.json())
            .then((data)=>setUsers(data))
            .catch((error)=>console.error("Error",error))

        },[])
  return (
    <div>
      <h2>Users with Fetch API</h2>
      <ul>
        {
            users.map(user=><li key={user.id}>{user.name}-{user.username}-{user.email}</li>)
        }
      </ul>
    </div>
  )
}

export default FetchExample
