import React, { useEffect, useState } from 'react'
import axios from 'axios'

function AxiosExample() {
    const [posts,setPosts]=useState([])
    useEffect(()=>{
        axios.get('https://jsonplaceholder.typicode.com/posts')
        .then(response=>setPosts(response.data))
        .catch(error=>console.log("Error",error))
    },[])

  return (
    <div>
      <h2>Axios Example</h2>
      <ul>
        {
            posts.slice(0,10).map(post=>
            <li key={post.id}>
                {post.id}-{post.title}
            </li>)
        }
      </ul>
    </div>
  )
}

export default AxiosExample
