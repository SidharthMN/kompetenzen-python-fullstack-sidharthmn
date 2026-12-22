import React from 'react'
import {useLocation , useParams , useSearchParams} from 'react-router-dom'

function User() {
    const{id} = useParams()
    const location =- useLocation();
    const [searchParams] = useSearchParams();
    const name = searchParams.get("name")

  return (
    <div>
      <h2>User Data</h2>
      <p>User ID : {id}</p>
      <p>Current Path : {location.pathname}</p>
      <p>Name : {name}</p>
    </div>
  )
}

export default User
