import React from 'react'

function Greeting() {
    function sayHello(name){
        alert(`Hello ${name}`)
    }
  return (
    <div>
        <button onClick ={()=>sayHello("Sidharth")} style = {{
            backgroundColor:"blue",
            color:"white",
            padding:"10px 20px",
            border:"none",
            borderRadius:"6px",
            fontSize : "16px",
            cursor : "pointer"

        }}>Greet Sidharth</button>
        <button onClick ={()=>sayHello("Abhianand")} style = {{
            backgroundColor:"red",
            color:"white",
            padding:"10px 20px",
            border:"none",
            borderRadius:"6px",
            fontSize : "16px",
            cursor : "pointer"

        }}>Greet Abhinand</button>

        
    </div>
  )
}

export default Greeting
