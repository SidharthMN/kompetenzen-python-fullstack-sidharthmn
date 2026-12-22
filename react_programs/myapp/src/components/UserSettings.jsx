import React from 'react'
import NotificationSettings from './NotificationSettings'

function UserSettings() {
    return ( 
    <div>
        <h2>User Settings</h2>
        <NotificationSettings emailNotification="enabled" smsNotification="disabled"/>
    </div>
    )
}

export default UserSettings