interface OnlineUsersProps {
users: string[];
currentUsername: string;
}

function OnlineUsers({
users,
currentUsername,
}: OnlineUsersProps) {
return ( 
        <div className="online-users"> <div className="online-users-header">
        Online — {users.length} </div>

        <div className="online-users-list">
            {users.map((user) => (
            <div key={user} className="online-user">
                <span className="online-dot" />

                <span>
                {user}
                {user === currentUsername && " (You)"}
                </span>
            </div>
            ))}
        </div>
        </div>

    );
}

export default OnlineUsers;
