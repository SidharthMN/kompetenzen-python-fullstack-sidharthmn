import React from 'react'
import { useNavigate } from 'react-router-dom';

function Home() {
    const navigate = useNavigate();
  return (
    <div>
      <h2>This is the Home page</h2>
      <button onClick={()=>navigate("/about")}>Back to about</button>
    </div>
  )
}

export default Home
