import React, { useEffect, useState } from 'react'
import axios from 'axios'

function AsyncAwaitAxiosExample() {
    const [users,setUsers] = useState([])
    const [loading,setLoading] = useState(true)
    const [error,setError] = useState('')

    const fetchUsers = async ()=>{
        try {
            const response = await axios.get("https://dummyjson.com/users")
            const filteredUsers = response.data.users.filter((user)=>user.company.department==="Engineering" && user.gender ==="female")
            setUsers(filteredUsers)
        } catch (error) {
            setError("Failed to fetch users. Please try again")
            console.log(error)
        } 
        finally{
            setLoading(false)
        }
    }
    useEffect(()=>{
        fetchUsers()
    },[])

  return (
    <div>
      <h1>Female Engineering Employees</h1>
      {loading && <h3>Loading Users...</h3>}
      {error && <h3>{error}</h3>}
      {!loading && !error && (
        users.length===0?(
            <h3>No users found</h3>
        ):(
            <table border="1" cellPadding="5">
                <thead>
                    <tr>
                        <th>Image</th>
                        <th>Name</th>
                        <th>City</th>
                        <th>Department</th>
                        <th>Gender</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        users.map((user)=>(
                            <tr key ={user.id}>
                                <td>
                                    <img src ={user.image}/>
                                </td>
                                <td>
                                    {user.firstName}{user.lastName}
                                </td>
                                <td>{user.address.city}</td>
                                <td>{user.company.department}</td>
                                <td>{user.gender}</td>
                            </tr>
                        ))
                    }
                </tbody>
            </table>
        )
      )
      }
    </div>
  )
}

export default AsyncAwaitAxiosExample
