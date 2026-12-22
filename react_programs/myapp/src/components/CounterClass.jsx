import React, { Component } from "react";

class CounterClass extends Component{
    constructor(){
        super();
        this.state={count:0}
    }
    increaseCount = () =>{
        this.setState({count:this.state.count+1})
    }
    render(){
        return(
            <div>
                <h2>Class Component Counter : {this.state.count}</h2>
                <button onClick={this.increaseCount}>Increment</button>
            </div>
        )
    }
}
 
export default CounterClass