import React from 'react'

function NullExample(props) {
    if(!props.warning){
        return null
    }
  return <h3>Something Went Wrong!!</h3>
}

export default NullExample
