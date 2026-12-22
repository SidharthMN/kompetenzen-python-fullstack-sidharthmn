import React from 'react'
import {useNavigate} from 'react-router-dom'

function About() {
    const navigate = useNavigate();
  return (
    
    <div>
      <h2>This is the about page.</h2>
      <button onClick={()=>navigate("/home")}>Go to Home Page</button>
      <button onClick={()=>navigate("/contact")}>Go too Contact Page</button>
    </div>
  )
}

export default About
