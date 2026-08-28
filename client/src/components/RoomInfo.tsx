import type { Room } from "../types/chat";

interface RoomInfoProps {
room: Room;
userCount: number;
}

function RoomInfo({
room,
userCount,
}: RoomInfoProps) {
    return ( 
        <div className="chat-room-info"> <h2 className="h4 mb-1">
        # {room} </h2>

        <p className="text-muted mb-0">
            {userCount === 1
            ? "1 member online"
            : `${userCount} members online`}
        </p>
        </div>

    );
}

export default RoomInfo;
