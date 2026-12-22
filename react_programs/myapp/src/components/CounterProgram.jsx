import React ,{useState} from 'react'
function CounterProgram() {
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

    const buttonStyle2={
        padding:"10px 20px",
        margin:"10px",
        backgroundColor:"orange",
        color:"white",
        cursor:"ponter",
        fontSize:"18px",
        borderRadius:"5px"
    }

    const buttonStyle3={
        padding:"10px 20px",
        margin:"10px",
        backgroundColor:"red",
        color:"black",
        cursor:"ponter",
        fontSize:"18px",
        borderRadius:"5px"
    }

  return (
    <div>
        <h1>Count : {count}</h1>
      <button style={buttonStyle1} onClick={()=>setCount(count+1)}>Increment</button>
      <br />
      <button style={buttonStyle2} onClick={()=>{
        if (count>0){
          setCount(count-1)
        }
      }}>Decrement</button>
      <br />

      <button style={buttonStyle3} onClick={()=>setCount(0)}>Reset</button>
    </div>
  )
}

export default CounterProgram
