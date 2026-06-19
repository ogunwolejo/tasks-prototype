"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { userApi, authApi } from "@/services/auth.service";
import { User } from "@/types/auth.types";
import { useUserStore } from "@/stores/useUserStore";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/helpers";
import {
  User as UserIcon,
  Save,
  Loader2,
  Camera,
  Trash2,
  Image as ImageIcon,
  Lock,
  KeyRound,
  Mail,
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { clearUser } = useUserStore();

  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
  });

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingImage, setDeletingImage] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await userApi.getProfile();
      setProfile(data);
      setFormData({ firstName: data.firstName, lastName: data.lastName });
    } catch (error: any) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      return toast.error("All fields are required");
    }

    try {
      setSaving(true);
      const result = await userApi.updateProfile(formData);
      setProfile(result.user);
      toast.success("Profile updated successfully");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.match(/\/(jpg|jpeg|png)$/)) {
      return toast.error("Only JPG, JPEG, PNG allowed");
    }

    if (file.size > 5 * 1024 * 1024) {
      return toast.error("Image size must be less than 5MB");
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadImage = async () => {
    if (!selectedImage) return;

    try {
      setUploading(true);
      const result = await userApi.updateProfileImage({ image: selectedImage });
      setProfile(result.user);
      setSelectedImage(null);
      toast.success("Profile image updated");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async () => {
    try {
      setDeletingImage(true);
      const result = await userApi.deleteProfileImage();
      setProfile(result.user);
      toast.success("Profile image removed");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete image");
    } finally {
      setDeletingImage(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      return toast.error("All fields required");
    }

    if (newPassword !== confirmPassword) {
      return toast.error("Passwords don't match");
    }

    if (newPassword.length < 6) {
      return toast.error("Min 6 characters");
    }

    try {
      setChangingPassword(true);
      await authApi.changePassword({ currentPassword, newPassword, confirmPassword });
      toast.success("Password changed. Login again.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      clearUser();
      router.push("/auth/login");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  return (

        <div >
          <div className="mb-3">
            <h2 className="text-2xl font-bold text-slate-800">My Profile</h2>
            <p className="text-sm text-slate-500 mt-1">
              Manage your personal information, profile image, and password.
            </p>
          </div>

          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl">
            {/* Top: Avatar + Basic Info side by side */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-6 border-b border-white/40">
              <div className="relative shrink-0">
                {profile?.profileImage || selectedImage ? (
                  <img
                    src={selectedImage || getImageUrl(profile?.profileImage) || ""}
                    alt="Profile"
                    className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center border-4 border-white shadow-lg">
                    <UserIcon size={40} className="text-[#8a9df0]/50" />
                  </div>
                )}

                {profile?.profileImage && !selectedImage && (
                  <button
                    onClick={handleDeleteImage}
                    disabled={deletingImage}
                    className="absolute -top-2 -right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors"
                  >
                    {deletingImage ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                  </button>
                )}
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-lg font-bold text-slate-800">
                  {profile?.firstName} {profile?.lastName}
                </h3>
                <p className="text-sm text-slate-500 flex items-center justify-center sm:justify-start gap-1 mt-0.5">
                  <Mail size={12} />
                  {profile?.email}
                </p>
                <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
                  <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs">{profile?.role}</Badge>
                  <Badge
                    className={`${
                      profile?.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : "bg-slate-100 text-slate-700"
                    } border-0 text-xs`}
                  >
                    {profile?.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-2 mt-3">
                  <label className="cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10 h-8 text-xs"
                      asChild
                    >
                      <span>
                        <Camera size={14} className="mr-1.5" />
                        Change Photo
                      </span>
                    </Button>
                  </label>
                  {selectedImage && (
                    <Button
                      size="sm"
                      onClick={handleUploadImage}
                      disabled={uploading}
                      className="bg-[#8a9df0] hover:bg-[#7a8ce0] text-white rounded-xl h-8 text-xs"
                    >
                      {uploading ? <Loader2 size={14} className="animate-spin mr-1.5" /> : <ImageIcon size={14} className="mr-1.5" />}
                      Upload
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Middle: Edit Name */}
            <form onSubmit={handleUpdateProfile} className="space-y-4 pt-5 pb-6 border-b border-white/40">
              <div className="flex items-center gap-2.5 mb-1">
                <div className="p-1.5 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 rounded-lg text-[#8a9df0]">
                  <UserIcon size={16} />
                </div>
                <h3 className="font-semibold text-slate-800 text-sm">Personal Information</h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 ml-1">
                    First Name <span className="text-red-400">*</span>
                  </label>
                  <Input
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="First name"
                    className="bg-white/50 border-white/60 rounded-xl h-11 text-sm"
                    required
                    disabled={saving}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 ml-1">
                    Last Name <span className="text-red-400">*</span>
                  </label>
                  <Input
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Last name"
                    className="bg-white/50 border-white/60 rounded-xl h-11 text-sm"
                    required
                    disabled={saving}
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={saving}
                className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl h-10 shadow-md shadow-[#8a9df0]/20 text-sm"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Save size={14} className="mr-1.5" />}
                Save Changes
              </Button>
            </form>

            {/* Bottom: Change Password */}
            <form onSubmit={handleChangePassword} className="space-y-4 pt-5">
              <div className="flex items-center gap-2.5 mb-1">
                <div className="p-1.5 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 rounded-lg text-[#8a9df0]">
                  <Lock size={16} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 text-sm">Change Password</h3>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 ml-1">Current Password</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="pl-9 bg-white/50 border-white/60 rounded-xl h-11 text-sm"
                    required
                    disabled={changingPassword}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 ml-1">New Password</label>
                  <div className="relative">
                    <KeyRound size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="pl-9 bg-white/50 border-white/60 rounded-xl h-11 text-sm"
                      required
                      disabled={changingPassword}
                      minLength={6}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 ml-1">Confirm Password</label>
                  <div className="relative">
                    <KeyRound size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="pl-9 bg-white/50 border-white/60 rounded-xl h-11 text-sm"
                      required
                      disabled={changingPassword}
                      minLength={6}
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={changingPassword}
                className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-10 hover:opacity-90 shadow-md shadow-[#8a9df0]/20 text-sm"
              >
                {changingPassword ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Lock size={14} className="mr-1.5" />}
                Change Password
              </Button>
            </form>
          </div>
        </div>

  );
}