import type { Room } from "../types/chat";

interface RoomSwitcherProps {
    rooms: Room[];
    activeRoom: Room;
    disabled: boolean;
    onRoomChange: (room: Room) => void;
}

function RoomSwitcher({
    rooms,
    activeRoom,
    disabled,
    onRoomChange,
}: RoomSwitcherProps) {
    return ( 
        <div className="room-switcher">
            {rooms.map((room) => (
            <button
            key={room}
            type="button"
            className={`room-button ${
                        room === activeRoom ? "active-room" : ""
                    }`}
            onClick={() => onRoomChange(room)}
            disabled={disabled}
            >
            # {room} </button>
            ))} 
        </div>
    );
}

export default RoomSwitcher;
