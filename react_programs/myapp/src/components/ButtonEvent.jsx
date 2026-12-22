import React from "react";

function ButtonEvent(){
    
    function handleClick(event){
        alert("Button Clicked")
        console.log(event.type)
    } 
    return(
        <div>
            <h1>
                ButtonEvent
            </h1>
            <button onClick={handleClick}>Click Me</button>
        </div>
    )
}

export default ButtonEvent