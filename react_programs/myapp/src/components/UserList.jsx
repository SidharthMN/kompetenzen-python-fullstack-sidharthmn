import React from "react";
import UserRole from "./UserRole";

function UserList(){
    return(
        <div>
            <h2>User List</h2>
            <UserRole username="Sidharth" role="Admin" />
        </div>
    )
}
export default UserList