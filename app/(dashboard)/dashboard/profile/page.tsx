"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { userApi } from "@/services/auth.service";
import { User } from "@/types/auth.types";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/helpers";
import {
  User as UserIcon,
  Mail,
  Save,
  Loader2,
  Camera,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";

export default function UsersPage() {
  const { user: currentUser, setUser } = useUserStore();

  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
console.log(profile);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
  });

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingImage, setDeletingImage] = useState(false);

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


  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">My Profile</h2>
            <p className="text-sm text-slate-500 mt-1">
              Manage your personal information and profile image.
            </p>
          </div>

          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="flex flex-col items-center mb-8">
              <div className="relative group mb-4">
                {profile?.profileImage || selectedImage ? (
                  <img
                    src={selectedImage || getImageUrl(profile?.profileImage) || ""}
                    alt="Profile"
                    className="w-28 h-28 rounded-3xl object-cover border-4 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center border-4 border-white shadow-lg">
                    <UserIcon size={48} className="text-[#8a9df0]/50" />
                  </div>
                )}

                {profile?.profileImage && !selectedImage && (
                  <button
                    onClick={handleDeleteImage}
                    disabled={deletingImage}
                    className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors"
                  >
                    {deletingImage ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Trash2 size={14} />
                    )}
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageSelect}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10"
                    asChild
                  >
                    <span>
                      <Camera size={16} className="mr-2" />
                      Change Photo
                    </span>
                  </Button>
                </label>

                {selectedImage && (
                  <Button
                    size="sm"
                    onClick={handleUploadImage}
                    disabled={uploading}
                    className="bg-[#8a9df0] hover:bg-[#7a8ce0] text-white rounded-xl"
                  >
                    {uploading ? (
                      <Loader2 size={16} className="animate-spin mr-2" />
                    ) : (
                      <ImageIcon size={16} className="mr-2" />
                    )}
                    Upload
                  </Button>
                )}
              </div>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">
                  Email
                </label>
                <Input
                  value={profile?.email || ""}
                  disabled
                  className="bg-white/30 border-white/60 rounded-xl h-12 text-slate-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">
                    First Name *
                  </label>
                  <Input
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="First name"
                    className="bg-white/50 border-white/60 rounded-xl h-12"
                    required
                    disabled={saving}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">
                    Last Name *
                  </label>
                  <Input
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Last name"
                    className="bg-white/50 border-white/60 rounded-xl h-12"
                    required
                    disabled={saving}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0">
                  {profile?.role}
                </Badge>
                <Badge className={`${profile?.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-700"} border-0`}>
                  {profile?.status}
                </Badge>
              </div>

              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-md shadow-[#8a9df0]/20 w-full sm:w-auto"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Save size={16} className="mr-2" />
                  )}
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}