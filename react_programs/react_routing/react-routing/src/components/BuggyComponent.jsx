import React , {useState} from 'react'

function BuggyComponent() {
    const[crash,setCrash]=useState(false);
    if (crash){
        throw new Error("Application Crashed")
    }
  return (
    <div>
      <button onClick={()=>setCrash(true)}>Crash Application</button>
    </div>
  )
}

export default BuggyComponent
