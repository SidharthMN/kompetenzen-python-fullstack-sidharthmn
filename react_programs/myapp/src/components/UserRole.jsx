import React from "react";

function UserRole(props){
    return(
        <div>
            <h3>User Role</h3>
            <p>UserName: {props.username} </p>
            <p>Role : {props.roleLog}</p>
        </div>
    )
}
export default UserRole