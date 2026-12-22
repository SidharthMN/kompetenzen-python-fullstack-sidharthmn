import React, { useEffect, useState } from 'react'


function AsyncAwaitFetchExample() {
    const [comments,setComments] = useState([])
    useEffect(()=>{
        const fetchData = async()=>{
            try{
                let response = await fetch('https://jsonplaceholder.typicode.com/comments');
                let result = await response.json();
                setComments(result)
            }
            catch(error){
                console.error("Error : ",error)
            }

        }
        fetchData();
    },[]) 
    
  return (
    <div>
      <h2>Async Await Example</h2>
      <p>Loaded {comments.length} comments.</p>
      
    </div>
  )
}

export default AsyncAwaitFetchExample
