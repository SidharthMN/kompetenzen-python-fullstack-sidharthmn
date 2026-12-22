import React, { useRef } from 'react'

function UncontrolledForm() {
    const inputRef=useRef();
    const handleSubmit=(e)=>{
        e.preventDefault()
        alert(`submitted name " ${inputRef.current.value}`)
        // e= event , e.target=ehich element triggered, e.target.value= value in the html triggered
    }
  return (
    <div>
        <form onSubmit={handleSubmit}>
            <input type="text" ref={inputRef} placeholder='Enter your name' />
            <button type= "submit">Submit</button>
        </form>
    </div>
  )
}

export default UncontrolledForm
