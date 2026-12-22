import React from 'react'
import PropTypes from "prop-types"

function ActivityLog({ username, loginCount }) {
    return(
        <div>
            <h2>User Activity Log</h2>
            <p>User Name: {username}</p>
            <p>Login Count: {loginCount}</p>
        </div>
    )
}
ActivityLog.propTypes={
    username: PropTypes.string.isRequired,
    loginCount: PropTypes.number
}


export default ActivityLog