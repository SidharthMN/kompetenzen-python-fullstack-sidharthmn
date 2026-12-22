import React, { Component } from 'react'

export default class GreetingClassComponent extends Component {
    state={name:"Sidxoid"}

    showName=()=>{
        alert("Hello "+this.state.name)
    }
  render() {
    return (
      <button onClick={this.showName}>Show Name</button>
    )
  }
}
