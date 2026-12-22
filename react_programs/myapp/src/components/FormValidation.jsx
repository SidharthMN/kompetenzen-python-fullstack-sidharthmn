import React , {useState}from 'react'

function FormValidation() {
    const [email,setEmail]=useState("")
    const[error,setError]=useState("")

    const handleSubmit= (e)=>{
        e.preventDefault()
        if(!email.includes("@")){
            setError("Invalid Email Address")
        }
        else{
            setError("")
            alert(`Submitted Email : ${email}`)
        }
    }
  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder='Enter your email'/>
        <button type="submit">Submit</button>
        {error && <p style ={{color:"red"}}>{error}</p>}
      </form>
    </div>
  )
}

export default FormValidation
