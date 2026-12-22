import React from 'react'

function CounterUseEffect() {
    const [count,setCount] = useState(0)
        const buttonStyle1={
            padding:"10px 20px",
            margin:"10px",
            backgroundColor:"aliceblue",
            color:"black",
            cursor:"ponter",
            fontSize:"18px",
            borderRadius:"5px"
        }

        useEffect(()=>{
            console.log("count updated")
        })

  return (
    <div>
       <h1>Count : {count}</h1>
      <button style={buttonStyle1} onClick={()=>setCount(count+1)}>Increment</button>
      <br />
    </div>
  )
}

export default CounterUseEffect
