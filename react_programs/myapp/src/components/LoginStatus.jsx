import React from "react"

function LoginStatus (props) { 
    return (
    <div>
        <h3>User Login Status</h3> 
        <p>User Name: {props.username}</p>
        <p>Status: {props.status}</p>
    </div>
    )
}
LoginStatus.defaultProps={
    status:"offline"
}

export default LoginStatus