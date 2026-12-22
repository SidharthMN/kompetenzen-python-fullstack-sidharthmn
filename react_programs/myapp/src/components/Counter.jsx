import React, { useState } from 'react'
function Counter() {
    const [count,setCount]=useState(0);
    return (
            <div>
            <h2>Counter using React : {count}</h2>
            <button onClick={()=>setCount(count+1)}>Increment</button>
            </div>
    )
}
export default Counter
// const[state,setState]=useState(initialState);
// number,string,boolean,array,object,null-these can be inital state values
// for example :-0 ,'',[],{},null,true