import React from 'react'

function SwitchExample(props) {
  switch(props.currentStatus){
    case "loading":
        return <h3> Loading...</h3>
    case "success":
        return <h3>Data Loaded Successfully </h3>
    case "error":
        return <p>Error Loading Data</p>
    default:
        return <p>Default</p>
  }
  
}

export default SwitchExample
