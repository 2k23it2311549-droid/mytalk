import { axiosInstance } from "../lib/axios";
import { create } from "zustand";
import toast from "react-hot-toast";

export const usePeoples = create((set) => ({
    followers: [],
    allusers: [],
    isLoadingFollowers: true,
    isLoadingAllUsers: true,
    pendingrequestUsers: [],
    isLoadingPendingRequest: true,
    sendingRequestUsers: [],
    isLoadingSendingRequest: true,

    fetchFollowers: async () => {
        try {
            set({ isLoadingFollowers: true });
            const res = await axiosInstance.get('/message/followers');
            const followersArray = res.data.followers || [];
            set({ followers: followersArray });
        } catch (error) {
            set({ followers: [] });
            console.log(error);
        } finally {
            set({ isLoadingFollowers: false });
        }
    },

    fetchAllUsers: async (search) => {
        try {
            set({ isLoadingAllUsers: true });
            const res = await axiosInstance.get('/message/alluser', { params: { search } });
            set({ allusers: res.data.alluser });
        } catch (error) {
            set({ allusers: [] });
            console.log(error);
        } finally {
            set({ isLoadingAllUsers: false });
        }
    },

    fetchPendingRequest: async () => {
        try {
            set({ isLoadingPendingRequest: true });
            const res = await axiosInstance.get('/follower/get-pendingrequestuser');
            set({ pendingrequestUsers: res.data.pendingrequest });
        } catch (error) {
            set({ pendingrequestUsers: [] });
            console.log(error);
        } finally {
            set({ isLoadingPendingRequest: false });
        }
    },

    fetchSendingRequest: async () => {
        try {
            set({ isLoadingSendingRequest: true });
            const res = await axiosInstance.get('/follower/get-sendingrequestuser');
            set({ sendingRequestUsers: res.data.sendingrequest });
        } catch (error) {
            set({ sendingRequestUsers: [] });
            console.log(error);
        } finally {
            set({ isLoadingSendingRequest: false });
        }
    },
    sendFollowRequest: async (reciverId) => {
        try {
            const res = await axiosInstance.post('/follower/send-request', { usersendrequestId: reciverId });
            if (res.status === 200) {
                usePeoples.getState().fetchSendingRequest();
                toast.success(
                    "Request sent successfully"
                )
            }
            else {
                toast.error(
                    "Request already sent or try again"
                )
            }

        } catch (error) {
            console.log(error);
        }
    },
    acceptFollowRequest: async (userId) => {
        try {
            const res = await axiosInstance.post('/follower/accept-request', { acceptrequestId: userId });
            if (res.status === 200) {
                usePeoples.getState().fetchPendingRequest();
                toast.success(
                    "Request accepted successfully"
                )
            }
            else {
                toast.error(
                    "Request already accepted or try again"
                )
            }

        } catch (error) {
            console.log(error);
        }
    },
    rejectFollowRequest: async (userId) => {
        try {
            const res = await axiosInstance.post('/follower/reject-request', { rejectrequestId: userId });
            if (res.status === 200) {
                // Refresh all relevant lists for real-time sync
                usePeoples.getState().fetchPendingRequest();
                usePeoples.getState().fetchSendingRequest();
                usePeoples.getState().fetchFollowers();
                toast.success(
                    "Request rejected successfully"
                )
            }
            else {
                toast.error(
                    "Request already rejected or try again"
                )
            }
            console.log(res.data.message);
        } catch (error) {
            console.log(error);
        }
    },

})
);