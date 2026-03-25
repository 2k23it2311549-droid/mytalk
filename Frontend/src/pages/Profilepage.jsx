import React, { useEffect, useState } from 'react';
import { useAuth } from '../StoreValues/useAuth.Store';
import { usePeoples } from '../StoreValues/peoples.store';
import { Camera, Mail, User, Check, X, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';
import avatar from '../assets/avatar-default-symbolic.svg';
import { motion } from 'framer-motion';

const ProfilePage = () => {
  const { authuser, updateProfile, isUpdateProfile } = useAuth();
  const {
    followers,
    pendingrequestUsers,
    sendingRequestUsers,
    fetchFollowers,
    fetchPendingRequest,
    fetchSendingRequest,
    acceptFollowRequest,
    rejectFollowRequest,
  } = usePeoples();

  const [selectedImg, setSelectedImg] = useState(null);
  const [name, setName] = useState(authuser?.name || '');
  const [bio, setBio] = useState(authuser?.bio || '');

  useEffect(() => {
    fetchFollowers();
    fetchPendingRequest();
    fetchSendingRequest();
  }, []);

  const handleUpdateProfileImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => setSelectedImg(reader.result);
    toast.success('Image selected. Click "Update Profile" to save.');
  };

  const handleFullProfileUpdate = async () => {
    if (!name && !selectedImg) return toast.error("Nothing to update");
    try {
      await updateProfile({
        name: name !== authuser.name ? name : undefined,
        bio: bio !== authuser.bio ? bio : undefined,
        profilePicture: selectedImg && selectedImg.trim() !== authuser.profilePicture ? selectedImg : undefined,
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <motion.div
      className="flex flex-col md:flex-row justify-center items-start px-4 pt-24 pb-4 gap-4 min-h-screen bg-dark-950"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Left Side - Profile */}
      <div className="w-full md:w-1/2 max-w-xl card p-6 space-y-6">
        {/* Gradient header bar */}
        <div className="h-1.5 w-full rounded-full gradient-bg -mt-2 mb-2" />

        <div className="text-center">
          <h1 className="text-2xl font-bold gradient-text">Profile</h1>
          <p className="text-sm text-text-muted mt-1">Your profile information</p>
        </div>

        {/* Avatar Upload */}
        <div
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith("image/")) {
              const reader = new FileReader();
              reader.readAsDataURL(file);
              reader.onload = () => setSelectedImg(reader.result);
              toast.success("Image dropped. Click 'Update Profile' to save.");
            }
          }}
          onDragOver={(e) => e.preventDefault()}
          className="relative w-32 h-32 rounded-full overflow-hidden mx-auto group"
          style={{ boxShadow: '0 0 0 3px #1e293b, 0 0 20px rgba(139,92,246,0.2)' }}
        >
          <img src={selectedImg || authuser.profilePicture || avatar} alt="Profile" className="object-cover w-full h-full" />
          <label
            htmlFor="avatar-upload"
            className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity duration-200"
          >
            <Camera className="w-6 h-6 text-white" />
            <input type="file" id="avatar-upload" className="hidden" accept="image/*" onChange={handleUpdateProfileImage} disabled={isUpdateProfile} />
          </label>
        </div>

        <p className="text-center text-xs text-text-muted">Click camera or drag & drop to upload photo</p>

        {/* Form */}
        <div className="space-y-4">
          <div>
            <label className="text-sm text-text-secondary flex items-center gap-2 mb-1.5">
              <User className="w-4 h-4" /> Full Name
            </label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                   className="input-field" disabled={isUpdateProfile} />
          </div>
          <div>
            <label className="text-sm text-text-secondary flex items-center gap-2 mb-1.5">
              <FileText className="w-4 h-4" /> Bio / Status
            </label>
            <input type="text" value={bio} onChange={(e) => setBio(e.target.value)}
                   className="input-field" disabled={isUpdateProfile} 
                   placeholder="Hey there! I am using myTalk." maxLength={150} />
          </div>
          <div>
            <label className="text-sm text-text-secondary flex items-center gap-2 mb-1.5">
              <Mail className="w-4 h-4" /> Email Address
            </label>
            <p className="input-field opacity-60">{authuser?.email}</p>
          </div>
        </div>

        <div className="text-center">
          <button onClick={handleFullProfileUpdate} disabled={isUpdateProfile} className="btn-primary px-8 py-2.5">
            {isUpdateProfile ? 'Updating...' : 'Update Profile'}
          </button>
        </div>
      </div>

      {/* Right Side - Requests */}
      <div className="w-full md:w-1/2 max-w-xl card p-6 space-y-6">
        <div className="h-1.5 w-full rounded-full gradient-bg -mt-2 mb-2" />
        <h2 className="text-2xl font-bold text-center gradient-text">Followers & Requests</h2>

        {/* Followers */}
        <div>
          <h3 className="text-lg font-semibold text-text-primary mb-3">Followers</h3>
          <div className="grid grid-cols-2 gap-3">
            {Array.isArray(followers) && followers.map((follower, i) => (
              <motion.div
                key={follower._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-surface-secondary p-3 rounded-xl flex items-center gap-3 border border-border-subtle hover:border-accent-purple/20 transition-all"
              >
                <img src={follower.profilePicture || avatar} alt={follower.name}
                     className="w-10 h-10 rounded-full object-cover ring-1 ring-border-subtle" />
                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-sm text-text-primary truncate">{follower.name}</h4>
                  <p className="text-xs text-text-muted truncate">{follower.email}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Pending */}
        <div>
          <h3 className="text-lg font-semibold text-text-primary mb-3">Pending Requests</h3>
          <div className="space-y-2">
            {Array.isArray(pendingrequestUsers) && pendingrequestUsers.map((request) => (
              <div key={request._id} className="flex items-center justify-between bg-surface-secondary p-3 rounded-xl border border-border-subtle">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <img src={request.profilePicture || avatar} alt={request.name}
                       className="w-10 h-10 rounded-full object-cover ring-1 ring-border-subtle flex-shrink-0" />
                  <div className="min-w-0">
                    <span className="font-medium text-sm text-text-primary block truncate">{request.name}</span>
                    <span className="text-xs text-text-muted block truncate">{request.email}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { acceptFollowRequest(request._id); fetchPendingRequest(); }}
                          className="w-8 h-8 rounded-full bg-accent-emerald/15 text-accent-emerald hover:bg-accent-emerald/25 flex items-center justify-center transition-colors">
                    <Check size={16} />
                  </button>
                  <button onClick={() => { rejectFollowRequest(request._id); fetchPendingRequest(); }}
                          className="w-8 h-8 rounded-full bg-red-500/15 text-red-400 hover:bg-red-500/25 flex items-center justify-center transition-colors">
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sent */}
        <div>
          <h3 className="text-lg font-semibold text-text-primary mb-3">Sent Requests</h3>
          <div className="space-y-2">
            {Array.isArray(sendingRequestUsers) && sendingRequestUsers.map((request) => (
              <div key={request._id} className="flex items-center gap-3 bg-surface-secondary p-3 rounded-xl border border-border-subtle">
                <img src={request.profilePicture || avatar} alt={request.name}
                     className="w-10 h-10 rounded-full object-cover ring-1 ring-border-subtle" />
                <span className="font-medium text-sm text-text-primary">{request.name}</span>
                <span className="ml-auto text-xs text-text-muted italic">Pending</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProfilePage;
