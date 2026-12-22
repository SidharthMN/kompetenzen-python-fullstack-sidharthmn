import ActivityLog from './ActivityLog'

function UserActivity() {
    return (
        <div>
            <h2>User Activity</h2>
            <ActivityLog username="Shajan" loginCount={12}/>
        </div>
    )
}
export default UserActivity