import React,{useState} from 'react'

function ControlledForm() {
    const [name,setName]=useState("")
    const handleSubmit=(e)=>{
        alert(`Submitted Name : ${name}`)
        console.log(e.target.value)
        // e= event , e.target=ehich element triggered, e.target.value= value in the html triggered
    }
  return (
    <div>
    <form onSubmit={handleSubmit}>
        <input type="text" value={name} placeholder="Enter your name" onChange={(e)=>setName(e.target.value)}/>
        <button type="submit">Submit</button>
    </form>
    </div>
  )
}

export default ControlledForm
