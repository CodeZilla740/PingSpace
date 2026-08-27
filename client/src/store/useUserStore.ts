import { create } from "zustand";
import type { Room } from "../types/chat";

type UserStore = {
  username: string;
  activeRoom: Room | "";

  setUsername: (username: string) => void;
  setActiveRoom: (room: Room) => void;

  resetUser: () => void;
};

export const useUserStore = create<UserStore>((set) => ({
  username: "",
  activeRoom: "",

  resetUser: () => set({ username: "", activeRoom: "" }),

  setUsername: (username) => set({ username }),

  setActiveRoom: (room) => set({ activeRoom: room }),
}));