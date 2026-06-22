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
  User as UserIcon, Save, Loader2, Camera, Trash2, Image as ImageIcon,
  Lock, KeyRound, Mail, Phone, MessageCircle, Briefcase, Code, Globe, ChevronDown,
} from "lucide-react";

const COUNTRIES = [
  { name: "Iran", code: "+98", flag: "🇮🇷" },
  { name: "United States", code: "+1", flag: "🇺🇸" },
  { name: "United Kingdom", code: "+44", flag: "🇬🇧" },
  { name: "Germany", code: "+49", flag: "🇩🇪" },
  { name: "France", code: "+33", flag: "🇫🇷" },
  { name: "Canada", code: "+1", flag: "🇨🇦" },
  { name: "Australia", code: "+61", flag: "🇦🇺" },
  { name: "Netherlands", code: "+31", flag: "🇳🇱" },
  { name: "Sweden", code: "+46", flag: "🇸🇪" },
  { name: "Norway", code: "+47", flag: "🇳🇴" },
  { name: "Denmark", code: "+45", flag: "🇩🇰" },
  { name: "Finland", code: "+358", flag: "🇫🇮" },
  { name: "Switzerland", code: "+41", flag: "🇨🇭" },
  { name: "Austria", code: "+43", flag: "🇦🇹" },
  { name: "Spain", code: "+34", flag: "🇪🇸" },
  { name: "Italy", code: "+39", flag: "🇮🇹" },
  { name: "Japan", code: "+81", flag: "🇯🇵" },
  { name: "South Korea", code: "+82", flag: "🇰🇷" },
  { name: "India", code: "+91", flag: "🇮🇳" },
  { name: "Brazil", code: "+55", flag: "🇧🇷" },
  { name: "Turkey", code: "+90", flag: "🇹🇷" },
  { name: "UAE", code: "+971", flag: "🇦🇪" },
  { name: "Other", code: "", flag: "🌍" },
];

export default function ProfilePage() {
  const router = useRouter();
  const { clearUser, setUser } = useUserStore();

  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);

  const [formData, setFormData] = useState({
    firstName: "", lastName: "",
    phoneNumber: "",
    instagram: "", telegram: "", linkedin: "", github: "", portfolio: "",
  });

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingImage, setDeletingImage] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const fetchProfile = async () => {
    try { setLoading(true); const data = await userApi.getProfile(); setProfile(data); setFormData({ firstName: data.firstName, lastName: data.lastName, phoneNumber: data.phoneNumber || "", instagram: data.instagram || "", telegram: data.telegram || "", linkedin: data.linkedin || "", github: data.github || "", portfolio: data.portfolio || "" }); if (data.country) { const found = COUNTRIES.find(c => c.name === data.country); if (found) setSelectedCountry(found); } }
    catch { toast.error("Failed to load profile"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName.trim() || !formData.lastName.trim()) return toast.error("Name fields required");
    try { setSaving(true); const result = await userApi.updateProfile({ ...formData, country: selectedCountry.name }); setProfile(result.user); setUser(result.user); toast.success("Profile updated"); }
    catch (error: any) { toast.error(error.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    if (!file.type.match(/\/(jpg|jpeg|png)$/)) return toast.error("Only JPG, JPEG, PNG allowed");
    if (file.size > 5 * 1024 * 1024) return toast.error("Max 5MB");
    const reader = new FileReader(); reader.onload = () => setSelectedImage(reader.result as string); reader.readAsDataURL(file);
  };

  const handleUploadImage = async () => {
    if (!selectedImage) return;
    try { setUploading(true); const result = await userApi.updateProfileImage({ image: selectedImage }); setProfile(result.user); setUser(result.user); setSelectedImage(null); toast.success("Image updated"); }
    catch (error: any) { toast.error(error.response?.data?.message || "Failed"); }
    finally { setUploading(false); }
  };

  const handleDeleteImage = async () => {
    try { setDeletingImage(true); const result = await userApi.deleteProfileImage(); setProfile(result.user); setUser(result.user); toast.success("Image removed"); }
    catch (error: any) { toast.error(error.response?.data?.message || "Failed"); }
    finally { setDeletingImage(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) return toast.error("All fields required");
    if (newPassword !== confirmPassword) return toast.error("Passwords don't match");
    if (newPassword.length < 6) return toast.error("Min 6 characters");
    try { setChangingPassword(true); await authApi.changePassword({ currentPassword, newPassword, confirmPassword }); toast.success("Password changed. Login again."); clearUser(); router.push("/auth/login"); }
    catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setChangingPassword(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" /></div>;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="w-full space-y-6">
          <div><h2 className="text-2xl font-bold text-slate-800">My Profile</h2><p className="text-sm text-slate-500 mt-1">Manage your personal information, profile image, and password.</p></div>

          <form onSubmit={handleUpdateProfile}>
            <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              {/* Avatar */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-6 border-b border-white/40">
                <div className="relative shrink-0">
                  {profile?.profileImage || selectedImage ? <img src={selectedImage || getImageUrl(profile?.profileImage) || ""} alt="" className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg" /> : <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center border-4 border-white shadow-lg"><UserIcon size={40} className="text-[#8a9df0]/50" /></div>}
                  {profile?.profileImage && !selectedImage && <button type="button" onClick={handleDeleteImage} disabled={deletingImage} className="absolute -top-2 -right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg">{deletingImage ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}</button>}
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-lg font-bold text-slate-800">{profile?.firstName} {profile?.lastName}</h3>
                  <p className="text-sm text-slate-500 flex items-center justify-center sm:justify-start gap-1 mt-0.5"><Mail size={12} />{profile?.email}</p>
                  <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
                    <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs">{profile?.role}</Badge>
                    <Badge className={`${profile?.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-700"} border-0 text-xs`}>{profile?.status}</Badge>
                  </div>
                  <div className="flex items-center justify-center sm:justify-start gap-2 mt-3">
                    <label className="cursor-pointer"><input type="file" accept="image/*" className="hidden" onChange={handleImageSelect} /><Button type="button" variant="outline" size="sm" className="rounded-xl border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10 h-8 text-xs" asChild><span><Camera size={14} className="mr-1.5" />Change Photo</span></Button></label>
                    {selectedImage && <Button type="button" size="sm" onClick={handleUploadImage} disabled={uploading} className="bg-[#8a9df0] text-white rounded-xl h-8 text-xs">{uploading ? <Loader2 size={14} className="animate-spin mr-1.5" /> : <ImageIcon size={14} className="mr-1.5" />}Upload</Button>}
                  </div>
                </div>
              </div>

              {/* Personal Info */}
              <div className="pb-6 border-b border-white/40">
                <div className="flex items-center gap-2.5 mb-3"><div className="p-1.5 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 rounded-lg text-[#8a9df0]"><UserIcon size={16} /></div><h3 className="font-semibold text-slate-800 text-sm">Personal Information</h3></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5"><label className="text-xs font-medium text-slate-700 ml-1">First Name <span className="text-red-400">*</span></label><Input value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="bg-white/50 border-white/60 rounded-xl h-11 text-sm" required disabled={saving} /></div>
                  <div className="space-y-1.5"><label className="text-xs font-medium text-slate-700 ml-1">Last Name <span className="text-red-400">*</span></label><Input value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="bg-white/50 border-white/60 rounded-xl h-11 text-sm" required disabled={saving} /></div>
                </div>
              </div>

              {/* Phone + Country Dropdown */}
              <div className="pb-6 border-b border-white/40">
                <div className="flex items-center gap-2.5 mb-3"><div className="p-1.5 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 rounded-lg text-[#8a9df0]"><Phone size={16} /></div><h3 className="font-semibold text-slate-800 text-sm">Contact</h3></div>
                <div className="flex gap-2">
                  <div className="relative shrink-0">
                    <button type="button" onClick={() => setShowCountryDropdown(!showCountryDropdown)} className="h-11 bg-white/50 border border-white/60 rounded-xl px-3 flex items-center gap-2 text-sm text-slate-800 hover:border-[#8a9df0]/30 transition-colors">
                      <span className="text-lg">{selectedCountry.flag}</span>
                      <span className="font-medium">{selectedCountry.code}</span>
                      <ChevronDown size={14} className={`transition-transform ${showCountryDropdown ? "rotate-180" : ""}`} />
                    </button>
                    {showCountryDropdown && (
                      <div className="absolute z-20 mt-1 w-64 bg-white rounded-2xl border border-white/60 shadow-xl max-h-64 overflow-y-auto">
                        {COUNTRIES.map(c => (
                          <button key={c.name} type="button" onClick={() => { setSelectedCountry(c); setShowCountryDropdown(false); }} className={`w-full text-left px-4 py-2.5 text-sm hover:bg-[#8a9df0]/5 flex items-center gap-3 ${selectedCountry.name === c.name ? "bg-[#8a9df0]/10 text-[#8a9df0] font-medium" : "text-slate-600"}`}>
                            <span className="text-lg">{c.flag}</span>
                            <span>{c.name}</span>
                            <span className="ml-auto text-xs text-slate-400">{c.code}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <Input value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} placeholder="9123456789" className="bg-white/50 border-white/60 rounded-xl h-11 text-sm flex-1" disabled={saving} />
                </div>
              </div>

              {/* Change Password */}
              <div className="pb-6 border-b border-white/40">
                <div className="flex items-center gap-2.5 mb-3"><div className="p-1.5 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 rounded-lg text-[#8a9df0]"><Lock size={16} /></div><h3 className="font-semibold text-slate-800 text-sm">Change Password</h3></div>
                <div className="space-y-3">
                  <div className="space-y-1.5"><label className="text-xs font-medium text-slate-700 ml-1">Current Password</label><div className="relative"><Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="pl-9 bg-white/50 border-white/60 rounded-xl h-11 text-sm" disabled={changingPassword} /></div></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5"><label className="text-xs font-medium text-slate-700 ml-1">New Password</label><div className="relative"><KeyRound size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="pl-9 bg-white/50 border-white/60 rounded-xl h-11 text-sm" disabled={changingPassword} minLength={6} /></div></div>
                    <div className="space-y-1.5"><label className="text-xs font-medium text-slate-700 ml-1">Confirm</label><div className="relative"><KeyRound size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="pl-9 bg-white/50 border-white/60 rounded-xl h-11 text-sm" disabled={changingPassword} minLength={6} /></div></div>
                  </div>
                  <Button type="button" onClick={handleChangePassword} disabled={changingPassword} className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-10 text-sm">{changingPassword ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Lock size={14} className="mr-1.5" />}Change Password</Button>
                </div>
              </div>

              {/* Social & Links */}
              <div className="pb-2">
                <div className="flex items-center gap-2.5 mb-3"><div className="p-1.5 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 rounded-lg text-[#8a9df0]"><Globe size={16} /></div><h3 className="font-semibold text-slate-800 text-sm">Social & Links (Optional)</h3></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5"><label className="text-xs font-medium text-slate-700 ml-1 flex items-center gap-1"><Camera size={12} />Instagram</label><Input value={formData.instagram} onChange={e => setFormData({...formData, instagram: e.target.value})} placeholder="@username" className="bg-white/50 border-white/60 rounded-xl h-11 text-sm" disabled={saving} /></div>
                  <div className="space-y-1.5"><label className="text-xs font-medium text-slate-700 ml-1 flex items-center gap-1"><MessageCircle size={12} />Telegram</label><Input value={formData.telegram} onChange={e => setFormData({...formData, telegram: e.target.value})} placeholder="@username" className="bg-white/50 border-white/60 rounded-xl h-11 text-sm" disabled={saving} /></div>
                  <div className="space-y-1.5"><label className="text-xs font-medium text-slate-700 ml-1 flex items-center gap-1"><Briefcase size={12} />LinkedIn</label><Input value={formData.linkedin} onChange={e => setFormData({...formData, linkedin: e.target.value})} placeholder="linkedin.com/in/..." className="bg-white/50 border-white/60 rounded-xl h-11 text-sm" disabled={saving} /></div>
                  <div className="space-y-1.5"><label className="text-xs font-medium text-slate-700 ml-1 flex items-center gap-1"><Code size={12} />GitHub</label><Input value={formData.github} onChange={e => setFormData({...formData, github: e.target.value})} placeholder="github.com/..." className="bg-white/50 border-white/60 rounded-xl h-11 text-sm" disabled={saving} /></div>
                  <div className="space-y-1.5 col-span-2"><label className="text-xs font-medium text-slate-700 ml-1 flex items-center gap-1"><Globe size={12} />Portfolio</label><Input value={formData.portfolio} onChange={e => setFormData({...formData, portfolio: e.target.value})} placeholder="https://..." className="bg-white/50 border-white/60 rounded-xl h-11 text-sm" disabled={saving} /></div>
                </div>
              </div>

              {/* Single Save Button */}
              <div className="pt-2">
                <Button type="submit" disabled={saving} className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-11 shadow-md text-sm w-full sm:w-auto px-8">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save size={16} className="mr-2" />}
                  Save All Changes
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}