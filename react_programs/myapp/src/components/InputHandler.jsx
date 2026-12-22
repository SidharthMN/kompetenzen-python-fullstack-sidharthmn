import React , {useState} from 'react'

function InputHandler() {
    const [name,setName]=useState("")
  return (
    <div>
      <input type="text" value={name} placeholder='Enter your name' onChange={(e)=>setName(e.target.value)} />
      <p>Name : {name} </p>
    </div>
  )
}

export default InputHandler
