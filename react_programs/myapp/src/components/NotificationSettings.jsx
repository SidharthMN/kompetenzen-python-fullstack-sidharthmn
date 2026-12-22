import React from "react";

function NotificationSettings({email,sms}){
    return(
        <div>
            <h2>Notification Settings</h2>
            <p>Email Notifications :{email}</p>
            <p>SMS Notification</p>
        </div>
    )
}

export default NotificationSettings